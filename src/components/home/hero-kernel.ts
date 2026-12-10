import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';

export interface HeroKernelHandle {
  setVisible(v: boolean): void;
  dispose(): void;
}

const N = 380;
const SIGNALS = 70;
const TRAIL = 14;
const CAM_Z = 30;
const FOV = 10;
const VIEW_H = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360); // world height visible at z = 0

export async function mountKernel(canvas: HTMLCanvasElement, host: HTMLElement): Promise<HeroKernelHandle> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 100);
  camera.position.set(0, 0, CAM_Z);
  const group = new Group();
  scene.add(group);

  // Fibonacci sphere
  const P = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const t = i * 2.39996;
    P[i * 3] = Math.cos(t) * r;
    P[i * 3 + 1] = y;
    P[i * 3 + 2] = Math.sin(t) * r;
  }
  const links: number[] = [];
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = P[i * 3] - P[j * 3];
      const dy = P[i * 3 + 1] - P[j * 3 + 1];
      const dz = P[i * 3 + 2] - P[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < 0.045) links.push(i, j);
    }
  }

  // Points: custom shader so size and alpha follow depth and glow
  const glow = new Float32Array(N);
  const ptGeo = new BufferGeometry();
  ptGeo.setAttribute('position', new BufferAttribute(P, 3));
  ptGeo.setAttribute('glow', new BufferAttribute(glow, 1));
  const ptMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uRadius: { value: 1 }, uPx: { value: 1 }, uDpr: { value: dpr } },
    vertexShader: `
      attribute float glow;
      uniform float uRadius; uniform float uPx; uniform float uDpr;
      varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float near = clamp(0.5 + (mv.z + ${CAM_Z.toFixed(1)}) / (2.0 * uRadius), 0.0, 1.0);
        vA = 0.25 + 0.6 * near + glow;
        gl_PointSize = (0.6 + 1.4 * near + 2.5 * glow) * 2.0 * uDpr;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        gl_FragColor = vec4(vec3(1.0), vA * (1.0 - d * d));
      }`,
  });
  group.add(new Points(ptGeo, ptMat));

  // Neighbour links, per-vertex brightness (additive, so colour = alpha)
  const lineIdx = new Uint16Array(links);
  const linePos = new Float32Array(links.length * 3);
  for (let m = 0; m < links.length; m++) {
    const i = links[m];
    linePos[m * 3] = P[i * 3];
    linePos[m * 3 + 1] = P[i * 3 + 1];
    linePos[m * 3 + 2] = P[i * 3 + 2];
  }
  const lineCol = new Float32Array(links.length * 3);
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute('position', new BufferAttribute(linePos, 3));
  const lineColAttr = new BufferAttribute(lineCol, 3);
  lineGeo.setAttribute('color', lineColAttr);
  const lineMat = new LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  group.add(new LineSegments(lineGeo, lineMat));

  // Signals: head position + trail, drawn as segments
  const sp = new Float32Array(SIGNALS * 3);
  const sv = new Float32Array(SIGNALS);
  const trails: Float32Array[] = [];
  const trailLen = new Uint8Array(SIGNALS);
  const spawn = (s: number) => {
    const u = Math.random() * 2 - 1;
    const th = Math.random() * 6.283;
    const rr = Math.sqrt(1 - u * u);
    const d = 2.4 + Math.random() * 2.2;
    sp[s * 3] = Math.cos(th) * rr * d;
    sp[s * 3 + 1] = u * d * 0.7;
    sp[s * 3 + 2] = Math.sin(th) * rr * d;
    sv[s] = 0.25 + Math.random() * 0.45;
    trailLen[s] = 0;
  };
  for (let s = 0; s < SIGNALS; s++) {
    spawn(s);
    const f = 0.5 + Math.random();
    sp[s * 3] *= f;
    sp[s * 3 + 1] *= f;
    sp[s * 3 + 2] *= f;
    trails.push(new Float32Array(TRAIL * 3));
  }
  const segCount = SIGNALS * (TRAIL - 1);
  const trPos = new Float32Array(segCount * 2 * 3);
  const trCol = new Float32Array(segCount * 2 * 3);
  const trGeo = new BufferGeometry();
  const trPosAttr = new BufferAttribute(trPos, 3);
  const trColAttr = new BufferAttribute(trCol, 3);
  trGeo.setAttribute('position', trPosAttr);
  trGeo.setAttribute('color', trColAttr);
  const trMat = new LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const trLines = new LineSegments(trGeo, trMat);
  trLines.frustumCulled = false;
  group.add(trLines);

  // Sizing
  let W = 1;
  let H = 1;
  let baseScale = 1;
  const fit = () => {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const wide = W > 900;
    const Rpx = Math.min(wide ? W * 0.3 : W * 0.45, H * 0.42);
    baseScale = (Rpx / H) * VIEW_H;
    const cx = wide ? W * 0.7 : W / 2;
    group.position.set(((cx - W / 2) / H) * VIEW_H, 0, 0);
    ptMat.uniforms.uPx.value = H / VIEW_H;
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(host);

  // Pointer tilt
  let mx = 0;
  let my = 0;
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = (e.clientY - r.top) / r.height - 0.5;
  };
  host.addEventListener('pointermove', onMove);

  const hdrCol = [0.749, 0.859, 0.996]; // #bfdbfe
  let ay = 0;
  let ax = 0.35;
  let last = 0;
  let raf = 0;
  let running = false;
  const Zr = new Float32Array(N);

  const frame = (ts: number) => {
    raf = requestAnimationFrame(frame);
    const t = ts / 1000;
    const dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    ay += dt * 0.16;
    ax += (0.35 + my * 0.4 - ax) * 0.05;
    const angY = ay + mx * 0.6;
    group.rotation.set(ax, angY, 0, 'XYZ');
    const sc = baseScale * (1 + 0.025 * Math.sin(t * 1.7));
    group.scale.setScalar(sc);
    ptMat.uniforms.uRadius.value = sc;

    // rotated depth per point (for link brightness); camera looks down -z, near = +z
    const ca = Math.cos(angY);
    const sa = Math.sin(angY);
    const ct = Math.cos(ax);
    const st = Math.sin(ax);
    // Euler XYZ: v' = Rx * Ry * v  -> apply Ry then Rx
    for (let i = 0; i < N; i++) {
      const x = P[i * 3];
      const y = P[i * 3 + 1];
      const z = P[i * 3 + 2];
      const z1 = -x * sa + z * ca;
      Zr[i] = y * st + z1 * ct; // +1 = towards the camera
      glow[i] *= 0.95;
    }
    for (let m = 0; m < links.length; m += 2) {
      const i = lineIdx[m];
      const j = lineIdx[m + 1];
      const near = (Zr[i] + Zr[j] + 2) / 4; // 0 far .. 1 near
      const a = 0.04 + 0.2 * near + 0.5 * Math.max(glow[i], glow[j]);
      const o = m * 3;
      lineCol[o] = lineCol[o + 1] = lineCol[o + 2] = a;
      lineCol[o + 3] = lineCol[o + 4] = lineCol[o + 5] = a;
    }
    lineColAttr.needsUpdate = true;
    (ptGeo.getAttribute('glow') as BufferAttribute).needsUpdate = true;

    // signals
    let seg = 0;
    for (let s = 0; s < SIGNALS; s++) {
      const k = 1 - sv[s] * dt * 0.9;
      sp[s * 3] *= k;
      sp[s * 3 + 1] *= k;
      sp[s * 3 + 2] *= k;
      const tr = trails[s];
      if (trailLen[s] === TRAIL) tr.copyWithin(0, 3);
      else trailLen[s]++;
      const e = (trailLen[s] - 1) * 3;
      tr[e] = sp[s * 3];
      tr[e + 1] = sp[s * 3 + 1];
      tr[e + 2] = sp[s * 3 + 2];
      const L = trailLen[s];
      for (let m = 1; m < L; m++) {
        const f = (m / L) * 0.55;
        const o = seg * 6;
        trPos[o] = tr[(m - 1) * 3];
        trPos[o + 1] = tr[(m - 1) * 3 + 1];
        trPos[o + 2] = tr[(m - 1) * 3 + 2];
        trPos[o + 3] = tr[m * 3];
        trPos[o + 4] = tr[m * 3 + 1];
        trPos[o + 5] = tr[m * 3 + 2];
        for (let v = 0; v < 2; v++) {
          trCol[o + v * 3] = hdrCol[0] * f;
          trCol[o + v * 3 + 1] = hdrCol[1] * f;
          trCol[o + v * 3 + 2] = hdrCol[2] * f;
        }
        seg++;
      }
      if (Math.hypot(sp[s * 3], sp[s * 3 + 1], sp[s * 3 + 2]) < 1.02) {
        let best = 0;
        let bd = 9;
        for (let i = 0; i < N; i += 3) {
          const d =
            (P[i * 3] - sp[s * 3]) ** 2 + (P[i * 3 + 1] - sp[s * 3 + 1]) ** 2 + (P[i * 3 + 2] - sp[s * 3 + 2]) ** 2;
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        glow[best] = 1;
        spawn(s);
      }
    }
    trGeo.setDrawRange(0, seg * 2);
    trPosAttr.needsUpdate = true;
    trColAttr.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const setVisible = (v: boolean) => {
    if (v && !running) {
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    } else if (!v && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  const dispose = () => {
    setVisible(false);
    ro.disconnect();
    host.removeEventListener('pointermove', onMove);
    ptGeo.dispose();
    lineGeo.dispose();
    trGeo.dispose();
    ptMat.dispose();
    lineMat.dispose();
    trMat.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return { setVisible, dispose };
}
