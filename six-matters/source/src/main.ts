import './core/styles.css';
import { AudioHub } from './core/audio';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from './core/types';
import { mountLobby } from './lobby/lobby';
import { aeolianStrataExhibit } from './works/01-aeolian-strata';
import { causticBasinExhibit } from './works/02-caustic-basin';
import { creaseMemoryExhibit } from './works/03-crease-memory';
import { silverHalideExhibit } from './works/04-silver-halide';
import { ferrofluidDishExhibit } from './works/05-ferrofluid-dish';
import { geodesicFugueExhibit } from './works/06-geodesic-fugue';

const EXHIBITS: ExhibitDefinition[] = [
  aeolianStrataExhibit,
  causticBasinExhibit,
  creaseMemoryExhibit,
  silverHalideExhibit,
  ferrofluidDishExhibit,
  geodesicFugueExhibit,
];

const appEl = document.getElementById('app') as HTMLElement;
const audio = new AudioHub();

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = reducedQuery.matches;
const motionListeners = new Set<(reduced: boolean) => void>();
reducedQuery.addEventListener('change', (ev) => {
  reducedMotion = ev.matches;
  for (const cb of motionListeners) cb(reducedMotion);
});

let activeInstance: ExhibitInstance | null = null;
const runtimeErrors: string[] = [];

window.addEventListener('error', (ev) => {
  runtimeErrors.push(ev.message || String(ev.error));
});
window.addEventListener('unhandledrejection', (ev) => {
  runtimeErrors.push(String(ev.reason));
});

window.__SIX_MATTERS__ = {
  currentRoute: '/',
  telemetry: null,
  getSnapshot: () => activeInstance?.getStateSnapshot?.() ?? null,
  errors: runtimeErrors,
};

function resolveSlug(): string {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash) return hash;
  const parts = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  const last = parts[parts.length - 1] || '';
  if (last === 'six-matters' || last === 'index.html') return '';
  return last;
}

function navigate(path: string): void {
  const slug = path.replace(/^\/+|\/+$/g, '');
  const nextHash = slug ? `#/${slug}` : '#/';
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  } else {
    renderRoute();
  }
}

function renderRoute(): void {
  // Deterministic disposal before mounting next view
  if (activeInstance) {
    activeInstance.unmount();
    activeInstance = null;
  }
  appEl.innerHTML = '';

  const slug = resolveSlug();
  const match = EXHIBITS.find((e) => e.meta.slug === slug || e.meta.id === slug);

  const ctx: ExhibitContext = {
    container: appEl,
    navigate,
    reducedMotion,
    onReducedMotionChange: (cb) => {
      motionListeners.add(cb);
      return () => motionListeners.delete(cb);
    },
    audio,
    reportTelemetry: () => {
      // telemetry is stored on window.__SIX_MATTERS__.telemetry
    },
  };

  if (match) {
    document.title = `${match.meta.index} ${match.meta.titleZh} / ${match.meta.titleEn} — 六物工坊`;
    if (window.__SIX_MATTERS__) {
      window.__SIX_MATTERS__.currentRoute = `/${match.meta.slug}`;
    }
    activeInstance = match.mount(ctx);
  } else {
    document.title = '六物工坊 / SIX MATTERS — 实时数字体验展';
    if (window.__SIX_MATTERS__) {
      window.__SIX_MATTERS__.currentRoute = '/';
    }
    activeInstance = mountLobby(ctx, EXHIBITS);
  }
}

window.addEventListener('popstate', renderRoute);
window.addEventListener('hashchange', renderRoute);
renderRoute();
