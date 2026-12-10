import type * as T from 'three';

export type KernelPreset = 'about' | 'custom-builds' | 'government' | 'security' | 'education';
export const KERNEL_PRESETS: KernelPreset[] = ['about', 'custom-builds', 'government', 'security', 'education'];

type ThreeNS = typeof T;

export interface KernelScene {
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  update(t: number, dt: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

// A preset describes a graph (nodes + edges) and how its nodes move over time.
interface Spec {
  n: number;
  edges: Array<[number, number]>;
  /** Fills `pos` (xyz per node) and `bright` (0..1 per node) for time t. */
  layout(t: number, pos: Float32Array, bright: Float32Array): void;
  /** Base camera distance and height. */
  cam: { z: number; y: number };
  /** Group rotation about the y axis at time t. */
  spin(t: number): number;
  /** Optional per-frame brightness boost (security sweep). */
  boost?: (t: number, pos: Float32Array, bright: Float32Array) => void;
}

const PALE = [0xbf / 255, 0xdb / 255, 0xfe / 255];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

function fib(i: number, n: number, half = false): [number, number, number] {
  const y = half ? (i + 0.5) / n : 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const th = i * 2.39996323;
  return [Math.cos(th) * r, y, Math.sin(th) * r];
}

/** Connect each node to its k nearest neighbours (deduplicated). */
function nearestEdges(pts: number[][], k: number): Array<[number, number]> {
  const seen = new Set<string>();
  const out: Array<[number, number]> = [];
  pts.forEach((p, i) => {
    const d = pts
      .map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2] as const)
      .filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1])
      .slice(0, k);
    d.forEach(([j]) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push([i, j]);
      }
    });
  });
  return out;
}

function about(mobile: boolean): Spec {
  const nC = mobile ? 40 : 100;
  const rA = 1.0;
  const rB = 0.8;
  const local: number[][] = [];
  const edges: Array<[number, number]> = [];
  const R = rng(7);
  for (let c = 0; c < 2; c++) {
    const rad = c === 0 ? rA : rB;
    const pts: number[][] = [];
    for (let i = 0; i < nC; i++) {
      const p = fib(i, nC);
      const j = 0.82 + R() * 0.3;
      pts.push([p[0] * rad * j, p[1] * rad * j, p[2] * rad * j]);
    }
    nearestEdges(pts, 2).forEach(([a, b]) => edges.push([a + c * nC, b + c * nC]));
    local.push(...pts);
  }
  const links = mobile ? 10 : 22;
  for (let k = 0; k < links; k++) edges.push([Math.floor(R() * nC), nC + Math.floor(R() * nC)]);
  return {
    n: nC * 2,
    edges,
    cam: { z: 7.2, y: 1.0 },
    spin: (t) => Math.sin(t * 0.05) * 0.3,
    layout(t, pos, bright) {
      const ang = t * 0.28;
      for (let c = 0; c < 2; c++) {
        const phase = ang + c * Math.PI;
        const cx = Math.cos(phase) * 2.5;
        const cz = Math.sin(phase) * 2.5;
        const cy = Math.sin(phase * 0.7) * 0.25 * (c ? -1 : 1);
        const sp = t * (c ? -0.35 : 0.3);
        const cs = Math.cos(sp);
        const sn = Math.sin(sp);
        for (let i = 0; i < nC; i++) {
          const idx = c * nC + i;
          const p = local[idx];
          pos[idx * 3] = cx + p[0] * cs - p[2] * sn;
          pos[idx * 3 + 1] = cy + p[1];
          pos[idx * 3 + 2] = cz + p[0] * sn + p[2] * cs;
          bright[idx] = 0.55;
        }
      }
    },
  };
}

