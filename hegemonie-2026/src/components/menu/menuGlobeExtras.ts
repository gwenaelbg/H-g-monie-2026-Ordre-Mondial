import * as THREE from 'three';

export interface Disposable {
  dispose: () => void;
}

export interface OrbitalSceneExtras {
  update: (elapsedSec: number, dtSec: number, sunWorldDir: THREE.Vector3) => void;
}

// Major global geopolitical & strategic arcs [lon1, lat1, lon2, lat2, peakHeight]
const GEO_3D_ARCS: ReadonlyArray<[number, number, number, number, number]> = [
  [2.35, 48.86, -74.01, 40.71, 0.24],    // Paris <-> New York
  [2.35, 48.86, 139.69, 35.69, 0.28],    // Paris <-> Tokyo
  [-0.12, 51.51, 103.82, 1.35, 0.26],    // London <-> Singapore
  [-74.01, 40.71, -46.63, -23.55, 0.22], // New York <-> Sao Paulo
  [31.24, 30.04, 72.88, 19.08, 0.16],    // Cairo / Suez <-> Mumbai
  [103.82, 1.35, 151.21, -33.87, 0.20],  // Singapore <-> Sydney
  [116.4, 39.9, -122.42, 37.77, 0.29],   // Beijing <-> San Francisco
  [13.4, 52.52, 28.05, -26.2, 0.23],     // Berlin <-> Johannesburg
  [55.27, 25.2, 121.47, 31.23, 0.21],    // Dubai <-> Shanghai
  [-99.13, 19.43, -3.7, 40.42, 0.25],    // Mexico City <-> Madrid
];

const HUB_MARKERS: ReadonlyArray<[number, number]> = [
  [2.35, 48.86],    // Paris
  [-0.12, 51.51],   // London
  [-77.04, 38.91],  // Washington
  [-74.01, 40.71],  // New York
  [116.4, 39.9],    // Beijing
  [139.69, 35.69],  // Tokyo
  [77.21, 28.61],   // New Delhi
  [31.24, 30.04],   // Cairo
  [55.27, 25.2],    // Dubai
  [103.82, 1.35],   // Singapore
  [151.21, -33.87], // Sydney
  [-46.63, -23.55], // Sao Paulo
  [28.05, -26.2],   // Johannesburg
  [37.62, 55.75],   // Moscow
];

const AURORA_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    float angle = vUv.x * 6.2831853;
    float wave1 = sin(angle * 7.0 + uTime * 0.85) * 0.5 + 0.5;
    float wave2 = sin(angle * 13.0 - uTime * 1.15 + 1.4) * 0.5 + 0.5;
    float curtain = pow(wave1 * 0.62 + wave2 * 0.38, 1.6);

    float vFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
    float ndotl = dot(normalize(vWorldNormal), normalize(uSunDir));
    float nightBoost = smoothstep(0.32, -0.25, ndotl);

    vec3 emerald = vec3(0.14, 0.94, 0.64);
    vec3 cyan = vec3(0.20, 0.78, 1.0);
    vec3 violet = vec3(0.56, 0.36, 0.96);
    vec3 col = mix(emerald, cyan, wave2 * 0.55);
    col = mix(col, violet, smoothstep(0.55, 0.98, vUv.y) * 0.72);

    float alpha = curtain * vFade * (0.14 + nightBoost * 0.52);
    gl_FragColor = vec4(col, alpha);
  }
