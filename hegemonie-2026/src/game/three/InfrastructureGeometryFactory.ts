import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface InfrastructureGeometryBundle {
  /** Matériau PBR unique partagé par toutes les géométries structurelles (Vertex Colors) */
  sharedMaterial: THREE.MeshStandardMaterial;
  /** Matériau émissif partagé pour les balises, anneaux d'alerte et effets d'espionnage */
  beaconMaterial: THREE.MeshBasicMaterial;

  portLod0: THREE.BufferGeometry;
  portMilitaryLod0: THREE.BufferGeometry;
  portLod1: THREE.BufferGeometry;

  terminalLod0: THREE.BufferGeometry;
  terminalLod1: THREE.BufferGeometry;

  airportLod0: THREE.BufferGeometry;
  airportBomberLod0: THREE.BufferGeometry;
  airportLod1: THREE.BufferGeometry;

  /** Sous-maillage animé (flèche/chariot de grue portuaire en LOD0) */
  craneJibAnimLod0: THREE.BufferGeometry;
  /** Anneau/balise de statut (blocus, espionnage, balise aéroport) */
  statusBeaconGeo: THREE.BufferGeometry;
  /** Avion cargo léger animé en orbite lors d'un pont aérien actif */
  airliftPlaneGeo: THREE.BufferGeometry;

  dispose: () => void;
}

const _tmpColor = new THREE.Color();
const _tmpMat4 = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpPos = new THREE.Vector3();
const _tmpScale = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();

/**
 * Normalise une primitive Three.js (non-indexée, position + normal + color),
 * applique une transformation locale et peint sa couleur par sommet (Vertex Color)
 * avec un léger dégradé vertical (ambient occlusion procédurale sur la base).
 */