function customBuilds(mobile: boolean): Spec {
  const [nx, ny, nz] = mobile ? [5, 4, 3] : [8, 5, 4];
  const sp = 0.5;
  const R = rng(11);
  const target: number[][] = [];
  const scatter: number[][] = [];
  const delay: number[] = [];
  const id = (x: number, y: number, z: number) => (x * ny + y) * nz + z;
  for (let x = 0; x < nx; x++)
    for (let y = 0; y < ny; y++)
      for (let z = 0; z < nz; z++) {
        target.push([(x - (nx - 1) / 2) * sp, (y - (ny - 1) / 2) * sp, (z - (nz - 1) / 2) * sp]);
        const u = R() * 2 - 1;
        const th = R() * 6.283;
        const rr = Math.sqrt(1 - u * u);
        const d = 1.8 + R() * 1.2;
        scatter.push([Math.cos(th) * rr * d, u * d * 0.7, Math.sin(th) * rr * d]);
        delay.push((x / nx) * 0.18 + R() * 0.12);
      }
  const edges: Array<[number, number]> = [];
  for (let x = 0; x < nx; x++)
    for (let y = 0; y < ny; y++)
      for (let z = 0; z < nz; z++) {
        if (x + 1 < nx) edges.push([id(x, y, z), id(x + 1, y, z)]);
        if (y + 1 < ny) edges.push([id(x, y, z), id(x, y + 1, z)]);
        if (z + 1 < nz) edges.push([id(x, y, z), id(x, y, z + 1)]);
      }
  const cycle = 16;
  return {
    n: target.length,
    edges,
    cam: { z: 6.2, y: 0.8 },
    spin: (t) => t * 0.1,
    layout(t, pos, bright) {
      const p = (t % cycle) / cycle;
      for (let i = 0; i < target.length; i++) {
        let s: number;
        if (p < 0.72) s = smooth((p - delay[i]) / 0.3);
        else s = 1 - smooth((p - 0.8 - delay[i] * 0.4) / 0.15);
        s = clamp01(s);
        for (let k = 0; k < 3; k++) pos[i * 3 + k] = scatter[i][k] + (target[i][k] - scatter[i][k]) * s;
        bright[i] = 0.3 + 0.6 * s;
      }
    },
  };
}

function government(mobile: boolean): Spec {
  const g = mobile ? 8 : 13;
  const sp = mobile ? 0.5 : 0.36;
  const R = rng(23);
  const base: number[][] = [];
  const id = (x: number, z: number) => x * g + z;
  for (let x = 0; x < g; x++)
    for (let z = 0; z < g; z++) {
      const tall = R() < 0.14 ? 0.15 + R() * 0.4 : 0;
      base.push([(x - (g - 1) / 2) * sp, tall, (z - (g - 1) / 2) * sp]);
    }
  const edges: Array<[number, number]> = [];
  for (let x = 0; x < g; x++)
    for (let z = 0; z < g; z++) {
      if (x + 1 < g && R() > 0.1) edges.push([id(x, z), id(x + 1, z)]);
      if (z + 1 < g && R() > 0.1) edges.push([id(x, z), id(x, z + 1)]);
    }
  return {
    n: base.length,
    edges,
    cam: { z: 5.6, y: 2.4 },
    spin: (t) => 0.5 + Math.sin(t * 0.12) * 0.35,
    layout(t, pos, bright) {
      for (let i = 0; i < base.length; i++) {
        pos[i * 3] = base[i][0];
        pos[i * 3 + 1] = base[i][1];
        pos[i * 3 + 2] = base[i][2];
        bright[i] = base[i][1] > 0 ? 0.85 : 0.5;
      }
    },
  };
}

function security(mobile: boolean): Spec {
  const n = mobile ? 90 : 230;
  const rad = 1.9;
  const pts: number[][] = [];
  for (let i = 0; i < n; i++) {
    const p = fib(i, n, true);
    pts.push([p[0] * rad, p[1] * rad, p[2] * rad]);
  }
  const edges = nearestEdges(pts, 3);
  const period = 9;
  const sweepY = (t: number) => ((t % period) / period) * rad;
  return {
    n,
    edges,
    cam: { z: 6.4, y: 1.6 },
    spin: (t) => t * 0.05,
    layout(t, pos, bright) {
      for (let i = 0; i < n; i++) {
        pos[i * 3] = pts[i][0];
        pos[i * 3 + 1] = pts[i][1] - 0.9;
        pos[i * 3 + 2] = pts[i][2];
        bright[i] = 0.5;
      }
    },
    boost(t, pos, bright) {
      const y = sweepY(t) - 0.9;
      for (let i = 0; i < n; i++) {
        const d = (pos[i * 3 + 1] - y) / 0.22;
        bright[i] = Math.min(1, bright[i] + 0.5 * Math.exp(-d * d));
      }
    },
  };
}

