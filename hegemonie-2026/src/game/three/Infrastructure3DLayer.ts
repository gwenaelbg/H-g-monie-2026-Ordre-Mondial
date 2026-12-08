import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  InfrastructureGeometryFactory,
  type InfrastructureGeometryBundle,
} from './InfrastructureGeometryFactory';
import { MAP_LOGICAL_H, MAP_LOGICAL_W } from './franceTestInfraData';
import type {
  GameStateV8SyncPayload,
  Infra3DMetrics,
  InfraLodLevel,
  InfraNode3D,
  InfraRaycastHit,
  InfraResolvedVisual,
  InfraTier,
  InfraVisualState,
  MapPan,
  MapViewport,
} from './infrastructureTypes';

const MAX_INSTANCES_PER_BUCKET = 512;
const LOD1_MIN_ZOOM = 2.2;
const LOD0_MIN_ZOOM = 5.0;

/** Angle d'inclinaison wargame (38°) avec compensation cos(tilt) pour alignement 2D exact */
const CAMERA_TILT_RAD = (38 * Math.PI) / 180;
const COS_TILT = Math.cos(CAMERA_TILT_RAD);
const SIN_TILT = Math.sin(CAMERA_TILT_RAD);
const CAMERA_DISTANCE = 900;

interface VisibleSlot {
  node: InfraNode3D;
  visual: InfraResolvedVisual;
  wx: number;
  wz: number;
  scale: number;
}

interface InstancedBucket {
  mesh: THREE.InstancedMesh;
  slots: VisibleSlot[];
}

// Helpers mathématiques pré-alloués (Zéro GC dans la boucle de rendu)
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _dummyEuler = new THREE.Euler();
const _dummyColor = new THREE.Color();
const _projVec = new THREE.Vector3();
const _ndcVec = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function getBaseMapScale(w: number, h: number): number {
  const sw = Math.max(1, w || 900);
  const sh = Math.max(1, h || 480);
  const aspect = sw / sh;
  if (aspect >= 1.55) {
    return Math.max(0.05, Math.min(sh / MAP_LOGICAL_H, (sw / MAP_LOGICAL_W) * 1.1));
  }
  return Math.max(0.05, Math.min(sw / MAP_LOGICAL_W, sh / MAP_LOGICAL_H));
}

function clampTier(v: number): InfraTier {
  if (v >= 3) return 3;
  if (v >= 2) return 2;
  return 1;
}

/**
 * Calque 3D WebGL / Three.js ultra-optimisé pour les Ports, Terminaux et Aéroports
 * de "Hégémonie 2026 : Ordre Mondial".
 *
 * - Instancing massif (< 12 draw calls sur toute la planète, 60 FPS sur 300+ hubs)
 * - LOD strict piloté par `mapZoom` (< 2.2 masqué, 2.2..5.0 LOD1 majeurs, >= 5.0 LOD0 animé)
 * - Synchronisation caméra 2D/3D au pixel près avec défilement horizontal infini
 * - Raycasting compatible InstancedMesh + `dispose()` intégral sans fuite GPU
 */
export class Infrastructure3DLayer {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.OrthographicCamera;
  private readonly raycaster: THREE.Raycaster;
  private readonly geoBundle: InfrastructureGeometryBundle;
  private readonly envRenderTarget: THREE.WebGLRenderTarget | null;
  private readonly isSoftwareGl: boolean;

  // Buckets InstancedMesh (max 11 objets, max 6–8 draw calls simultanés par frame)
  private readonly portLod0Bucket: InstancedBucket;
  private readonly portMilLod0Bucket: InstancedBucket;
  private readonly portLod1Bucket: InstancedBucket;
  private readonly terminalLod0Bucket: InstancedBucket;
  private readonly terminalLod1Bucket: InstancedBucket;
  private readonly airportLod0Bucket: InstancedBucket;
  private readonly airportBomberLod0Bucket: InstancedBucket;
  private readonly airportLod1Bucket: InstancedBucket;

  // Sous-maillages d'animation légère (LOD0 uniquement)
  private readonly craneAnimMesh: THREE.InstancedMesh;
  private readonly statusHaloMesh: THREE.InstancedMesh;
  private readonly airliftPlaneMesh: THREE.InstancedMesh;

  private readonly lod0StructuralBuckets: InstancedBucket[];
  private readonly lod1StructuralBuckets: InstancedBucket[];
  private readonly allInstancedMeshes: THREE.InstancedMesh[];

  // Pools réutilisables (Zéro allocation par frame)
  private readonly visiblePool: VisibleSlot[] = [];
  private readonly craneAnimSlots: VisibleSlot[] = [];
  private readonly statusHaloSlots: VisibleSlot[] = [];
  private readonly airliftSlots: VisibleSlot[] = [];

  // Données métiers & état visuel résolu (aucun objet Three.js dans le state du jeu)
  private baseNodes: InfraNode3D[] = [];
  private activeNodes: InfraNode3D[] = [];
  private resolvedVisuals = new Map<string, InfraResolvedVisual>();
  private lastGameState: GameStateV8SyncPayload | null = null;

  // État caméra 2D synchronisé
  private mapPan: MapPan = { x: 0, y: 0 };
  private mapZoom = 1.0;
  private viewport: MapViewport = { width: 900, height: 480 };
  private currentTotalScale = 1.0;
  private camCenterX = MAP_LOGICAL_W * 0.5;
  private camCenterZ = MAP_LOGICAL_H * 0.5;
  private viewHalfW = 450;
  private viewHalfZ = 240;

  // Interaction & surbrillance
  private hoveredNodeId: string | null = null;
  private selectedNodeId: string | null = null;

  // Réglages moteur dynamiques (LOD Bias, DPR, Ombres)
  private lod1MinZoom = LOD1_MIN_ZOOM;
  private lod0MinZoom = LOD0_MIN_ZOOM;
  private keyLightRef: THREE.DirectionalLight | null = null;

  // Cycle de vie / rendu à la demande + boucle animée LOD0
  private currentLod: InfraLodLevel = 'hidden';
  private isCleared = false;
  private instancesDirty = true;
  private disposed = false;
  private rafId = 0;
  private softwareTimerId = 0;
  private loopRunning = false;
  private lastDrawCalls = 0;
  private lastVisibleCount = 0;
  private onMetricsCb: ((metrics: Infra3DMetrics) => void) | null = null;

