export interface ExhibitMeta {
  index: string;
  id: string;
  slug: string;
  titleZh: string;
  titleEn: string;
  medium: string;
  tagline: string;
  accent: string;
  bgTone: string;
  textTone: string;
}

export interface ExhibitTelemetry {
  workId: string;
  fps: number;
  frameMsAvg: number;
  frameMsP95: number;
  renderer: string;
  dpr: number;
  width: number;
  height: number;
  reducedMotion: boolean;
  extra: Record<string, string | number | boolean>;
}

export interface ExhibitInstance {
  unmount(): void;
  getStateSnapshot?(): Record<string, string | number | boolean>;
}

export interface ExhibitContext {
  container: HTMLElement;
  navigate: (path: string) => void;
  reducedMotion: boolean;
  onReducedMotionChange: (cb: (reduced: boolean) => void) => () => void;
  audio: import('./audio').AudioHub;
  reportTelemetry: (workId: string, extra?: Record<string, string | number | boolean>) => void;
}

export interface ExhibitDefinition {
  meta: ExhibitMeta;
  mount: (ctx: ExhibitContext) => ExhibitInstance;
}

declare global {
  interface Window {
    __SIX_MATTERS__?: {
      currentRoute: string;
      telemetry: ExhibitTelemetry | null;
      getSnapshot: () => Record<string, string | number | boolean> | null;
      errors: string[];
    };
  }
}