function education(mobile: boolean, T3: ThreeNS): Spec {
  const depthMax = mobile ? 5 : 6;
  const R = rng(31);
  const base: number[][] = [];
  const parent: number[] = [];
  const depth: number[] = [];
  const edges: Array<[number, number]> = [];
  const add = (p: number[], par: number, d: number) => {
    base.push(p);
    parent.push(par);
    depth.push(d);
    if (par >= 0) edges.push([par, base.length - 1]);
    return base.length - 1;
  };
  const grow = (idx: number, dir: T.Vector3, len: number, d: number) => {
    if (d >= depthMax) return;
    const kids = 2;
    for (let k = 0; k < kids; k++) {
      const nd = dir.clone();
      const axis = new T3.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
      nd.applyAxisAngle(axis, (0.45 + R() * 0.35) * (k ? 1 : -1));
      nd.y += 0.25;
      nd.normalize();
      const p = base[idx];
      const c = add([p[0] + nd.x * len, p[1] + nd.y * len, p[2] + nd.z * len], idx, d + 1);
      grow(c, nd, len * 0.76, d + 1);
    }
  };
  const root = add([0, -1.7, 0], -1, 0);
  grow(root, new T3.Vector3(0, 1, 0), 0.9, 0);
  const cycle = depthMax + 5;
  return {
    n: base.length,
    edges,
    cam: { z: 6.4, y: 0.4 },
    spin: (t) => t * 0.12,
    layout(t, pos, bright) {
      const gT = (t * 1.0) % cycle;
      const fade = clamp01(cycle - gT);
      for (let i = 0; i < base.length; i++) {
        const s = smooth(gT - depth[i]);
        const par = parent[i] >= 0 ? base[parent[i]] : base[i];
        for (let k = 0; k < 3; k++) pos[i * 3 + k] = par[k] + (base[i][k] - par[k]) * s;
        bright[i] = (s > 0.02 ? 0.35 + 0.55 * s : 0) * fade;
      }
    },
  };
}

function makeSpec(THREE: ThreeNS, preset: KernelPreset, mobile: boolean): Spec {
  switch (preset) {
    case 'about':
      return about(mobile);
    case 'custom-builds':
      return customBuilds(mobile);
    case 'government':
      return government(mobile);
    case 'security':
      return security(mobile);
    case 'education':
      return education(mobile, THREE);
  }
}