  constructor(container: HTMLElement, options?: { onMetrics?: (m: Infra3DMetrics) => void }) {
    this.container = container;
    this.onMetricsCb = options?.onMetrics ?? null;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      premultipliedAlpha: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = false;

    const canvas = this.renderer.domElement;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.display = 'block';
    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();

    // Environnement studio procédural léger pour des reflets PBR propres sur les métaux
    let envRT: THREE.WebGLRenderTarget | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      this.scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();
    } catch {
      envRT = null;
    }
    this.envRenderTarget = envRT;

    // Éclairage wargame 3 points équilibré (chaud / froid, lisible en vue de dessus)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.05);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.75);
    keyLight.position.set(220, 460, 260);
    this.keyLightRef = keyLight;
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.58);
    rimLight.position.set(-280, 220, -240);
    this.scene.add(hemiLight, keyLight, rimLight);

    this.camera = new THREE.OrthographicCamera(-450, 450, 240, -240, 10, 2600);
    this.raycaster = new THREE.Raycaster();

    this.geoBundle = InfrastructureGeometryFactory.buildAll();

    this.portLod0Bucket = this.createBucket(this.geoBundle.portLod0, this.geoBundle.sharedMaterial);
    this.portMilLod0Bucket = this.createBucket(this.geoBundle.portMilitaryLod0, this.geoBundle.sharedMaterial);
    this.portLod1Bucket = this.createBucket(this.geoBundle.portLod1, this.geoBundle.sharedMaterial);

    this.terminalLod0Bucket = this.createBucket(this.geoBundle.terminalLod0, this.geoBundle.sharedMaterial);
    this.terminalLod1Bucket = this.createBucket(this.geoBundle.terminalLod1, this.geoBundle.sharedMaterial);

    this.airportLod0Bucket = this.createBucket(this.geoBundle.airportLod0, this.geoBundle.sharedMaterial);
    this.airportBomberLod0Bucket = this.createBucket(this.geoBundle.airportBomberLod0, this.geoBundle.sharedMaterial);
    this.airportLod1Bucket = this.createBucket(this.geoBundle.airportLod1, this.geoBundle.sharedMaterial);

    this.craneAnimMesh = this.createRawInstancedMesh(this.geoBundle.craneJibAnimLod0, this.geoBundle.sharedMaterial);
    this.statusHaloMesh = this.createRawInstancedMesh(this.geoBundle.statusBeaconGeo, this.geoBundle.beaconMaterial);
    this.airliftPlaneMesh = this.createRawInstancedMesh(this.geoBundle.airliftPlaneGeo, this.geoBundle.sharedMaterial);

    this.lod0StructuralBuckets = [
      this.portLod0Bucket,
      this.portMilLod0Bucket,
      this.terminalLod0Bucket,
      this.airportLod0Bucket,
      this.airportBomberLod0Bucket,
    ];
    this.lod1StructuralBuckets = [
      this.portLod1Bucket,
      this.terminalLod1Bucket,
      this.airportLod1Bucket,
    ];
    this.allInstancedMeshes = [
      ...this.lod0StructuralBuckets.map((b) => b.mesh),
      ...this.lod1StructuralBuckets.map((b) => b.mesh),
      this.craneAnimMesh,
      this.statusHaloMesh,
      this.airliftPlaneMesh,
    ];

    // Pré-compilation shaders sur GPU matériel pour éliminer tout micro-gel au premier zoom
    if (!this.isSoftwareGl) {
      try {
        this.renderer.compile(this.scene, this.camera);
      } catch {
        // Ignorer silencieusement si le contexte n'est pas encore prêt
      }
    }
  }

  private createRawInstancedMesh(
    geo: THREE.BufferGeometry,
    mat: THREE.Material
  ): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geo, mat, MAX_INSTANCES_PER_BUCKET);
    mesh.count = 0;
    mesh.frustumCulled = false; // Culling frustum exact effectué par notre moteur
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Pré-allouer instanceColor pour éviter les réallocations tardives
    const colorArr = new Float32Array(MAX_INSTANCES_PER_BUCKET * 3).fill(1);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(colorArr, 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.scene.add(mesh);
    return mesh;
  }

  private createBucket(geo: THREE.BufferGeometry, mat: THREE.Material): InstancedBucket {
    return {
      mesh: this.createRawInstancedMesh(geo, mat),
      slots: [],
    };
  }

  public getDomElement(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  public getCurrentLod(): InfraLodLevel {
    return this.currentLod;
  }

  public getMetrics(): Infra3DMetrics {
    return {
      lodLevel: this.currentLod,
      visibleCount: this.lastVisibleCount,
      drawCalls: this.lastDrawCalls,
      isSoftwareGl: this.isSoftwareGl,
      mapZoom: this.mapZoom,
    };
  }

  public applyEngineTuning(tuning: {
    resolutionScale?: number;
    lodBias?: 'low' | 'normal' | 'high';
    shadows?: 'off' | 'simple' | 'dynamic';
  }): void {
    if (this.disposed) return;
    if (typeof tuning.resolutionScale === 'number' && Number.isFinite(tuning.resolutionScale)) {
      const targetDpr = this.isSoftwareGl
        ? 1
        : Math.max(0.75, Math.min(window.devicePixelRatio || 1, tuning.resolutionScale));
      this.renderer.setPixelRatio(targetDpr);
    }
    if (tuning.lodBias === 'low') {
      this.lod1MinZoom = 3.1;
      this.lod0MinZoom = 6.5;
    } else if (tuning.lodBias === 'high') {
      this.lod1MinZoom = 1.65;
      this.lod0MinZoom = 3.8;
    } else if (tuning.lodBias === 'normal') {
      this.lod1MinZoom = LOD1_MIN_ZOOM;
      this.lod0MinZoom = LOD0_MIN_ZOOM;
    }
    if (this.keyLightRef && tuning.shadows) {
      this.keyLightRef.intensity =
        tuning.shadows === 'dynamic' ? 1.95 : tuning.shadows === 'simple' ? 1.75 : 1.35;
    }
    this.instancesDirty = true;
    this.syncCamera(this.mapPan, this.mapZoom, this.viewport);
  }

  /**
   * Définit le jeu de nœuds d'infrastructure (ex. hubs mondiaux ou jeu de test France).
   */
  public setNodes(nodes: InfraNode3D[]): void {
    if (this.disposed) return;
    this.baseNodes = Array.isArray(nodes) ? nodes : [];
    this.rebuildActiveNodesWithCustomInfra();
    this.recomputeResolvedVisuals();
    this.instancesDirty = true;
    this.scheduleVisualRefresh();
  }

  /**
   * Met à jour les états de survol et de sélection pour mettre en évidence le hub.
   */
  public setHighlight(hoveredId: string | null, selectedId: string | null): void {
    if (this.disposed) return;
    if (this.hoveredNodeId === hoveredId && this.selectedNodeId === selectedId) return;
    this.hoveredNodeId = hoveredId;
    this.selectedNodeId = selectedId;
    this.instancesDirty = true;
    this.scheduleVisualRefresh();
  }

  /**
   * Synchronise parfaitement la caméra Three.js sur `mapPan`, `mapZoom` et `viewport`
   * de la carte 2D Equal Earth, avec compensation `cos(tilt)` pour un alignement exact.
   */
  public syncCamera(mapPan: MapPan, mapZoom: number, viewport: MapViewport): void {
    if (this.disposed) return;

    const safeW = Math.max(1, Math.round(viewport.width || 1));
    const safeH = Math.max(1, Math.round(viewport.height || 1));
    const safeZoom = Math.max(1, Number.isFinite(mapZoom) ? mapZoom : 1);
    const panX = Number.isFinite(mapPan?.x) ? mapPan.x : 0;
    const panY = Number.isFinite(mapPan?.y) ? mapPan.y : 0;

    if (safeW !== this.viewport.width || safeH !== this.viewport.height) {
      this.viewport = { width: safeW, height: safeH };
      this.renderer.setSize(safeW, safeH, false);
    }

    const prevLod = this.currentLod;
    const cameraChanged =
      Math.abs(panX - this.mapPan.x) > 0.05 ||
      Math.abs(panY - this.mapPan.y) > 0.05 ||
      Math.abs(safeZoom - this.mapZoom) > 0.0005;

    this.mapPan = { x: panX, y: panY };
    this.mapZoom = safeZoom;

    const baseScale = getBaseMapScale(safeW, safeH);
    const totalScale = baseScale * safeZoom;
    this.currentTotalScale = totalScale;

    const offsetX = (safeW - MAP_LOGICAL_W * totalScale) * 0.5 + panX;
    const offsetY = (safeH - MAP_LOGICAL_H * totalScale) * 0.5 + panY;

    // Centre logique de l'écran sur le plan sol (y = 0)
    const cx = (safeW * 0.5 - offsetX) / totalScale;
    const cz = (safeH * 0.5 - offsetY) / totalScale;
    this.camCenterX = cx;
    this.camCenterZ = cz;

    const halfW = safeW / (2 * totalScale);
    const halfZ = safeH / (2 * totalScale);
    this.viewHalfW = halfW;
    this.viewHalfZ = halfZ;

    // Compensation cos(tilt) sur top/bottom pour aligner (x, 0, z) au pixel près sur la carte 2D
    const halfHComp = halfZ * COS_TILT;
    this.camera.left = -halfW;
    this.camera.right = halfW;
    this.camera.top = halfHComp;
    this.camera.bottom = -halfHComp;
    this.camera.position.set(cx, CAMERA_DISTANCE * COS_TILT, cz + CAMERA_DISTANCE * SIN_TILT);
    this.camera.lookAt(cx, 0, cz);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();

    const nextLod: InfraLodLevel =
      safeZoom < this.lod1MinZoom ? 'hidden' : safeZoom < this.lod0MinZoom ? 'lod1' : 'lod0';
    this.currentLod = nextLod;

    if (nextLod === 'hidden') {
      this.stopAnimationLoop();
      if (!this.isCleared || prevLod !== 'hidden') {
        this.clearAllCounts();
        this.renderer.clear();
        this.isCleared = true;
        this.lastVisibleCount = 0;
        this.lastDrawCalls = 0;
        this.emitMetrics();
      }
      return;
    }

    this.isCleared = false;
    if (cameraChanged || prevLod !== nextLod || this.instancesDirty) {
      this.rebuildVisibleInstances(performance.now());
    }

    if (nextLod === 'lod0' && this.lastVisibleCount > 0) {
      this.ensureAnimationLoop();
    } else {
      this.stopAnimationLoop();
      this.renderOnce();
    }
  }

  /**
   * Synchronisation défensive depuis le state du jeu (Save Schema v8 avec rétrocompatibilité).
   * Ne stocke jamais d'objet Three.js dans `payload` et tolère les champs absents.
   */
  public syncFromGameState(payload: GameStateV8SyncPayload | null | undefined): void {
    if (this.disposed) return;
    this.lastGameState = payload ?? {};
    this.rebuildActiveNodesWithCustomInfra();
    this.recomputeResolvedVisuals();
    this.instancesDirty = true;
    this.scheduleVisualRefresh();
  }

  private rebuildActiveNodesWithCustomInfra(): void {
    const customList = Array.isArray(this.lastGameState?.customInfra)
      ? this.lastGameState!.customInfra!
      : [];

    if (customList.length === 0) {
      this.activeNodes = this.baseNodes;
      return;
    }

    const existingIds = new Set<string>();
    const merged: InfraNode3D[] = [];
    for (let i = 0; i < this.baseNodes.length; i++) {
      const n = this.baseNodes[i];
      existingIds.add(n.id);
      merged.push(n);
    }

    const playerId = this.lastGameState?.playerId ?? null;
    for (let i = 0; i < customList.length; i++) {
      const ci = customList[i];
      if (!ci || typeof ci.x !== 'number' || typeof ci.y !== 'number') continue;
      const cid = String(ci.id || `custom_infra_${i}`);
      if (existingIds.has(cid)) continue;
      const nationId =
        typeof ci.nationId === 'string'
          ? ci.nationId
          : Array.isArray(ci.nations) && typeof ci.nations[0] === 'string'
            ? ci.nations[0]
            : playerId || 'XX';
      const rawKind = String(ci.type || ci.kind || 'terminal').toLowerCase();
      const type =
        rawKind === 'port' || rawKind === 'sea'
          ? 'port'
          : rawKind === 'airport' || rawKind === 'air'
            ? 'airport'
            : 'terminal';
      merged.push({
        id: cid,
        nationId,
        name: String(ci.name || ci.short || 'Infrastructure stratégique'),
        shortName: typeof ci.short === 'string' ? ci.short : undefined,
        type,
        x: ci.x,
        y: ci.y,
        rotation: 0,
        tier: clampTier(Number(ci.tier) || 2),
        isPlayer: Boolean(playerId && nationId === playerId),
      });
    }
    this.activeNodes = merged;
  }

  private recomputeResolvedVisuals(): void {
    const st = this.lastGameState ?? {};
    const playerId = typeof st.playerId === 'string' ? st.playerId : null;
    const portStatusMap = st.portStatus && typeof st.portStatus === 'object' ? st.portStatus : {};
    const infraStatusMap = st.infraStatus && typeof st.infraStatus === 'object' ? st.infraStatus : {};
    const straitBlockadesMap =
      st.straitBlockades && typeof st.straitBlockades === 'object' ? st.straitBlockades : {};
    const espionageMap =
      st.operatorEspionage && typeof st.operatorEspionage === 'object' ? st.operatorEspionage : {};
    const logisticsEvents = Array.isArray(st.logisticsEvents) ? st.logisticsEvents : [];
    const exportRoutes = Array.isArray(st.market?.exportRoutes) ? st.market!.exportRoutes! : [];
    const wars = Array.isArray(st.wars) ? st.wars : [];
    const globalHubs = Number(st.corporate?.globalHubs) || 0;
    const playerBlockadedTurns = Number(st.playerBlockadedTurns) || 0;
    const ssbnSubs = Number(st.defconSystem?.triad?.ssbnSubs) || 0;
    const airBombers = Number(st.defconSystem?.triad?.airBombers) || 0;

    // 1. Indexer les détroits bloqués et nations bloquées
    const blockedStraits = new Set<string>();
    const blockedNationsFromStraits = new Set<string>();
    for (const straitId of Object.keys(straitBlockadesMap)) {
      const entry = straitBlockadesMap[straitId];
      const active =
        typeof entry === 'boolean'
          ? entry
          : typeof entry === 'number'
            ? entry > 0
            : Boolean(
                entry &&
                  (entry.active || (Number(entry.turns) || 0) > 0 || (Number(entry.turnsLeft) || 0) > 0)
              );
      if (active) {
        blockedStraits.add(straitId);
        if (entry && typeof entry === 'object') {
          if (typeof entry.targetId === 'string') blockedNationsFromStraits.add(entry.targetId);
          if (Array.isArray(entry.affectedNations)) {
            for (const nid of entry.affectedNations) {
              if (typeof nid === 'string') blockedNationsFromStraits.add(nid);
            }
          }
        }
      }
    }

    // 2. Indexer les guerres actives (blocus logistique, interdiction, pont aérien)
    const supplyBlockedNations = new Set<string>();
    const airliftActiveNations = new Set<string>();
    for (let i = 0; i < wars.length; i++) {
      const w = wars[i];
      if (!w) continue;
      const n1 = w.attacker || w.a;
      const n2 = w.defender || w.b;
      const isInterdicted = Boolean(w.supplyBlocked) || (Number(w.interdictionTurns) || 0) > 0;
      const hasAirlift = (Number(w.airliftCooldown) || 0) > 0;
      if (isInterdicted) {
        if (typeof n1 === 'string') supplyBlockedNations.add(n1);
        if (typeof n2 === 'string') supplyBlockedNations.add(n2);
      }
      if (hasAirlift) {
        if (typeof n1 === 'string') airliftActiveNations.add(n1);
        if (typeof n2 === 'string') airliftActiveNations.add(n2);
      }
    }

    // 3. Indexer l'espionnage opérateur détecté
    const espHubIds = new Set<string>();
    const espOperatorKeys = new Set<string>();
    const espNationIds = new Set<string>();
    for (const key of Object.keys(espionageMap)) {
      const e = espionageMap[key];
      if (!e) continue;
      const active =
        typeof e === 'boolean'
          ? e
          : typeof e === 'number'
            ? e > 0
            : Boolean(
                e.active ||
                  e.detected ||
                  e.exposed ||
                  (Number(e.turns) || 0) > 0 ||
                  (Number(e.turnsLeft) || 0) > 0
              );
      if (!active) continue;
      espOperatorKeys.add(key);
      if (typeof e === 'object') {
        if (typeof e.hubId === 'string') espHubIds.add(e.hubId);
        if (typeof e.nationId === 'string') espNationIds.add(e.nationId);
        if (typeof e.targetId === 'string') espNationIds.add(e.targetId);
      }
    }

    // 4. Indexer les incidents logistiques & exportations actives
    const eventDisruptedHubs = new Set<string>();
    const eventDisruptedNations = new Set<string>();
    for (let i = 0; i < logisticsEvents.length; i++) {
      const ev = logisticsEvents[i];
      if (!ev) continue;
      const active = ev.active !== false && (ev.turnsLeft === undefined || Number(ev.turnsLeft) > 0);
      if (!active) continue;
      if (typeof ev.hubId === 'string') eventDisruptedHubs.add(ev.hubId);
      if (typeof ev.nationId === 'string') eventDisruptedNations.add(ev.nationId);
      if (typeof ev.targetId === 'string') eventDisruptedNations.add(ev.targetId);
    }

    const nationExportCount = new Map<string, number>();
    for (let i = 0; i < exportRoutes.length; i++) {
      const r = exportRoutes[i];
      if (!r || r.active === false) continue;
      const ids = [r.from, r.to, r.a, r.b, r.nationId];
      for (let k = 0; k < ids.length; k++) {
        const nid = ids[k];
        if (typeof nid === 'string' && nid) {
          nationExportCount.set(nid, (nationExportCount.get(nid) || 0) + 1);
        }
      }
    }

    // 5. Indexer les gisements extractifs actifs
    const depositNations = new Set<string>();
    const rawDeposits = st.defconSystem?.materials?.deposits;
    if (Array.isArray(rawDeposits)) {
      for (let i = 0; i < rawDeposits.length; i++) {
        const d = rawDeposits[i];
        if (d && d.active !== false && typeof d.nationId === 'string') {
          depositNations.add(d.nationId);
        }
      }
    } else if (rawDeposits && typeof rawDeposits === 'object') {
      for (const k of Object.keys(rawDeposits)) {
        if (rawDeposits[k]) depositNations.add(k);
      }
    }

    // 6. Résoudre chaque nœud d'infrastructure
    this.resolvedVisuals.clear();
    for (let i = 0; i < this.activeNodes.length; i++) {
      const node = this.activeNodes[i];
      const isPlayerNode = Boolean(node.isPlayer || (playerId && node.nationId === playerId));
      const pStat = portStatusMap[node.id];
      const iStat = infraStatusMap[node.id];

      const statusLevel = Number(pStat?.level ?? iStat?.level ?? 0);
      const hubBoost = isPlayerNode ? (globalHubs >= 4 ? 1 : 0) : 0;
      const upgradedBoost = iStat?.upgraded ? 1 : 0;
      const effectiveTier = clampTier(
        Math.max(node.tier, statusLevel, node.tier + hubBoost + upgradedBoost)
      );

      const exportCount = nationExportCount.get(node.nationId) || 0;
      const hasStraitBlock =
        Array.isArray(node.straitIds) && node.straitIds.some((sid) => blockedStraits.has(sid));
      const isBlockaded = Boolean(
        pStat?.blocked ||
          pStat?.blockaded ||
          (isPlayerNode && playerBlockadedTurns > 0 && node.type === 'port') ||
          hasStraitBlock ||
          blockedNationsFromStraits.has(node.nationId) ||
          supplyBlockedNations.has(node.nationId)
      );

      const isDisrupted = Boolean(
        (Number(pStat?.disruptedTurns) || 0) > 0 ||
          (Number(iStat?.sabotagedTurns) || 0) > 0 ||
          eventDisruptedHubs.has(node.id) ||
          eventDisruptedNations.has(node.nationId)
      );

      const hasEspionagePulse = Boolean(
        espHubIds.has(node.id) ||
          (node.operatorKey && espOperatorKeys.has(node.operatorKey)) ||
          (Number(iStat?.tappedTurns) || 0) > 0 ||
          espNationIds.has(node.nationId)
      );

      const hasActiveAirlift = Boolean(
        node.type === 'airport' &&
          (airliftActiveNations.has(node.nationId) ||
            (isPlayerNode && playerId && airliftActiveNations.has(playerId)))
      );

      const isSecured = Boolean(
        (Number(pStat?.securedTurns) || 0) > 0 || (Number(iStat?.securedTurns) || 0) > 0
      );

      let visualState: InfraVisualState = 'normal';
      if (isBlockaded) visualState = 'blockaded';
      else if (isDisrupted) visualState = 'disrupted';
      else if (hasActiveAirlift) visualState = 'airlift';
      else if (hasEspionagePulse) visualState = 'espionage';
      else if (isSecured) visualState = 'secured';

      const useMilitaryVariant =
        node.type === 'port'
          ? Boolean(node.isMilitary || pStat?.military || (isPlayerNode && ssbnSubs > 0 && effectiveTier >= 2))
          : node.type === 'airport'
            ? Boolean(node.isMilitary || (isPlayerNode && airBombers > 0 && (node.isMilitary || effectiveTier >= 2)))
            : false;

      this.resolvedVisuals.set(node.id, {
        nodeId: node.id,
        visualState,
        effectiveTier,
        useMilitaryVariant,
        hasActiveAirlift,
        hasEspionagePulse,
        isBlockaded,
        hasExtractiveDeposit: depositNations.has(node.nationId),
        exportIntensity: Math.min(1, exportCount / 4),
      });
    }
  }

  private getDefaultVisual(node: InfraNode3D): InfraResolvedVisual {
    return {
      nodeId: node.id,
      visualState: 'normal',
      effectiveTier: node.tier,
      useMilitaryVariant: Boolean(node.isMilitary),
      hasActiveAirlift: false,
      hasEspionagePulse: false,
      isBlockaded: false,
      hasExtractiveDeposit: false,
      exportIntensity: 0,
    };
  }

  private clearAllCounts(): void {
    for (let i = 0; i < this.allInstancedMeshes.length; i++) {
      this.allInstancedMeshes[i].count = 0;
    }
    for (let i = 0; i < this.lod0StructuralBuckets.length; i++) {
      this.lod0StructuralBuckets[i].slots.length = 0;
    }
    for (let i = 0; i < this.lod1StructuralBuckets.length; i++) {
      this.lod1StructuralBuckets[i].slots.length = 0;
    }
    this.craneAnimSlots.length = 0;
    this.statusHaloSlots.length = 0;
    this.airliftSlots.length = 0;
  }

  /**
   * Calcule la liste des hubs visibles dans le frustum, applique l'anti-chevauchement
   * pour les micro-territoires et remplit les buffers InstancedMesh (matrix + color).
   */
  private rebuildVisibleInstances(nowMs: number): void {
    this.clearAllCounts();
    this.visiblePool.length = 0;

    const lod = this.currentLod;
    if (lod === 'hidden' || this.activeNodes.length === 0) {
      this.lastVisibleCount = 0;
      this.lastDrawCalls = 0;
      this.instancesDirty = false;
      this.emitMetrics();
      return;
    }

    const totalScale = Math.max(0.05, this.currentTotalScale);
    const marginX = Math.max(18, 48 / totalScale);
    const marginZ = Math.max(18, 48 / totalScale);
    const minX = this.camCenterX - this.viewHalfW - marginX;
    const maxX = this.camCenterX + this.viewHalfW + marginX;
    const minZ = this.camCenterZ - this.viewHalfZ - marginZ;
    const maxZ = this.camCenterZ + this.viewHalfZ + marginZ;

    // Échelle compensée selon mapZoom : lisible dès zoom 2.2, clampée au zoom 12+
    const targetCssPx = Math.min(38, Math.max(16.5, 13.0 + this.mapZoom * 2.1));
    const baseWorldScale = (targetCssPx / totalScale) * 0.44;
    const playerId = this.lastGameState?.playerId ?? null;

    for (let i = 0; i < this.activeNodes.length; i++) {
      const node = this.activeNodes[i];
      const visual = this.resolvedVisuals.get(node.id) ?? this.getDefaultVisual(node);
      const isPlayer = Boolean(node.isPlayer || (playerId && node.nationId === playerId));

      // Filtrage LOD1 (2.2 <= zoom < 5.0) : hubs majeurs (tier >= 2), pays du joueur ou pays inspecté
      if (
        lod === 'lod1' &&
        visual.effectiveTier < 2 &&
        !isPlayer &&
        !node.isFocused &&
        node.id !== this.hoveredNodeId &&
        node.id !== this.selectedNodeId
      ) {
        continue;
      }

      if (node.y < minZ || node.y > maxZ) continue;

      // Wrap horizontal infini par rapport au centre caméra
      const wrappedX =
        this.camCenterX +
        ((((node.x - this.camCenterX + MAP_LOGICAL_W * 0.5) % MAP_LOGICAL_W) + MAP_LOGICAL_W) %
          MAP_LOGICAL_W) -
        MAP_LOGICAL_W * 0.5;

      if (wrappedX < minX || wrappedX > maxX) continue;

      const tierMult =
        visual.effectiveTier >= 3 ? 1.16 : visual.effectiveTier === 2 ? 1.03 : 0.90;
      const focusMult =
        node.id === this.selectedNodeId
          ? 1.18
          : node.id === this.hoveredNodeId
            ? 1.12
            : node.isFocused
              ? 1.08
              : 1.0;

      this.visiblePool.push({
        node,
        visual,
        wx: wrappedX,
        wz: node.y,
        scale: baseWorldScale * tierMult * focusMult,
      });
    }

    // Léger espacement déterministe anti-chevauchement pour les micro-territoires (Europe, Caraïbes, Pacifique)
    const count = this.visiblePool.length;
    if (count > 1) {
      const minClearance = Math.max(1.2, 20.0 / totalScale);
      const minClearanceSq = minClearance * minClearance;
      for (let a = 0; a < count; a++) {
        const sa = this.visiblePool[a];
        for (let b = a + 1; b < count; b++) {
          const sb = this.visiblePool[b];
          let dx = sb.wx - sa.wx;
          let dz = sb.wz - sa.wz;
          const dSq = dx * dx + dz * dz;
          if (dSq < minClearanceSq) {
            const dist = Math.sqrt(dSq);
            if (dist < 0.001) {
              // Direction déterministe basée sur l'index
              const ang = (a * 1.618 + b * 2.399) % (Math.PI * 2);
              dx = Math.cos(ang);
              dz = Math.sin(ang);
            } else {
              dx /= dist;
              dz /= dist;
            }
            const push = (minClearance - dist) * 0.45;
            sa.wx -= dx * push;
            sa.wz -= dz * push;
            sb.wx += dx * push;
            sb.wz += dz * push;
          }
        }
      }
    }

    // Répartir chaque hub visible dans son bucket InstancedMesh
    for (let i = 0; i < count; i++) {
      const slot = this.visiblePool[i];
      let targetBucket: InstancedBucket;

      if (lod === 'lod1') {
        targetBucket =
          slot.node.type === 'port'
            ? this.portLod1Bucket
            : slot.node.type === 'airport'
              ? this.airportLod1Bucket
              : this.terminalLod1Bucket;
      } else {
        if (slot.node.type === 'port') {
          targetBucket = slot.visual.useMilitaryVariant
            ? this.portMilLod0Bucket
            : this.portLod0Bucket;
        } else if (slot.node.type === 'airport') {
          targetBucket = slot.visual.useMilitaryVariant
            ? this.airportBomberLod0Bucket
            : this.airportLod0Bucket;
        } else {
          targetBucket = this.terminalLod0Bucket;
        }
      }

      if (targetBucket.slots.length >= MAX_INSTANCES_PER_BUCKET) continue;
      const idx = targetBucket.slots.length;
      targetBucket.slots.push(slot);

      _dummyPos.set(slot.wx, 0, slot.wz);
      _dummyEuler.set(0, slot.node.rotation || 0, 0, 'YXZ');
      _dummyQuat.setFromEuler(_dummyEuler);
      _dummyScale.setScalar(slot.scale);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      targetBucket.mesh.setMatrixAt(idx, _dummyMatrix);

      this.resolveInstanceTint(slot, nowMs, _dummyColor);
      targetBucket.mesh.setColorAt(idx, _dummyColor);

      // Enregistrer les effets animés légers en LOD0 uniquement
      if (lod === 'lod0') {
        if (slot.node.type === 'port' && this.craneAnimSlots.length < MAX_INSTANCES_PER_BUCKET) {
          this.craneAnimSlots.push(slot);
        }
        const needsHalo =
          slot.node.type === 'airport' ||
          slot.visual.isBlockaded ||
          slot.visual.visualState === 'disrupted' ||
          slot.visual.hasEspionagePulse ||
          slot.visual.hasActiveAirlift ||
          slot.node.id === this.hoveredNodeId ||
          slot.node.id === this.selectedNodeId;
        if (needsHalo && this.statusHaloSlots.length < MAX_INSTANCES_PER_BUCKET) {
          this.statusHaloSlots.push(slot);
        }
        if (slot.visual.hasActiveAirlift && this.airliftSlots.length < MAX_INSTANCES_PER_BUCKET) {
          this.airliftSlots.push(slot);
        }
      }
    }

    // Valider les counts et marquer les buffers GPU à jour
    let activeDrawCalls = 0;
    const activeStructural =
      lod === 'lod1' ? this.lod1StructuralBuckets : this.lod0StructuralBuckets;

    for (let i = 0; i < activeStructural.length; i++) {
      const b = activeStructural[i];
      b.mesh.count = b.slots.length;
      if (b.slots.length > 0) {
        b.mesh.instanceMatrix.needsUpdate = true;
        if (b.mesh.instanceColor) b.mesh.instanceColor.needsUpdate = true;
        activeDrawCalls++;
      }
    }

    if (lod === 'lod0') {
      activeDrawCalls += this.updateLod0Animations(nowMs);
    }

    this.lastVisibleCount = count;
    this.lastDrawCalls = activeDrawCalls;
    this.instancesDirty = false;
    this.emitMetrics();
  }

  /**
   * Calcule la teinte multiplicatrice (`instanceColor`) selon le state v8 :
   * - Normal : neutre lumineux (légère teinte dorée sur tier 3 / joueur)
   * - Blocus / Interdiction : alerte rouge / ambre
   * - Espionnage : pulse cyan / violet
   * - Pont aérien : éclat bleu azur
   */
  private resolveInstanceTint(slot: VisibleSlot, nowMs: number, out: THREE.Color): void {
    const { visual, node } = slot;
    const isFocus = node.id === this.selectedNodeId || node.id === this.hoveredNodeId;

    if (visual.isBlockaded || visual.visualState === 'disrupted') {
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.007 + slot.wx * 0.05);
      out.setRGB(1.0, 0.38 + pulse * 0.28, 0.30 + pulse * 0.12);
      return;
    }
    if (visual.hasEspionagePulse) {
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0055 + slot.wz * 0.08);
      out.setRGB(0.68 + pulse * 0.24, 0.80 - pulse * 0.14, 1.0);
      return;
    }
    if (visual.hasActiveAirlift) {
      out.setRGB(0.84, 0.96, 1.0);
      return;
    }
    if (isFocus) {
      out.setRGB(1.12, 1.08, 0.92);
      return;
    }
    if (visual.visualState === 'secured') {
      out.setRGB(0.86, 1.04, 0.92);
      return;
    }
    if (visual.effectiveTier >= 3 || node.isPlayer) {
      out.setRGB(1.04, 1.01, 0.94);
      return;
    }
    if (node.type === 'terminal' && visual.hasExtractiveDeposit) {
      out.setRGB(1.04, 0.95, 0.82);
      return;
    }
    out.setRGB(0.95, 0.97, 1.0);
  }

  /**
   * Animations LOD0 ultra-légères (100% InstancedMesh, zéro allocation) :
   * - Rotation subtile des flèches de grues portuaires
   * - Anneaux de statut & balises d'aéroport pulsantes (blocus rouge/ambre, espionnage cyan/violet)
   * - Avion cargo en orbite au-dessus des aéroports en pont aérien (`airliftCooldown > 0`)
   */
  private updateLod0Animations(nowMs: number): number {
    let extraDrawCalls = 0;

    // 1. Rotation subtile des grues portuaires
    const craneCount = this.craneAnimSlots.length;
    this.craneAnimMesh.count = craneCount;
    if (craneCount > 0) {
      for (let i = 0; i < craneCount; i++) {
        const s = this.craneAnimSlots[i];
        const swing = s.visual.isBlockaded ? 0 : Math.sin(nowMs * 0.0014 + i * 1.7) * 0.24;
        _dummyPos.set(s.wx, 0, s.wz);
        _dummyEuler.set(0, (s.node.rotation || 0) + swing, 0, 'YXZ');
        _dummyQuat.setFromEuler(_dummyEuler);
        _dummyScale.setScalar(s.scale);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.craneAnimMesh.setMatrixAt(i, _dummyMatrix);
        _dummyColor.setHex(s.visual.isBlockaded ? 0xff6b6b : 0xfde047);
        this.craneAnimMesh.setColorAt(i, _dummyColor);
      }
      this.craneAnimMesh.instanceMatrix.needsUpdate = true;
      if (this.craneAnimMesh.instanceColor) this.craneAnimMesh.instanceColor.needsUpdate = true;
      extraDrawCalls++;
    }

    // 2. Balises lumineuses & anneaux d'alerte (blocus, espionnage, sélection, balise aéroport)
    const haloCount = this.statusHaloSlots.length;
    this.statusHaloMesh.count = haloCount;
    if (haloCount > 0) {
      for (let i = 0; i < haloCount; i++) {
        const s = this.statusHaloSlots[i];
        const phase = nowMs * 0.005 + i * 1.13;
        const pulse = 0.5 + 0.5 * Math.sin(phase);
        const isSel = s.node.id === this.selectedNodeId;
        const isHov = s.node.id === this.hoveredNodeId;

        let ringScale = s.scale * (0.96 + pulse * 0.14);
        if (s.visual.isBlockaded || s.visual.visualState === 'disrupted') {
          _dummyColor.setRGB(1.0, 0.22 + pulse * 0.36, 0.18);
          ringScale = s.scale * (1.04 + pulse * 0.18);
        } else if (s.visual.hasEspionagePulse) {
          // Pulse discret cyan / violet
          _dummyColor.setRGB(0.28 + pulse * 0.48, 0.85 - pulse * 0.35, 1.0);
          ringScale = s.scale * (0.98 + pulse * 0.16);
        } else if (s.visual.hasActiveAirlift) {
          _dummyColor.setRGB(0.35, 0.84, 1.0);
          ringScale = s.scale * (1.02 + pulse * 0.20);
        } else if (isSel || isHov) {
          _dummyColor.setHex(isSel ? 0xfde047 : 0x38bdf8);
          ringScale = s.scale * (1.08 + pulse * 0.08);
        } else {
          // Balise lumineuse discrète d'aéroport actif
          _dummyColor.setRGB(0.75, 0.52 + pulse * 0.35, 1.0);
          ringScale = s.scale * (0.88 + pulse * 0.10);
        }

        _dummyPos.set(s.wx, 0.02, s.wz);
        _dummyEuler.set(0, s.node.rotation || 0, 0, 'YXZ');
        _dummyQuat.setFromEuler(_dummyEuler);
        _dummyScale.setScalar(ringScale);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.statusHaloMesh.setMatrixAt(i, _dummyMatrix);
        this.statusHaloMesh.setColorAt(i, _dummyColor);
      }
      this.statusHaloMesh.instanceMatrix.needsUpdate = true;
      if (this.statusHaloMesh.instanceColor) this.statusHaloMesh.instanceColor.needsUpdate = true;
      extraDrawCalls++;
    }

    // 3. Avion cargo en orbite ascendante lors d'un pont aérien actif (`airliftCooldown > 0`)
    const airliftCount = this.airliftSlots.length;
    this.airliftPlaneMesh.count = airliftCount;
    if (airliftCount > 0) {
      for (let i = 0; i < airliftCount; i++) {
        const s = this.airliftSlots[i];
        const ang = nowMs * 0.0022 + i * 2.1;
        const orbitR = s.scale * 1.35;
        const px = s.wx + Math.cos(ang) * orbitR;
        const pz = s.wz + Math.sin(ang) * orbitR;
        const py = s.scale * (1.25 + 0.18 * Math.sin(ang * 2));
        // Tangent au cercle orbital (+Z = nez de l'avion)
        const yaw = -ang;
        _dummyPos.set(px, py, pz);
        _dummyEuler.set(0.08, yaw, -0.28, 'YXZ');
        _dummyQuat.setFromEuler(_dummyEuler);
        _dummyScale.setScalar(s.scale * 0.92);
        _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
        this.airliftPlaneMesh.setMatrixAt(i, _dummyMatrix);
        _dummyColor.setHex(0xe0f2fe);
        this.airliftPlaneMesh.setColorAt(i, _dummyColor);
      }
      this.airliftPlaneMesh.instanceMatrix.needsUpdate = true;
      if (this.airliftPlaneMesh.instanceColor) this.airliftPlaneMesh.instanceColor.needsUpdate = true;
      extraDrawCalls++;
    }

    // Mettre à jour le pulse colorimétrique sur les instances bloquées / espionnées en LOD0
    for (let bi = 0; bi < this.lod0StructuralBuckets.length; bi++) {
      const bucket = this.lod0StructuralBuckets[bi];
      let dirtyColor = false;
      for (let si = 0; si < bucket.slots.length; si++) {
        const slot = bucket.slots[si];
        if (slot.visual.isBlockaded || slot.visual.visualState === 'disrupted' || slot.visual.hasEspionagePulse) {
          this.resolveInstanceTint(slot, nowMs, _dummyColor);
          bucket.mesh.setColorAt(si, _dummyColor);
          dirtyColor = true;
        }
      }
      if (dirtyColor && bucket.mesh.instanceColor) {
        bucket.mesh.instanceColor.needsUpdate = true;
      }
    }

    return extraDrawCalls;
  }

  /**
   * Raycasting compatible `InstancedMesh` : retourne le hub exact (ID + métadonnées)
   * sous les coordonnées écran `(clientX, clientY)` du pointeur.
   */
  public raycast(clientX: number, clientY: number): InfraRaycastHit | null {
    if (this.disposed || this.currentLod === 'hidden' || this.lastVisibleCount === 0) {
      return null;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    if (relX < 0 || relX > rect.width || relY < 0 || relY > rect.height) return null;

    _ndcVec.set((relX / rect.width) * 2 - 1, -(relY / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(_ndcVec, this.camera);

    const activeBuckets =
      this.currentLod === 'lod1' ? this.lod1StructuralBuckets : this.lod0StructuralBuckets;

    let bestSlot: VisibleSlot | null = null;
    let bestDist = Infinity;
    let bestInstanceId = -1;

    for (let bi = 0; bi < activeBuckets.length; bi++) {
      const bucket = activeBuckets[bi];
      if (bucket.mesh.count <= 0) continue;
      const hits = this.raycaster.intersectObject(bucket.mesh, false);
      if (hits.length === 0) continue;
      const first = hits[0];
      if (first.instanceId === undefined) continue;
      const slot = bucket.slots[first.instanceId];
      if (!slot) continue;
      if (first.distance < bestDist) {
        bestDist = first.distance;
        bestSlot = slot;
        bestInstanceId = first.instanceId;
      }
    }

    if (!bestSlot) return null;

    _projVec.set(bestSlot.wx, 0, bestSlot.wz).project(this.camera);
    const screenX = ((_projVec.x + 1) * 0.5) * rect.width;
    const screenY = ((1 - _projVec.y) * 0.5) * rect.height;

    return {
      node: bestSlot.node,
      visual: bestSlot.visual,
      instanceId: bestInstanceId,
      distance: bestDist,
      screenX,
      screenY,
    };
  }

  private scheduleVisualRefresh(): void {
    if (this.disposed || this.currentLod === 'hidden') return;
    this.rebuildVisibleInstances(performance.now());
    if (this.currentLod === 'lod0' && this.lastVisibleCount > 0) {
      this.ensureAnimationLoop();
    } else {
      this.renderOnce();
    }
  }

  private renderOnce(): void {
    if (this.disposed || this.currentLod === 'hidden') return;
    this.renderer.render(this.scene, this.camera);
  }

  private ensureAnimationLoop(): void {
    if (this.disposed || this.loopRunning) return;
    this.loopRunning = true;
    this.tickLoop();
  }

  private stopAnimationLoop(): void {
    this.loopRunning = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.softwareTimerId) {
      window.clearTimeout(this.softwareTimerId);
      this.softwareTimerId = 0;
    }
  }

  private afterSoftwareDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.softwareTimerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed || !this.loopRunning) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        this.softwareTimerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.softwareTimerId = window.setTimeout(cb, 80);
      }
    };
    this.softwareTimerId = window.setTimeout(poll, 5);
  }

  private tickLoop = (): void => {
    if (this.disposed || !this.loopRunning || this.currentLod !== 'lod0' || this.lastVisibleCount === 0) {
      this.stopAnimationLoop();
      return;
    }
    const now = performance.now();
    if (this.instancesDirty) {
      this.rebuildVisibleInstances(now);
    } else {
      this.updateLod0Animations(now);
    }
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterSoftwareDraw(this.tickLoop);
    } else {
      this.rafId = requestAnimationFrame(this.tickLoop);
    }
  };

  private emitMetrics(): void {
    if (this.onMetricsCb) {
      this.onMetricsCb(this.getMetrics());
    }
  }

  /**
   * Nettoyage complet GPU/mémoire (géométries, matériaux, PMREM, renderer et DOM)
   * pour éviter toute fuite lors des chargements de sauvegarde ou changements de pays.
   */
  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopAnimationLoop();

    for (let i = 0; i < this.allInstancedMeshes.length; i++) {
      const m = this.allInstancedMeshes[i];
      this.scene.remove(m);
      m.dispose();
    }

    this.geoBundle.dispose();

    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
    }
    this.scene.environment = null;
    this.scene.clear();

    const canvas = this.renderer.domElement;
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }

    this.resolvedVisuals.clear();
    this.visiblePool.length = 0;
    this.craneAnimSlots.length = 0;
    this.statusHaloSlots.length = 0;
    this.airliftSlots.length = 0;
  }
}