function paintPart(
  source: THREE.BufferGeometry,
  hexColor: number,
  tx = 0,
  ty = 0,
  tz = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  sx = 1,
  sy = 1,
  sz = 1,
  aoBottom = 0.78
): THREE.BufferGeometry {
  const geo = source.index ? source.toNonIndexed() : source.clone();
  source.dispose();

  // Supprimer les attributs superflus (ex. uv) afin que mergeGeometries soit 100% homogène
  if (geo.attributes.uv) geo.deleteAttribute('uv');
  if (geo.attributes.uv1) geo.deleteAttribute('uv1');

  _tmpEuler.set(rx, ry, rz, 'YXZ');
  _tmpQuat.setFromEuler(_tmpEuler);
  _tmpPos.set(tx, ty, tz);
  _tmpScale.set(sx, sy, sz);
  _tmpMat4.compose(_tmpPos, _tmpQuat, _tmpScale);
  geo.applyMatrix4(_tmpMat4);
  geo.computeVertexNormals();

  const posAttr = geo.attributes.position;
  const count = posAttr.count;
  const colors = new Float32Array(count * 3);
  _tmpColor.setHex(hexColor);

  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < count; i++) {
    const y = posAttr.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const spanY = Math.max(0.001, maxY - minY);

  for (let i = 0; i < count; i++) {
    const yNorm = (posAttr.getY(i) - minY) / spanY;
    const shade = aoBottom + (1 - aoBottom) * Math.min(1, Math.max(0, yNorm));
    colors[i * 3] = _tmpColor.r * shade;
    colors[i * 3 + 1] = _tmpColor.g * shade;
    colors[i * 3 + 2] = _tmpColor.b * shade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  for (let i = 0; i < parts.length; i++) {
    parts[i].dispose();
  }
  if (!merged) {
    throw new Error('[InfrastructureGeometryFactory] Échec de mergeGeometries.');
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Ajoute un portique à conteneurs stylisé (jambes en A, traverse, flèche en porte-à-faux, cabine).
 */
function pushGantryCrane(
  parts: THREE.BufferGeometry[],
  x: number,
  z: number,
  frameHex: number,
  accentHex: number,
  height = 0.72
): void {
  const legSpread = 0.14;
  // 4 montants de portique
  parts.push(
    paintPart(new THREE.BoxGeometry(0.045, height, 0.045), frameHex, x - legSpread, height * 0.5 + 0.12, z - 0.09),
    paintPart(new THREE.BoxGeometry(0.045, height, 0.045), frameHex, x + legSpread, height * 0.5 + 0.12, z - 0.09),
    paintPart(new THREE.BoxGeometry(0.045, height, 0.045), frameHex, x - legSpread, height * 0.5 + 0.12, z + 0.09),
    paintPart(new THREE.BoxGeometry(0.045, height, 0.045), frameHex, x + legSpread, height * 0.5 + 0.12, z + 0.09)
  );
  // Traverse supérieure + flèche surplombant la mer (+Z)
  parts.push(
    paintPart(new THREE.BoxGeometry(legSpread * 2 + 0.08, 0.055, 0.24), frameHex, x, height + 0.08, z),
    paintPart(new THREE.BoxGeometry(0.075, 0.055, 0.78), accentHex, x, height + 0.12, z + 0.24),
    // Tirant incliné de contreventement
    paintPart(new THREE.BoxGeometry(0.032, 0.032, 0.48), frameHex, x, height + 0.24, z + 0.16, 0.42, 0, 0),
    // Cabine du grutier
    paintPart(new THREE.BoxGeometry(0.11, 0.09, 0.12), 0xf8fafc, x, height - 0.06, z + 0.22)
  );
}

/**
 * Ajoute un avion low-poly stylisé (civil/cargo à ailes en flèche ou bombardier stratégique delta).
 */
function pushStylizedAircraft(
  parts: THREE.BufferGeometry[],
  x: number,
  y: number,
  z: number,
  yaw: number,
  scale: number,
  isBomber: boolean
): void {
  const bodyHex = isBomber ? 0x334155 : 0xf1f5f9;
  const wingHex = isBomber ? 0x1e293b : 0xcbd5e1;
  const accentHex = isBomber ? 0xef4444 : 0x38bdf8;
  const group: THREE.BufferGeometry[] = [];

  if (isBomber) {
    // Bombardier furtif / aile delta stratégique
    group.push(
      paintPart(new THREE.ConeGeometry(0.11, 0.58, 4), bodyHex, 0, 0.06, 0.06, Math.PI * 0.5, 0, 0),
      paintPart(new THREE.BoxGeometry(0.66, 0.032, 0.24), wingHex, 0, 0.055, -0.02),
      paintPart(new THREE.BoxGeometry(0.14, 0.055, 0.12), 0x0f172a, 0, 0.08, 0.12),
      paintPart(new THREE.BoxGeometry(0.04, 0.12, 0.14), accentHex, 0, 0.11, -0.18)
    );
  } else {
    // Cargo / long-courrier civil à ailes en flèche et dérive bleue
    group.push(
      paintPart(new THREE.CylinderGeometry(0.042, 0.048, 0.56, 6), bodyHex, 0, 0.065, 0, Math.PI * 0.5, 0, 0),
      paintPart(new THREE.ConeGeometry(0.042, 0.14, 6), bodyHex, 0, 0.065, 0.34, Math.PI * 0.5, 0, 0),
      paintPart(new THREE.BoxGeometry(0.56, 0.022, 0.12), wingHex, 0, 0.06, 0.02),
      paintPart(new THREE.BoxGeometry(0.22, 0.018, 0.075), wingHex, 0, 0.065, -0.23),
      paintPart(new THREE.BoxGeometry(0.024, 0.13, 0.10), accentHex, 0, 0.125, -0.22)
    );
  }

  const plane = mergeParts(group);
  _tmpEuler.set(0, yaw, 0, 'YXZ');
  _tmpQuat.setFromEuler(_tmpEuler);
  _tmpPos.set(x, y, z);
  _tmpScale.setScalar(scale);
  _tmpMat4.compose(_tmpPos, _tmpQuat, _tmpScale);
  plane.applyMatrix4(_tmpMat4);
  plane.computeVertexNormals();
  parts.push(plane);
}

/**
 * Fabrique procédurale des géométries low-poly LOD0 / LOD1 (zéro asset externe).
 */
export class InfrastructureGeometryFactory {
  public static buildAll(): InfrastructureGeometryBundle {
    // 1 seul MeshStandardMaterial partagé pour tous les bâtiments/infrastructures
    const sharedMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.58,
      metalness: 0.28,
      flatShading: true,
    });

    const beaconMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const portLod0 = InfrastructureGeometryFactory.createPortLod0(false);
    const portMilitaryLod0 = InfrastructureGeometryFactory.createPortLod0(true);
    const portLod1 = InfrastructureGeometryFactory.createPortLod1();

    const terminalLod0 = InfrastructureGeometryFactory.createTerminalLod0();
    const terminalLod1 = InfrastructureGeometryFactory.createTerminalLod1();

    const airportLod0 = InfrastructureGeometryFactory.createAirportLod0(false);
    const airportBomberLod0 = InfrastructureGeometryFactory.createAirportLod0(true);
    const airportLod1 = InfrastructureGeometryFactory.createAirportLod1();

    const craneJibAnimLod0 = InfrastructureGeometryFactory.createCraneJibAnimLod0();
    const statusBeaconGeo = InfrastructureGeometryFactory.createStatusBeaconGeo();
    const airliftPlaneGeo = InfrastructureGeometryFactory.createAirliftPlaneGeo();

    const allGeos = [
      portLod0,
      portMilitaryLod0,
      portLod1,
      terminalLod0,
      terminalLod1,
      airportLod0,
      airportBomberLod0,
      airportLod1,
      craneJibAnimLod0,
      statusBeaconGeo,
      airliftPlaneGeo,
    ];

    return {
      sharedMaterial,
      beaconMaterial,
      portLod0,
      portMilitaryLod0,
      portLod1,
      terminalLod0,
      terminalLod1,
      airportLod0,
      airportBomberLod0,
      airportLod1,
      craneJibAnimLod0,
      statusBeaconGeo,
      airliftPlaneGeo,
      dispose: () => {
        for (let i = 0; i < allGeos.length; i++) {
          allGeos[i].dispose();
        }
        sharedMaterial.dispose();
        beaconMaterial.dispose();
      },
    };
  }

  /**
   * PORT LOD0 : Quai béton orienté vers la mer (+Z), 3 portiques à conteneurs,
   * îlots de conteneurs polychromes, entrepôt logistique et variante navale/SNLE.
   */
  private static createPortLod0(militaryVariant: boolean): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];

    // Socle / quai en béton armé + bordure maritime foncée
    parts.push(
      paintPart(new THREE.BoxGeometry(2.15, 0.12, 1.35), 0x475569, 0, 0.06, -0.05),
      paintPart(new THREE.BoxGeometry(2.22, 0.05, 0.22), 0x334155, 0, 0.035, 0.62),
      // Môle secondaire perpendiculaire vers le large (+Z)
      paintPart(new THREE.BoxGeometry(0.46, 0.11, 0.72), 0x64748b, -0.78, 0.055, 0.85)
    );

    // 2 à 3 portiques à conteneurs stylisés le long du quai
    const cranePrimary = militaryVariant ? 0x94a3b8 : 0xf59e0b;
    const craneBoom = militaryVariant ? 0x38bdf8 : 0xfbbf24;
    pushGantryCrane(parts, -0.42, 0.34, cranePrimary, craneBoom, 0.72);
    pushGantryCrane(parts, 0.22, 0.34, cranePrimary, craneBoom, 0.72);
    if (!militaryVariant) {
      pushGantryCrane(parts, 0.78, 0.34, 0x0ea5e9, 0x38bdf8, 0.66);
    }

    // Blocs de conteneurs empilés (colorimétrie lisible en vue wargame)
    const containers: Array<[number, number, number, number, number, number, number]> = [
      [-0.55, 0.21, -0.22, 0.34, 0.16, 0.14, 0x0284c7],
      [-0.55, 0.37, -0.22, 0.34, 0.15, 0.14, 0xef4444],
      [-0.14, 0.21, -0.22, 0.34, 0.16, 0.14, 0x10b981],
      [-0.14, 0.37, -0.22, 0.32, 0.15, 0.14, 0xf59e0b],
      [0.32, 0.21, -0.22, 0.36, 0.16, 0.14, 0x38bdf8],
      [0.32, 0.37, -0.22, 0.34, 0.15, 0.14, 0xe2e8f0],
      [-0.25, 0.21, -0.44, 0.42, 0.16, 0.14, 0x6366f1],
      [0.24, 0.21, -0.44, 0.38, 0.16, 0.14, 0xf97316],
    ];
    for (let i = 0; i < containers.length; i++) {
      const [cx, cy, cz, w, h, d, col] = containers[i];
      parts.push(paintPart(new THREE.BoxGeometry(w, h, d), col, cx, cy, cz));
    }

    // Entrepôt portuaire / capitainerie arrière
    parts.push(
      paintPart(new THREE.BoxGeometry(0.56, 0.22, 0.34), 0x94a3b8, 0.72, 0.23, -0.36),
      paintPart(new THREE.BoxGeometry(0.18, 0.34, 0.18), 0xe2e8f0, -0.82, 0.29, -0.42)
    );

    // Variante militaire / SNLE : sous-marin / bâtiment de guerre à quai + mât radar naval
    if (militaryVariant) {
      // Quai blindé + alvéole sous-marine
      parts.push(
        paintPart(new THREE.BoxGeometry(0.52, 0.26, 0.56), 0x334155, 0.72, 0.25, 0.26),
        // Coque SNLE sombre amarrée le long du môle
        paintPart(new THREE.CapsuleGeometry(0.095, 0.62, 4, 8), 0x1e293b, -0.38, 0.09, 0.96, 0, 0, Math.PI * 0.5),
        // Kiosque (massif) du sous-marin
        paintPart(new THREE.BoxGeometry(0.14, 0.16, 0.08), 0x0f172a, -0.28, 0.20, 0.96),
        // Mât radar naval + radôme blanc
        paintPart(new THREE.CylinderGeometry(0.025, 0.045, 0.52, 6), 0x64748b, 0.76, 0.58, 0.16),
        paintPart(new THREE.OctahedronGeometry(0.09, 0), 0xf8fafc, 0.76, 0.88, 0.16)
      );
    } else {
      // Navire porte-conteneurs stylisé en cours de chargement côté mer
      parts.push(
        paintPart(new THREE.BoxGeometry(0.76, 0.11, 0.24), 0x1e3a5f, 0.12, 0.06, 0.95),
        paintPart(new THREE.BoxGeometry(0.16, 0.22, 0.21), 0xf8fafc, -0.18, 0.19, 0.95),
        paintPart(new THREE.BoxGeometry(0.22, 0.11, 0.18), 0xf97316, 0.08, 0.16, 0.95),
        paintPart(new THREE.BoxGeometry(0.20, 0.11, 0.18), 0x38bdf8, 0.32, 0.16, 0.95)
      );
    }

    return mergeParts(parts);
  }

  /**
   * PORT LOD1 : Silhouette lisible ultra-légère pour les zooms intermédiaires (2.2 – 5.0).
   */
  private static createPortLod1(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [
      paintPart(new THREE.BoxGeometry(2.05, 0.14, 1.32), 0x475569, 0, 0.07, 0),
      // 2 silhouettes simplifiées de grues
      paintPart(new THREE.BoxGeometry(0.18, 0.72, 0.18), 0xf59e0b, -0.45, 0.44, 0.26),
      paintPart(new THREE.BoxGeometry(0.14, 0.08, 0.68), 0xfbbf24, -0.45, 0.78, 0.42),
      paintPart(new THREE.BoxGeometry(0.18, 0.72, 0.18), 0x38bdf8, 0.38, 0.44, 0.26),
      paintPart(new THREE.BoxGeometry(0.14, 0.08, 0.68), 0x7dd3fc, 0.38, 0.78, 0.42),
      // Bloc conteneurs agrégé
      paintPart(new THREE.BoxGeometry(1.15, 0.28, 0.46), 0x0ea5e9, 0, 0.26, -0.26),
    ];
    return mergeParts(parts);
  }

  /**
   * TERMINAL LOD0 : Plateforme logistique & énergétique (cuves pétrole/gaz/uranium,
   * hall de transit nervuré, faisceau ferroviaire/routier, portique d'entrée).
   */
  private static createTerminalLod0(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];

    // Dalle logistique octogonale / chanfreinée
    parts.push(
      paintPart(new THREE.BoxGeometry(2.1, 0.11, 1.55), 0x334155, 0, 0.055, 0),
      paintPart(new THREE.BoxGeometry(2.0, 0.03, 1.45), 0x475569, 0, 0.125, 0)
    );

    // 3 cuves cylindriques (pétrole ambre, GNL blanc/cyan, cuve énergétique cerclée)
    parts.push(
      // Cuve 1 : Pétrole / raffinerie
      paintPart(new THREE.CylinderGeometry(0.24, 0.25, 0.48, 10), 0xe2e8f0, -0.62, 0.36, -0.32),
      paintPart(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 10), 0xf59e0b, -0.62, 0.44, -0.32),
      // Cuve 2 : Gaz / GNL dôme
      paintPart(new THREE.CylinderGeometry(0.23, 0.24, 0.44, 10), 0xcbd5e1, -0.08, 0.34, -0.34),
      paintPart(new THREE.SphereGeometry(0.22, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), 0x38bdf8, -0.08, 0.54, -0.34),
      // Cuve 3 : Stockage uranium / chimie stratégique
      paintPart(new THREE.CylinderGeometry(0.18, 0.19, 0.40, 10), 0x94a3b8, -0.36, 0.32, 0.14),
      paintPart(new THREE.CylinderGeometry(0.195, 0.195, 0.05, 10), 0x34d399, -0.36, 0.38, 0.14),
      // Conduite aérienne reliant les cuves au hall
      paintPart(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 6), 0x94a3b8, -0.05, 0.40, -0.08, 0, 0, Math.PI * 0.5)
    );

    // Hall de transit nervuré (toit + 4 nervures structurelles)
    parts.push(
      paintPart(new THREE.BoxGeometry(0.86, 0.36, 0.62), 0x64748b, 0.48, 0.30, -0.18),
      paintPart(new THREE.BoxGeometry(0.90, 0.06, 0.66), 0x10b981, 0.48, 0.50, -0.18)
    );
    for (let ri = 0; ri < 4; ri++) {
      const rx = 0.16 + ri * 0.21;
      parts.push(paintPart(new THREE.BoxGeometry(0.05, 0.42, 0.68), 0xcbd5e1, rx, 0.33, -0.18));
    }

    // Faisceau ferroviaire / routier (ballast + 2 voies parallèles + rame fret stylisée)
    parts.push(
      paintPart(new THREE.BoxGeometry(1.96, 0.03, 0.34), 0x1e293b, 0, 0.15, 0.48),
      paintPart(new THREE.BoxGeometry(1.94, 0.02, 0.035), 0x94a3b8, 0, 0.175, 0.40),
      paintPart(new THREE.BoxGeometry(1.94, 0.02, 0.035), 0x94a3b8, 0, 0.175, 0.56),
      // Rame de wagons intermodaux
      paintPart(new THREE.BoxGeometry(0.32, 0.13, 0.14), 0x34d399, -0.45, 0.24, 0.48),
      paintPart(new THREE.BoxGeometry(0.30, 0.13, 0.14), 0x0ea5e9, -0.08, 0.24, 0.48),
      paintPart(new THREE.BoxGeometry(0.30, 0.13, 0.14), 0xf59e0b, 0.28, 0.24, 0.48)
    );

    // Portique d'entrée routier/ferroviaire
    parts.push(
      paintPart(new THREE.BoxGeometry(0.06, 0.44, 0.06), 0x34d399, 0.80, 0.35, 0.28),
      paintPart(new THREE.BoxGeometry(0.06, 0.44, 0.06), 0x34d399, 0.80, 0.35, 0.68),
      paintPart(new THREE.BoxGeometry(0.10, 0.08, 0.48), 0x6ee7b7, 0.80, 0.56, 0.48)
    );

    return mergeParts(parts);
  }

  /**
   * TERMINAL LOD1 : Silhouette énergétique & logistique simplifiée.
   */
  private static createTerminalLod1(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [
      paintPart(new THREE.BoxGeometry(2.0, 0.13, 1.45), 0x334155, 0, 0.065, 0),
      paintPart(new THREE.CylinderGeometry(0.26, 0.27, 0.48, 8), 0xe2e8f0, -0.48, 0.36, -0.18),
      paintPart(new THREE.CylinderGeometry(0.24, 0.25, 0.44, 8), 0x38bdf8, -0.02, 0.34, -0.22),
      paintPart(new THREE.BoxGeometry(0.84, 0.38, 0.62), 0x10b981, 0.52, 0.31, -0.12),
      paintPart(new THREE.BoxGeometry(1.88, 0.08, 0.28), 0x34d399, 0, 0.16, 0.45),
    ];
    return mergeParts(parts);
  }

  /**
   * AÉROPORT LOD0 : Piste sombre à marquages blancs haute visibilité, tour de contrôle
   * effilée, hangar/terminal cintré et 1 à 2 avions (civil/cargo ou bombardier stratégique).
   */
  private static createAirportLod0(bomberVariant: boolean): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];

    // Tablier aéroportuaire + piste d'asphalte sombre
    parts.push(
      paintPart(new THREE.BoxGeometry(2.35, 0.08, 1.48), 0x334155, 0, 0.04, 0),
      paintPart(new THREE.BoxGeometry(2.26, 0.04, 0.52), 0x0f172a, 0, 0.095, 0.36)
    );

    // Marquages blancs de piste (décalés en Y >= 0.03 pour zéro Z-fighting)
    for (let mi = -3; mi <= 3; mi++) {
      parts.push(
        paintPart(new THREE.BoxGeometry(0.18, 0.018, 0.045), 0xf8fafc, mi * 0.28, 0.128, 0.36)
      );
    }
    // Seuils de piste (barres peigne aux deux extrémités)
    for (let ti = -1; ti <= 1; ti++) {
      parts.push(
        paintPart(new THREE.BoxGeometry(0.12, 0.018, 0.05), 0xf8fafc, -1.02, 0.128, 0.36 + ti * 0.14),
        paintPart(new THREE.BoxGeometry(0.12, 0.018, 0.05), 0xf8fafc, 1.02, 0.128, 0.36 + ti * 0.14)
      );
    }

    // Tour de contrôle effilée avec vigie vitrée panoramique et antenne
    const towerAccent = bomberVariant ? 0xef4444 : 0xc084fc;
    parts.push(
      paintPart(new THREE.CylinderGeometry(0.085, 0.14, 0.72, 6), 0xcbd5e1, -0.78, 0.44, -0.34),
      // Vigie panoramique vitrée
      paintPart(new THREE.CylinderGeometry(0.17, 0.12, 0.16, 6), 0x0ea5e9, -0.78, 0.85, -0.34),
      // Casquette de toit + antenne balise
      paintPart(new THREE.CylinderGeometry(0.19, 0.18, 0.045, 6), 0xf8fafc, -0.78, 0.95, -0.34),
      paintPart(new THREE.CylinderGeometry(0.018, 0.025, 0.20, 5), towerAccent, -0.78, 1.06, -0.34)
    );

    // Terminal / Hangar cintré (voûte cylindrique demi-lune + façade vitrée)
    parts.push(
      paintPart(new THREE.BoxGeometry(0.92, 0.20, 0.44), 0x64748b, 0.28, 0.18, -0.40),
      paintPart(
        new THREE.CylinderGeometry(0.22, 0.22, 0.92, 10, 1, false, 0, Math.PI),
        bomberVariant ? 0x475569 : 0xe2e8f0,
        0.28,
        0.28,
        -0.40,
        0,
        0,
        Math.PI * 0.5
      ),
      // Bandeau lumineux terminal
      paintPart(new THREE.BoxGeometry(0.88, 0.06, 0.04), towerAccent, 0.28, 0.20, -0.17)
    );

    if (bomberVariant) {
      // Radôme de défense aérienne + 2 bombardiers stratégiques sur le tarmac
      parts.push(
        paintPart(new THREE.SphereGeometry(0.15, 8, 6), 0xf8fafc, 0.92, 0.21, -0.42)
      );
      pushStylizedAircraft(parts, -0.22, 0.09, -0.12, Math.PI * 0.2, 0.88, true);
      pushStylizedAircraft(parts, 0.58, 0.09, 0.34, Math.PI * 0.5, 0.82, true);
    } else {
      // 2 avions civils / cargo sur le tarmac & piste
      pushStylizedAircraft(parts, -0.20, 0.09, -0.10, Math.PI * 0.15, 0.86, false);
      pushStylizedAircraft(parts, 0.62, 0.09, 0.36, Math.PI * 0.5, 0.78, false);
    }

    return mergeParts(parts);
  }

  /**
   * AÉROPORT LOD1 : Piste contrastée + tour + hangar simplifiés.
   */
  private static createAirportLod1(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [
      paintPart(new THREE.BoxGeometry(2.26, 0.10, 1.38), 0x334155, 0, 0.05, 0),
      paintPart(new THREE.BoxGeometry(2.16, 0.04, 0.50), 0x0f172a, 0, 0.115, 0.34),
      paintPart(new THREE.BoxGeometry(1.75, 0.02, 0.06), 0xf8fafc, 0, 0.145, 0.34),
      paintPart(new THREE.CylinderGeometry(0.12, 0.16, 0.86, 6), 0xc084fc, -0.74, 0.52, -0.32),
      paintPart(new THREE.BoxGeometry(0.92, 0.34, 0.46), 0xe2e8f0, 0.28, 0.27, -0.36),
    ];
    return mergeParts(parts);
  }

  /**
   * Sous-maillage léger pour l'animation subtile de la flèche de grue portuaire (LOD0).
   */
  private static createCraneJibAnimLod0(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [
      paintPart(new THREE.BoxGeometry(0.065, 0.05, 0.62), 0xfde047, 0, 0.90, 0.22),
      paintPart(new THREE.BoxGeometry(0.14, 0.11, 0.16), 0x38bdf8, 0, 0.72, 0.42),
    ];
    return mergeParts(parts);
  }

  /**
   * Anneau tactique au sol (blocus rouge/ambre, espionnage cyan/violet, balise active).
   */
  private static createStatusBeaconGeo(): THREE.BufferGeometry {
    const ring = new THREE.RingGeometry(1.22, 1.44, 24);
    ring.rotateX(-Math.PI * 0.5);
    ring.translate(0, 0.03, 0);
    return ring;
  }

  /**
   * Avion cargo léger animé en orbite lors d'un pont aérien actif (`airliftCooldown > 0`).
   */
  private static createAirliftPlaneGeo(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];
    pushStylizedAircraft(parts, 0, 0, 0, 0, 1.0, false);
    return mergeParts(parts);
  }
}