function dotTexture(THREE: ThreeNS) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createKernelScene(THREE: ThreeNS, preset: KernelPreset, mobile: boolean): KernelScene {
  const spec = makeSpec(THREE, preset, mobile);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  const group = new THREE.Group();
  scene.add(group);

  const N = spec.n;
  const pos = new Float32Array(N * 3);
  const bright = new Float32Array(N);
  const tex = dotTexture(THREE);

  // nodes
  const nodeGeo = new THREE.BufferGeometry();
  const nodePos = new Float32Array(N * 3);
  const nodeCol = new Float32Array(N * 3);
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
  nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeCol, 3));
  const nodeMat = new THREE.PointsMaterial({
    size: mobile ? 0.085 : 0.06,
    map: tex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const nodes = new THREE.Points(nodeGeo, nodeMat);
  nodes.frustumCulled = false;
  group.add(nodes);

  // edges
  const E = spec.edges.length;
  const lineGeo = new THREE.BufferGeometry();
  const linePos = new Float32Array(E * 6);
  const lineCol = new Float32Array(E * 6);
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3));
  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  group.add(lines);

  // signals: pale-blue dots with a short trail, walking along edges
  const adj: number[][] = Array.from({ length: N }, () => []);
  spec.edges.forEach(([a, b], ei) => {
    adj[a].push(ei);
    adj[b].push(ei);
  });
  const TRAIL = 5;
  const S = Math.min(E, mobile ? 14 : 36);
  const R = rng(99);
  const sig = Array.from({ length: S }, () => ({
    e: Math.floor(R() * E),
    dir: R() < 0.5 ? 1 : -1,
    p: R(),
    v: 0.35 + R() * 0.45,
  }));
  const sigGeo = new THREE.BufferGeometry();
  const sigPos = new Float32Array(S * TRAIL * 3);
  const sigCol = new Float32Array(S * TRAIL * 3);
  sigGeo.setAttribute('position', new THREE.BufferAttribute(sigPos, 3));
  sigGeo.setAttribute('color', new THREE.BufferAttribute(sigCol, 3));
  const sigMat = new THREE.PointsMaterial({
    size: mobile ? 0.16 : 0.12,
    map: tex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sigPts = new THREE.Points(sigGeo, sigMat);
  sigPts.frustumCulled = false;
  group.add(sigPts);

  let ring: T.LineLoop | undefined;
  let ringGeo: T.BufferGeometry | undefined;
  let ringMat: T.LineBasicMaterial | undefined;
  const RING_SEGS = 96;
  if (preset === 'security') {
    ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RING_SEGS * 3), 3));
    ringMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(PALE[0], PALE[1], PALE[2]),
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    ring = new THREE.LineLoop(ringGeo, ringMat);
    ring.frustumCulled = false;
    group.add(ring);
  }

  function update(t: number, dt: number) {
    spec.layout(t, pos, bright);
    spec.boost?.(t, pos, bright);
    group.rotation.y = spec.spin(t);

    for (let i = 0; i < N; i++) {
      nodePos[i * 3] = pos[i * 3];
      nodePos[i * 3 + 1] = pos[i * 3 + 1];
      nodePos[i * 3 + 2] = pos[i * 3 + 2];
      const b = bright[i];
      nodeCol[i * 3] = b;
      nodeCol[i * 3 + 1] = b;
      nodeCol[i * 3 + 2] = b;
    }
    for (let e = 0; e < E; e++) {
      const [a, b] = spec.edges[e];
      const k = Math.min(bright[a], bright[b]) * 0.26;
      for (let q = 0; q < 3; q++) {
        linePos[e * 6 + q] = pos[a * 3 + q];
        linePos[e * 6 + 3 + q] = pos[b * 3 + q];
        lineCol[e * 6 + q] = k;
        lineCol[e * 6 + 3 + q] = k;
      }
    }
    for (let s = 0; s < S; s++) {
      const g = sig[s];
      const [a0, b0] = spec.edges[g.e];
      const dx = pos[a0 * 3] - pos[b0 * 3];
      const dy = pos[a0 * 3 + 1] - pos[b0 * 3 + 1];
      const dz = pos[a0 * 3 + 2] - pos[b0 * 3 + 2];
      const len = Math.max(0.05, Math.hypot(dx, dy, dz));
      g.p += (g.v * dt) / len;
      if (g.p >= 1) {
        const endNode = g.dir > 0 ? b0 : a0;
        const opts = adj[endNode];
        const ne = opts[Math.floor(R() * opts.length)];
        g.e = ne;
        g.dir = spec.edges[ne][0] === endNode ? 1 : -1;
        g.p = 0;
      }
      const [a, b] = spec.edges[g.e];
      const from = g.dir > 0 ? a : b;
      const to = g.dir > 0 ? b : a;
      const vis = Math.min(1, (bright[from] + bright[to]) * 1.1);
      for (let k = 0; k < TRAIL; k++) {
        const pp = clamp01(g.p - k * 0.07);
        const o = (s * TRAIL + k) * 3;
        for (let q = 0; q < 3; q++) sigPos[o + q] = pos[from * 3 + q] + (pos[to * 3 + q] - pos[from * 3 + q]) * pp;
        const f = Math.min(1, ((TRAIL - k) / TRAIL) ** 1.2 * vis * 1.4);
        sigCol[o] = PALE[0] * f;
        sigCol[o + 1] = PALE[1] * f;
        sigCol[o + 2] = PALE[2] * f;
      }
    }
    if (ring && ringGeo) {
      const rad = 1.9;
      const y = ((t % 9) / 9) * rad;
      const rr = Math.sqrt(Math.max(0, rad * rad - y * y));
      const arr = (ringGeo.getAttribute('position') as T.BufferAttribute).array as Float32Array;
      for (let i = 0; i < RING_SEGS; i++) {
        const th = (i / RING_SEGS) * Math.PI * 2;
        arr[i * 3] = Math.cos(th) * rr;
        arr[i * 3 + 1] = y - 0.9;
        arr[i * 3 + 2] = Math.sin(th) * rr;
      }
      ringGeo.getAttribute('position').needsUpdate = true;
      if (ringMat) ringMat.opacity = 0.75 * (1 - (y / rad) ** 3);
    }
    nodeGeo.getAttribute('position').needsUpdate = true;
    nodeGeo.getAttribute('color').needsUpdate = true;
    lineGeo.getAttribute('position').needsUpdate = true;
    lineGeo.getAttribute('color').needsUpdate = true;
    sigGeo.getAttribute('position').needsUpdate = true;
    sigGeo.getAttribute('color').needsUpdate = true;
  }

  function resize(width: number, height: number) {
    const aspect = width / Math.max(1, height);
    camera.aspect = aspect;
    const fit = Math.max(1, 1.15 / aspect);
    camera.position.set(0, spec.cam.y * fit, spec.cam.z * fit);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  function dispose() {
    [nodeGeo, lineGeo, sigGeo, ringGeo].forEach((g) => g?.dispose());
    [nodeMat, lineMat, sigMat, ringMat].forEach((m) => m?.dispose());
    tex.dispose();
    scene.clear();
  }

  return { scene, camera, update, resize, dispose };
}
