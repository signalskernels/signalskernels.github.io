import type { KernelPreset } from './kernel-scenes';

interface Handle {
  dispose(): void;
}
const handles = new Map<Element, Handle>();

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function start(el: HTMLElement) {
  const preset = el.dataset.kernelScene as KernelPreset;
  if (!hasWebGL()) {
    el.dataset.state = 'fallback';
    return;
  }
  let disposed = false;
  let loading = false;
  let visible = false;
  let raf = 0;
  let idle = 0;
  let cleanup: (() => void) | undefined;

  const loop = (run: FrameRequestCallback) => {
    cancelAnimationFrame(raf);
    if (!disposed && visible && !document.hidden) raf = requestAnimationFrame(run);
  };

  async function load() {
    if (loading || disposed) return;
    loading = true;
    const [THREE, mod] = await Promise.all([import('three'), import('./kernel-scenes')]);
    if (disposed) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: InstanceType<typeof THREE.WebGLRenderer>;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !mobile, powerPreference: 'low-power' });
    } catch {
      el.dataset.state = 'fallback';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    el.insertBefore(renderer.domElement, el.firstChild);
    const ks = mod.createKernelScene(THREE, preset, mobile);
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h, false);
      ks.resize(w, h);
    };
    fit();
    const ro = new ResizeObserver(() => {
      fit();
      if (reduce) renderer.render(ks.scene, ks.camera);
    });
    ro.observe(el);
    el.dataset.state = 'running';

    let last = 0;
    const frame = (ts: number) => {
      const t = ts / 1000;
      const dt = Math.min(0.05, last ? t - last : 0.016);
      last = t;
      ks.update(t, dt);
      renderer.render(ks.scene, ks.camera);
      loop(frame);
    };
    if (reduce) {
      ks.update(7, 0.016);
      renderer.render(ks.scene, ks.camera);
    } else {
      resume = () => {
        last = 0;
        loop(frame);
      };
      resume();
    }
    cleanup = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      ks.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }

  let resume: (() => void) | undefined;
  const onVis = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else resume?.();
  };
  document.addEventListener('visibilitychange', onVis);

  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) cancelAnimationFrame(raf);
    else if (!loading) {
      const kick = () => void load();
      if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(kick, { timeout: 1500 });
      else idle = setTimeout(kick, 200) as unknown as number;
    } else resume?.();
  });
  io.observe(el);

  handles.set(el, {
    dispose() {
      disposed = true;
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle);
      clearTimeout(idle);
      cleanup?.();
    },
  });
}

function init() {
  document.querySelectorAll<HTMLElement>('[data-kernel-scene]').forEach((el) => {
    if (handles.has(el)) return;
    start(el);
    if (!handles.has(el)) handles.set(el, { dispose() {} });
  });
}

function disposeAll() {
  handles.forEach((h) => h.dispose());
  handles.clear();
}

init();
document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', disposeAll);
window.addEventListener('pagehide', disposeAll);