`;

function lonLatToSphereVec(lonDeg: number, latDeg: number, radius: number): THREE.Vector3 {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon) * radius,
    Math.sin(lat) * radius,
    -Math.cos(lat) * Math.sin(lon) * radius
  );
}

function createMoonAlbedoTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 128;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;

  ctx.fillStyle = '#9aa3b2';
  ctx.fillRect(0, 0, W, H);

  let seed = 7719;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 16; i++) {
    const cx = rand() * W;
    const cy = H * 0.18 + rand() * H * 0.64;
    const rx = 12 + rand() * 29;
    const ry = rx * (0.65 + rand() * 0.45);
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, `rgba(74, 82, 96, ${0.32 + rand() * 0.26})`);
    g.addColorStop(1, 'rgba(154, 163, 178, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < 72; i++) {
    const cx = rand() * W;
    const cy = 6 + rand() * (H - 12);
    const r = 1 + Math.pow(rand(), 2.2) * 9;
    ctx.fillStyle = `rgba(68, 74, 86, ${0.24 + rand() * 0.22})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(218, 224, 234, ${0.2 + rand() * 0.25})`;
    ctx.lineWidth = Math.max(0.5, r * 0.14);
    ctx.beginPath();
    ctx.arc(cx - r * 0.08, cy - r * 0.08, r * 1.05, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function buildOrbitalStationGroup(disposables: Disposable[]): {
  group: THREE.Group;
  strobeMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.42,
    roughness: 0.36,
  });
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.78,
    roughness: 0.28,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x0b2452,
    emissiveIntensity: 0.45,
    metalness: 0.82,
    roughness: 0.22,
  });
  const goldFoilMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.88,
    roughness: 0.24,
  });
  const strobeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const coreGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.085, 10);
  coreGeo.rotateZ(Math.PI * 0.5);
  group.add(new THREE.Mesh(coreGeo, hullMat));

  const nodeGeo = new THREE.CylinderGeometry(0.010, 0.012, 0.036, 10);
  nodeGeo.rotateX(Math.PI * 0.5);
  const nodeMesh = new THREE.Mesh(nodeGeo, goldFoilMat);
  nodeMesh.position.set(0.014, 0, 0.018);
  group.add(nodeMesh);

  const cupolaGeo = new THREE.SphereGeometry(0.0085, 8, 6);
  const cupolaMesh = new THREE.Mesh(cupolaGeo, hullMat);
  cupolaMesh.position.set(-0.012, -0.012, 0);
  group.add(cupolaMesh);

  const trussGeo = new THREE.BoxGeometry(0.21, 0.007, 0.007);
  group.add(new THREE.Mesh(trussGeo, trussMat));

  const panelGeo = new THREE.BoxGeometry(0.024, 0.0022, 0.115);
  const panelOffsetsX = [-0.092, -0.058, 0.058, 0.092];
  for (const px of panelOffsetsX) {
    const panel = new THREE.Mesh(panelGeo, solarMat);
    panel.position.set(px, 0, 0);
    panel.rotation.x = 0.22;
    group.add(panel);
  }

  const radGeo = new THREE.BoxGeometry(0.016, 0.0018, 0.046);
  const radL = new THREE.Mesh(radGeo, hullMat);
  radL.position.set(-0.028, 0.006, -0.028);
  const radR = new THREE.Mesh(radGeo, hullMat);
  radR.position.set(0.028, 0.006, -0.028);
  group.add(radL, radR);

  const dishGeo = new THREE.ConeGeometry(0.011, 0.008, 10, 1, true);
  const dish = new THREE.Mesh(dishGeo, hullMat);
  dish.position.set(0, 0.016, 0);
  dish.rotation.x = Math.PI;
  group.add(dish);

  const strobeGeo = new THREE.SphereGeometry(0.0055, 6, 6);
  const strobe = new THREE.Mesh(strobeGeo, strobeMat);
  strobe.position.set(0, 0.022, 0.004);
  group.add(strobe);

  disposables.push(
    hullMat,
    trussMat,
    solarMat,
    goldFoilMat,
    strobeMat,
    coreGeo,
    nodeGeo,
    cupolaGeo,
    trussGeo,
    panelGeo,
    radGeo,
    dishGeo,
    strobeGeo
  );

  return { group, strobeMat };
}

export function createMenuGlobeExtras(params: {
  scene: THREE.Scene;
  earthPivot: THREE.Group;
  earthMesh: THREE.Mesh;
  earthRadius: number;
  sunDirUniform: { value: THREE.Vector3 };
  disposables: Disposable[];
}): OrbitalSceneExtras {
  const { scene, earthPivot, earthMesh, earthRadius, sunDirUniform, disposables } = params;

  // 1. Procedural cratered 3D Moon in distant background orbit
  const moonTex = createMoonAlbedoTexture();
  const moonGeo = new THREE.SphereGeometry(0.24, 28, 22);
  const moonMat = new THREE.MeshStandardMaterial({
    map: moonTex,
    roughness: 0.92,
    metalness: 0.04,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  const moonOrbitGroup = new THREE.Group();
  moonOrbitGroup.rotation.z = 0.14;
  moonOrbitGroup.rotation.x = -0.18;
  moonOrbitGroup.add(moonMesh);
  earthPivot.add(moonOrbitGroup);
  disposables.push(moonTex, moonGeo, moonMat);

  // 2. Animated polar auroras (Borealis + Australis)
  const auroraTimeUniform = { value: 0 };
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: auroraTimeUniform,
      uSunDir: sunDirUniform,
    },
    vertexShader: AURORA_VERTEX_SHADER,
    fragmentShader: AURORA_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const makeAuroraBand = (latCenterDeg: number) => {
    const rBand = earthRadius + 0.056;
    const latRad = (latCenterDeg * Math.PI) / 180;
    const ringRadius = Math.cos(latRad) * rBand;
    const yPos = Math.sin(latRad) * rBand;
    const geo = new THREE.CylinderGeometry(ringRadius * 0.94, ringRadius * 1.04, 0.13, 64, 1, true);
    const mesh = new THREE.Mesh(geo, auroraMat);
    mesh.position.y = yPos;
    disposables.push(geo);
    return mesh;
  };
  const auroraNorth = makeAuroraBand(68.5);
  const auroraSouth = makeAuroraBand(-69.5);
  auroraSouth.rotation.x = Math.PI;
  earthMesh.add(auroraNorth, auroraSouth);
  disposables.push(auroraMat);

  // 3. Composite Orbital Space Station + LEO track
  const stationOrbitGroup = new THREE.Group();
  stationOrbitGroup.rotation.x = Math.PI * 0.33;
  stationOrbitGroup.rotation.y = -0.22;
  const stationRadius = earthRadius + 0.165;

  const stTrackGeo = new THREE.RingGeometry(stationRadius - 0.0022, stationRadius + 0.0022, 112);
  const stTrackMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  stationOrbitGroup.add(new THREE.Mesh(stTrackGeo, stTrackMat));
  disposables.push(stTrackGeo, stTrackMat);

  const { group: stationGroup, strobeMat: stationStrobeMat } = buildOrbitalStationGroup(disposables);
  stationOrbitGroup.add(stationGroup);
  earthPivot.add(stationOrbitGroup);

  // 4. Composite satellites sharing geometries & track material
  const sharedSatBusGeo = new THREE.BoxGeometry(0.022, 0.018, 0.022);
  const sharedSatWingGeo = new THREE.BoxGeometry(0.072, 0.0022, 0.018);
  const sharedSatTipGeo = new THREE.SphereGeometry(0.006, 6, 6);
  const sharedSatTipMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const sharedTrackMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(
    sharedSatBusGeo,
    sharedSatWingGeo,
    sharedSatTipGeo,
    sharedSatTipMat,
    sharedTrackMat
  );

  const extraSats: Array<{
    sat: THREE.Group;
    radius: number;
    speed: number;
    phase: number;
  }> = [];
  const satOrbitSpecs = [
    { radius: earthRadius + 0.25, rotX: Math.PI * 0.64, rotY: 0.58, speed: 0.19, phase: 1.9, bus: 0xf59e0b, wing: 0x2563eb },
    { radius: earthRadius + 0.37, rotX: Math.PI * 0.26, rotY: -0.72, speed: -0.14, phase: 4.1, bus: 0xcbd5e1, wing: 0x0284c7 },
  ];
  for (const spec of satOrbitSpecs) {
    const trGrp = new THREE.Group();
    trGrp.rotation.x = spec.rotX;
    trGrp.rotation.y = spec.rotY;

    const rGeo = new THREE.RingGeometry(spec.radius - 0.0018, spec.radius + 0.0018, 96);
    trGrp.add(new THREE.Mesh(rGeo, sharedTrackMat));
    disposables.push(rGeo);

    const busMat = new THREE.MeshStandardMaterial({
      color: spec.bus,
      metalness: 0.85,
      roughness: 0.24,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: spec.wing,
      emissive: 0x0e2a5c,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.22,
    });
    disposables.push(busMat, wingMat);

    const sat = new THREE.Group();
    sat.add(new THREE.Mesh(sharedSatBusGeo, busMat));
    sat.add(new THREE.Mesh(sharedSatWingGeo, wingMat));
    const tip = new THREE.Mesh(sharedSatTipGeo, sharedSatTipMat);
    tip.position.set(0, -0.014, 0);
    sat.add(tip);

    trGrp.add(sat);
    earthPivot.add(trGrp);
    extraSats.push({ sat, radius: spec.radius, speed: spec.speed, phase: spec.phase });
  }

  // 5. Geostationary orbital relay constellation (1 InstancedMesh draw call for 24 nodes)
  const geoBeltRadius = earthRadius + 0.52;
  const geoBeltGroup = new THREE.Group();
  geoBeltGroup.rotation.x = Math.PI * 0.48;
  geoBeltGroup.rotation.z = 0.12;
  const geoNodeCount = 24;
  const geoNodeGeo = new THREE.OctahedronGeometry(0.009, 0);
  const geoNodeMat = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.58,
  });
  const geoBeltInstanced = new THREE.InstancedMesh(geoNodeGeo, geoNodeMat, geoNodeCount);
  geoBeltInstanced.frustumCulled = false;
  const _nodeDummy = new THREE.Object3D();
  for (let i = 0; i < geoNodeCount; i++) {
    const ang = (i / geoNodeCount) * Math.PI * 2;
    _nodeDummy.position.set(Math.cos(ang) * geoBeltRadius, Math.sin(ang) * geoBeltRadius, 0);
    _nodeDummy.rotation.set(0, 0, ang);
    _nodeDummy.scale.setScalar(0.85 + (i % 3) * 0.18);
    _nodeDummy.updateMatrix();
    geoBeltInstanced.setMatrixAt(i, _nodeDummy.matrix);
  }
  geoBeltInstanced.instanceMatrix.needsUpdate = true;
  geoBeltGroup.add(geoBeltInstanced);
  earthPivot.add(geoBeltGroup);
  disposables.push(geoNodeGeo, geoNodeMat);

  // 6. All 10 Elevated 3D Geodesic Strategic Arcs batched into ONE single LineSegments draw call
  //    AND pre-sampled into flat Float32Arrays for O(1) per-frame pulse interpolation!
  const ARC_SEGS = 28;
  const arcSamples: Float32Array[] = [];
  const mergedArcPositions = new Float32Array(GEO_3D_ARCS.length * ARC_SEGS * 2 * 3);
  let writePtr = 0;
  const _tmpV = new THREE.Vector3();

  for (const [lon1, lat1, lon2, lat2, peakHeight] of GEO_3D_ARCS) {
    const pStart = lonLatToSphereVec(lon1, lat1, earthRadius + 0.009);
    const pEnd = lonLatToSphereVec(lon2, lat2, earthRadius + 0.009);
    const sampleArr = new Float32Array((ARC_SEGS + 1) * 3);
    for (let s = 0; s <= ARC_SEGS; s++) {
      const t = s / ARC_SEGS;
      _tmpV.lerpVectors(pStart, pEnd, t).normalize();
      const lift = Math.sin(t * Math.PI) * peakHeight;
      _tmpV.multiplyScalar(earthRadius + 0.012 + lift);
      sampleArr[s * 3] = _tmpV.x;
      sampleArr[s * 3 + 1] = _tmpV.y;
      sampleArr[s * 3 + 2] = _tmpV.z;
    }
    arcSamples.push(sampleArr);

    for (let s = 0; s < ARC_SEGS; s++) {
      const i0 = s * 3;
      const i1 = (s + 1) * 3;
      mergedArcPositions[writePtr++] = sampleArr[i0];
      mergedArcPositions[writePtr++] = sampleArr[i0 + 1];
      mergedArcPositions[writePtr++] = sampleArr[i0 + 2];
      mergedArcPositions[writePtr++] = sampleArr[i1];
      mergedArcPositions[writePtr++] = sampleArr[i1 + 1];
      mergedArcPositions[writePtr++] = sampleArr[i1 + 2];
    }
  }

  const mergedArcGeo = new THREE.BufferGeometry();
  mergedArcGeo.setAttribute('position', new THREE.BufferAttribute(mergedArcPositions, 3));
  const arcLineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  earthMesh.add(new THREE.LineSegments(mergedArcGeo, arcLineMat));
  disposables.push(mergedArcGeo, arcLineMat);

  // Travelling luminous signal packets (1 InstancedMesh draw call for 20 pulses)
  const pulseCount = arcSamples.length * 2;
  const pulseGeo = new THREE.SphereGeometry(0.012, 6, 6);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pulseInstanced = new THREE.InstancedMesh(pulseGeo, pulseMat, pulseCount);
  pulseInstanced.frustumCulled = false;
  earthMesh.add(pulseInstanced);
  disposables.push(pulseGeo, pulseMat);

  // 7. World capital geopolitical hub pinpoints (1 InstancedMesh draw call)
  const hubGeo = new THREE.SphereGeometry(0.011, 6, 6);
  const hubMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hubInstanced = new THREE.InstancedMesh(hubGeo, hubMat, HUB_MARKERS.length);
  hubInstanced.frustumCulled = false;
  for (let i = 0; i < HUB_MARKERS.length; i++) {
    const [lon, lat] = HUB_MARKERS[i];
    const p = lonLatToSphereVec(lon, lat, earthRadius + 0.012);
    _nodeDummy.position.copy(p);
    _nodeDummy.rotation.set(0, 0, 0);
    _nodeDummy.scale.setScalar(1);
    _nodeDummy.updateMatrix();
    hubInstanced.setMatrixAt(i, _nodeDummy.matrix);
  }
  hubInstanced.instanceMatrix.needsUpdate = true;
  earthMesh.add(hubInstanced);
  disposables.push(hubGeo, hubMat);

  // 8. Cosmic shooting stars batched into ONE single LineSegments draw call with per-vertex fade
  const meteorConfigs = [
    { start: new THREE.Vector3(-8.5, 4.8, -11.5), dir: new THREE.Vector3(0.86, -0.42, 0.05).normalize(), speed: 9.5, length: 1.5, cycleSec: 9.5, offsetSec: 1.5 },
    { start: new THREE.Vector3(6.2, 5.2, -13.0), dir: new THREE.Vector3(-0.78, -0.54, 0.08).normalize(), speed: 11.0, length: 1.8, cycleSec: 13.0, offsetSec: 6.2 },
    { start: new THREE.Vector3(-5.0, -2.5, -14.0), dir: new THREE.Vector3(0.92, 0.34, -0.04).normalize(), speed: 10.2, length: 1.3, cycleSec: 15.5, offsetSec: 10.8 },
  ];
  const meteorPosArr = new Float32Array(meteorConfigs.length * 6);
  const meteorColArr = new Float32Array(meteorConfigs.length * 6);
  const meteorGeo = new THREE.BufferGeometry();
  const meteorPosAttr = new THREE.BufferAttribute(meteorPosArr, 3);
  const meteorColAttr = new THREE.BufferAttribute(meteorColArr, 3);
  meteorGeo.setAttribute('position', meteorPosAttr);
  meteorGeo.setAttribute('color', meteorColAttr);
  const meteorMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const meteorLines = new THREE.LineSegments(meteorGeo, meteorMat);
  meteorLines.frustumCulled = false;
  scene.add(meteorLines);
  disposables.push(meteorGeo, meteorMat);

  // Reusable scratch objects (zero GC allocations per frame)
  const _dummy = new THREE.Object3D();
  const _pt = new THREE.Vector3();
  const _nextPt = new THREE.Vector3();
  const _origin = new THREE.Vector3(0, 0, 0);
  let lastStrobeOn = true;

  return {
    update(elapsedSec: number, _dtSec: number, _sunWorldDir: THREE.Vector3) {
      auroraTimeUniform.value = elapsedSec;

      // Advance Moon slowly in distant orbital arc
      const moonAngle = 2.38 + elapsedSec * 0.018;
      moonMesh.position.set(
        Math.cos(moonAngle) * 3.85,
        Math.sin(moonAngle) * 1.15 + 1.05,
        Math.sin(moonAngle) * 2.25 - 1.9
      );
      moonMesh.rotation.y = elapsedSec * 0.04;

      // Advance Orbital Space Station along LEO track
      const stAng = 0.55 + elapsedSec * 0.27;
      stationGroup.position.set(Math.cos(stAng) * stationRadius, Math.sin(stAng) * stationRadius, 0);
      stationGroup.lookAt(_origin);
      stationGroup.rotateY(Math.PI * 0.5);
      const strobeOn = Math.sin(elapsedSec * 6.5) > 0.55;
      if (strobeOn !== lastStrobeOn) {
        lastStrobeOn = strobeOn;
        stationStrobeMat.color.setHex(strobeOn ? 0x7dd3fc : 0x0c4a6e);
      }

      // Advance composite reconnaissance satellites
      for (let i = 0; i < extraSats.length; i++) {
        const s = extraSats[i];
        const ang = s.phase + elapsedSec * s.speed;
        s.sat.position.set(Math.cos(ang) * s.radius, Math.sin(ang) * s.radius, 0);
        s.sat.rotation.z = ang + Math.PI * 0.5;
      }

      // Slowly rotate geostationary relay belt
      geoBeltGroup.rotation.y = elapsedSec * 0.03;

      // O(1) table-interpolated luminous packets along the 10 strategic arcs
      let idx = 0;
      for (let a = 0; a < arcSamples.length; a++) {
        const arr = arcSamples[a];
        const baseSpeed = 0.14 + (a % 4) * 0.028;
        for (let k = 0; k < 2; k++) {
          const t = (elapsedSec * baseSpeed + a * 0.19 + k * 0.5) % 1;
          const fIdx = t * ARC_SEGS;
          const i0 = Math.min(ARC_SEGS - 1, Math.floor(fIdx));
          const frac = fIdx - i0;
          const o0 = i0 * 3;
          const o1 = (i0 + 1) * 3;
          _dummy.position.set(
            arr[o0] + (arr[o1] - arr[o0]) * frac,
            arr[o0 + 1] + (arr[o1 + 1] - arr[o0 + 1]) * frac,
            arr[o0 + 2] + (arr[o1 + 2] - arr[o0 + 2]) * frac
          );
          const scalePulse = Math.sin(t * Math.PI) * 1.15;
          _dummy.scale.setScalar(scalePulse > 0.01 ? scalePulse : 0.01);
          _dummy.updateMatrix();
          pulseInstanced.setMatrixAt(idx, _dummy.matrix);
          idx++;
        }
      }
      pulseInstanced.instanceMatrix.needsUpdate = true;

      // Update batched shooting stars (single buffer upload only when any meteor is active)
      let anyMeteorActive = false;
      for (let i = 0; i < meteorConfigs.length; i++) {
        const mc = meteorConfigs[i];
        const localT = (elapsedSec + mc.offsetSec) % mc.cycleSec;
        const activeDur = 1.15;
        const base = i * 6;
        if (localT <= activeDur) {
          anyMeteorActive = true;
          const prog = localT / activeDur;
          const dist = prog * mc.speed;
          const brightness = Math.sin(prog * Math.PI);
          _pt.copy(mc.start).addScaledVector(mc.dir, dist);
          _nextPt.copy(_pt).addScaledVector(mc.dir, -mc.length * (0.4 + prog * 0.6));
          meteorPosArr[base] = _pt.x;
          meteorPosArr[base + 1] = _pt.y;
          meteorPosArr[base + 2] = _pt.z;
          meteorPosArr[base + 3] = _nextPt.x;
          meteorPosArr[base + 4] = _nextPt.y;
          meteorPosArr[base + 5] = _nextPt.z;
          // Bright leading head, fading tail
          meteorColArr[base] = 0.88 * brightness;
          meteorColArr[base + 1] = 0.96 * brightness;
          meteorColArr[base + 2] = 1.0 * brightness;
          meteorColArr[base + 3] = 0;
          meteorColArr[base + 4] = 0;
          meteorColArr[base + 5] = 0;
        } else if (meteorColArr[base + 2] !== 0) {
          anyMeteorActive = true;
          meteorColArr[base] = 0;
          meteorColArr[base + 1] = 0;
          meteorColArr[base + 2] = 0;
        }
      }
      if (anyMeteorActive) {
        meteorPosAttr.needsUpdate = true;
        meteorColAttr.needsUpdate = true;
      }
    },
  };
}
