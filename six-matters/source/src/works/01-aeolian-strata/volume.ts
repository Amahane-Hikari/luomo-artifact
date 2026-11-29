export type StrataFormation = 0 | 1 | 2;

export const FORMATION_NAMES: Record<StrataFormation, { zh: string; en: string }> = {
  0: { zh: '水平雅丹', en: 'Horizontal Yardang' },
  1: { zh: '斜层丹霞', en: 'Tilted Danxia' },
  2: { zh: '玄武夹层', en: 'Basalt Interbed' },
};

export interface DirtyBox {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}

export interface ErosionHit {
  world: [number, number, number];
  normal: [number, number, number];
  removedVoxels: number;
  hardness: number;
}

export const VOL_RES = 84;
// World-space bounding box of the stone volume: [-1, 1] x [-1.25, 1.25] x [-1, 1]
export const BOX_MIN: [number, number, number] = [-1.0, -1.25, -1.0];
export const BOX_MAX: [number, number, number] = [1.0, 1.25, 1.0];

function fract(x: number): number {
  return x - Math.floor(x);
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return fract(n);
}

function valueNoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

/**
 * Geological strata coordinate & rock hardness [0.15..1.0].
 * Mirrors the GLSL strataHardness() function closely so carved geometry matches visible mineral bands!
 */
export function strataCoord(
  wx: number,
  wy: number,
  wz: number,
  formation: StrataFormation,
): number {
  const warp =
    Math.sin(wx * 2.1 + wz * 1.4) * 0.065 +
    Math.cos(wz * 2.7 - wx * 1.8) * 0.045;
  if (formation === 0) {
    return wy * 3.8 + warp * 2.4;
  }
  if (formation === 1) {
    return (wy * 0.84 + wx * 0.54 - wz * 0.18) * 4.4 + warp * 2.1;
  }
  // Basalt interbed: folded undulating veins
  const fold = Math.sin(wx * 1.9 + Math.cos(wz * 2.1) * 0.8) * 0.32;
  return (wy + fold) * 4.6 + warp * 1.8;
}

export function rockHardness(
  wx: number,
  wy: number,
  wz: number,
  formation: StrataFormation,
): number {
  const s = strataCoord(wx, wy, wz, formation);
  const bandA = Math.sin(s * 2.45);
  const bandB = Math.sin(s * 6.3 + 1.15) * 0.45;
  const bandC = Math.cos(s * 12.1 - 0.5) * 0.2;
  const combined = bandA + bandB + bandC;
  if (formation === 2) {
    // Crisp hard basalt plates interleaved with very soft ash layers
    const ridge = Math.abs(Math.sin(s * 1.85));
    return ridge > 0.72 ? 0.94 : 0.16 + 0.34 * ridge;
  }
  const t = Math.max(0, Math.min(1, 0.5 + 0.38 * combined));
  return 0.14 + 0.84 * Math.pow(t, 1.55);
}

export class StrataVolume {
  readonly res = VOL_RES;
  readonly data: Uint8Array;
  formation: StrataFormation = 0;
  initialSolidCount = 1;
  currentSolidCount = 1;
  private dirty: DirtyBox | null = null;

  constructor(formation: StrataFormation = 0) {
    this.data = new Uint8Array(this.res * this.res * this.res);
    this.reset(formation);
  }

  reset(formation: StrataFormation = this.formation): void {
    this.formation = formation;
    const N = this.res;
    let solid = 0;

    for (let z = 0; z < N; z++) {
      const wz = BOX_MIN[2] + ((z + 0.5) / N) * (BOX_MAX[2] - BOX_MIN[2]);
      for (let y = 0; y < N; y++) {
        const wy = BOX_MIN[1] + ((y + 0.5) / N) * (BOX_MAX[1] - BOX_MIN[1]);
        for (let x = 0; x < N; x++) {
          const wx = BOX_MIN[0] + ((x + 0.5) / N) * (BOX_MAX[0] - BOX_MIN[0]);

          // Sculpted architectural monolith block with natural quarry irregularity & slight taper
          const taper = 1.0 - (wy + 1.25) * 0.055;
          const hx = 0.68 * taper;
          const hy = 1.06;
          const hz = 0.64 * taper;

          // Rounded box SDF
          const qx = Math.abs(wx) - hx;
          const qy = Math.abs(wy) - hy;
          const qz = Math.abs(wz) - hz;
          const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
          const ins = Math.min(Math.max(qx, Math.max(qy, qz)), 0);
          let sdf = out + ins - 0.065;

          // Subtle geological quarry cleavage & pronounced sedimentary strata ledges on initial faces
          const n1 = valueNoise3(wx * 2.4 + 4.1, wy * 2.4 + 1.7, wz * 2.4 + 7.3) - 0.5;
          const n2 = valueNoise3(wx * 6.2 + 9.2, wy * 6.2 + 2.8, wz * 6.2 + 3.4) - 0.5;
          const h = rockHardness(wx, wy, wz, formation);
          const strataLedge = (0.56 - h) * 0.135;

          // Keep the bottom face cleanly seated on the museum plinth
          const bottomBlend = Math.max(0, Math.min(1, (wy + 1.12) * 3.5));
          sdf += (n1 * 0.12 + n2 * 0.045 + strataLedge) * bottomBlend;

          // Slightly flatten base
          const basePlane = -1.12 - wy;
          sdf = Math.max(sdf, basePlane);

          // Convert SDF to crisp [0..255] density with iso-surface at 128 (~0.5)
          const density = Math.max(0, Math.min(1, 0.5 - sdf * 7.8));
          const byteVal = Math.round(density * 255);
          this.data[x + y * N + z * N * N] = byteVal;
          if (byteVal >= 128) solid++;
        }
      }
    }

    this.initialSolidCount = Math.max(1, solid);
    this.currentSolidCount = solid;
    this.dirty = { minX: 0, minY: 0, minZ: 0, maxX: N - 1, maxY: N - 1, maxZ: N - 1 };
  }

  massPercent(): number {
    return Math.max(0, Math.min(100, (this.currentSolidCount / this.initialSolidCount) * 100));
  }

  sampleWorld(wx: number, wy: number, wz: number): number {
    const ux = (wx - BOX_MIN[0]) / (BOX_MAX[0] - BOX_MIN[0]);
    const uy = (wy - BOX_MIN[1]) / (BOX_MAX[1] - BOX_MIN[1]);
    const uz = (wz - BOX_MIN[2]) / (BOX_MAX[2] - BOX_MIN[2]);
    if (ux <= 0 || ux >= 1 || uy <= 0 || uy >= 1 || uz <= 0 || uz >= 1) return 0;

    const N = this.res;
    const gx = ux * N - 0.5;
    const gy = uy * N - 0.5;
    const gz = uz * N - 0.5;
    const x0 = Math.max(0, Math.min(N - 1, Math.floor(gx)));
    const y0 = Math.max(0, Math.min(N - 1, Math.floor(gy)));
    const z0 = Math.max(0, Math.min(N - 1, Math.floor(gz)));
    const x1 = Math.min(N - 1, x0 + 1);
    const y1 = Math.min(N - 1, y0 + 1);
    const z1 = Math.min(N - 1, z0 + 1);
    const fx = Math.max(0, Math.min(1, gx - x0));
    const fy = Math.max(0, Math.min(1, gy - y0));
    const fz = Math.max(0, Math.min(1, gz - z0));

    const d = this.data;
    const strideY = N;
    const strideZ = N * N;
    const c000 = d[x0 + y0 * strideY + z0 * strideZ];
    const c100 = d[x1 + y0 * strideY + z0 * strideZ];
    const c010 = d[x0 + y1 * strideY + z0 * strideZ];
    const c110 = d[x1 + y1 * strideY + z0 * strideZ];
    const c001 = d[x0 + y0 * strideY + z1 * strideZ];
    const c101 = d[x1 + y0 * strideY + z1 * strideZ];
    const c011 = d[x0 + y1 * strideY + z1 * strideZ];
    const c111 = d[x1 + y1 * strideY + z1 * strideZ];

    const c00 = c000 + (c100 - c000) * fx;
    const c10 = c010 + (c110 - c010) * fx;
    const c01 = c001 + (c101 - c001) * fx;
    const c11 = c011 + (c111 - c011) * fx;
    const c0 = c00 + (c10 - c00) * fy;
    const c1 = c01 + (c11 - c01) * fy;
    return (c0 + (c1 - c0) * fz) / 255;
  }

  raycast(
    ro: [number, number, number],
    rd: [number, number, number],
  ): { point: [number, number, number]; normal: [number, number, number] } | null {
    // Slab intersection with [BOX_MIN, BOX_MAX]
    let tMin = 0.001;
    let tMax = 20.0;
    for (let i = 0; i < 3; i++) {
      const inv = Math.abs(rd[i]) > 1e-6 ? 1 / rd[i] : 1e6;
      let t0 = (BOX_MIN[i] - ro[i]) * inv;
      let t1 = (BOX_MAX[i] - ro[i]) * inv;
      if (t0 > t1) {
        const tmp = t0;
        t0 = t1;
        t1 = tmp;
      }
      tMin = Math.max(tMin, t0);
      tMax = Math.min(tMax, t1);
      if (tMax < tMin) return null;
    }

    const step = 0.018;
    let prevT = tMin;
    let prevD = this.sampleWorld(ro[0] + rd[0] * prevT, ro[1] + rd[1] * prevT, ro[2] + rd[2] * prevT);
    for (let t = tMin + step; t <= tMax; t += step) {
      const px = ro[0] + rd[0] * t;
      const py = ro[1] + rd[1] * t;
      const pz = ro[2] + rd[2] * t;
      const d = this.sampleWorld(px, py, pz);
      if (d >= 0.5) {
        // Binary refine
        let a = prevT;
        let b = t;
        for (let k = 0; k < 5; k++) {
          const m = 0.5 * (a + b);
          const dm = this.sampleWorld(ro[0] + rd[0] * m, ro[1] + rd[1] * m, ro[2] + rd[2] * m);
          if (dm >= 0.5) b = m;
          else a = m;
        }
        const hitT = 0.5 * (a + b);
        const hx = ro[0] + rd[0] * hitT;
        const hy = ro[1] + rd[1] * hitT;
        const hz = ro[2] + rd[2] * hitT;
        const eps = 0.025;
        const nx = this.sampleWorld(hx - eps, hy, hz) - this.sampleWorld(hx + eps, hy, hz);
        const ny = this.sampleWorld(hx, hy - eps, hz) - this.sampleWorld(hx, hy + eps, hz);
        const nz = this.sampleWorld(hx, hy, hz - eps) - this.sampleWorld(hx, hy, hz + eps);
        const len = Math.hypot(nx, ny, nz) || 1;
        return {
          point: [hx, hy, hz],
          normal: [nx / len, ny / len, nz / len],
        };
      }
      prevT = t;
      prevD = d;
    }
    void prevD;
    return null;
  }

  /**
   * Directional aeolian wind-jet erosion:
   * Carves an elongated tear-drop / tunnel along windDir, strongly modulated by rockHardness()
   * so soft layers undercut into overhangs while dense basalt/ironstone ridges survive.
   */
  erode(
    hitPoint: [number, number, number],
    hitNormal: [number, number, number],
    windDir: [number, number, number],
    radius: number,
    strength: number,
    dt: number,
  ): ErosionHit {
    const N = this.res;
    const dxBox = BOX_MAX[0] - BOX_MIN[0];
    const dyBox = BOX_MAX[1] - BOX_MIN[1];
    const dzBox = BOX_MAX[2] - BOX_MIN[2];

    // Elongate carve envelope strongly along incoming wind jet so sustained gusts visibly undercut ledges and bore tunnels!
    const reach = radius * 2.15;
    const cx = hitPoint[0] + windDir[0] * radius * 0.58;
    const cy = hitPoint[1] + windDir[1] * radius * 0.58;
    const cz = hitPoint[2] + windDir[2] * radius * 0.58;

    const minX = Math.max(1, Math.floor(((cx - reach - BOX_MIN[0]) / dxBox) * N));
    const maxX = Math.min(N - 2, Math.ceil(((cx + reach - BOX_MIN[0]) / dxBox) * N));
    const minY = Math.max(2, Math.floor(((cy - reach - BOX_MIN[1]) / dyBox) * N));
    const maxY = Math.min(N - 2, Math.ceil(((cy + reach - BOX_MIN[1]) / dyBox) * N));
    const minZ = Math.max(1, Math.floor(((cz - reach - BOX_MIN[2]) / dzBox) * N));
    const maxZ = Math.min(N - 2, Math.ceil(((cz + reach - BOX_MIN[2]) / dzBox) * N));

    let removedVoxels = 0;
    let avgHardness = 0;
    let touched = 0;
    const rate = strength * dt * 1180;

    for (let z = minZ; z <= maxZ; z++) {
      const wz = BOX_MIN[2] + ((z + 0.5) / N) * dzBox;
      for (let y = minY; y <= maxY; y++) {
        const wy = BOX_MIN[1] + ((y + 0.5) / N) * dyBox;
        if (wy < -1.07) continue;
        for (let x = minX; x <= maxX; x++) {
          const wx = BOX_MIN[0] + ((x + 0.5) / N) * dxBox;
          const idx = x + y * N + z * N * N;
          const cur = this.data[idx];
          if (cur === 0) continue;

          const rx = wx - cx;
          const ry = wy - cy;
          const rz = wz - cz;
          const along = rx * windDir[0] + ry * windDir[1] + rz * windDir[2];
          const px = rx - windDir[0] * along;
          const py = ry - windDir[1] * along;
          const pz = rz - windDir[2] * along;
          const perpDist = Math.hypot(px, py, pz);
          const normDist = Math.hypot(perpDist / radius, along / (radius * 1.95));
          if (normDist >= 1.0) continue;

          const falloff = (1 - normDist) * (1 - normDist) * (1 + 0.55 * normDist);
          const h = rockHardness(wx, wy, wz, this.formation);
          // Soft rock erodes ~6x faster than hard mineral ledges -> dramatic wind overhangs!
          const erodibility = 0.22 + 1.55 * Math.pow(1.0 - h, 1.65);
          const flute = 0.86 + 0.28 * Math.sin(wy * 28.0 + wx * 8.0 - wz * 8.0);

          const delta = Math.round(rate * falloff * erodibility * flute);
          if (delta <= 0) continue;

          const next = Math.max(0, cur - delta);
          if (cur >= 128 && next < 128) {
            this.currentSolidCount = Math.max(0, this.currentSolidCount - 1);
            removedVoxels++;
          }
          this.data[idx] = next;
          avgHardness += h;
          touched++;
        }
      }
    }

    if (touched > 0) {
      if (!this.dirty) {
        this.dirty = { minX, minY, minZ, maxX, maxY, maxZ };
      } else {
        this.dirty.minX = Math.min(this.dirty.minX, minX);
        this.dirty.minY = Math.min(this.dirty.minY, minY);
        this.dirty.minZ = Math.min(this.dirty.minZ, minZ);
        this.dirty.maxX = Math.max(this.dirty.maxX, maxX);
        this.dirty.maxY = Math.max(this.dirty.maxY, maxY);
        this.dirty.maxZ = Math.max(this.dirty.maxZ, maxZ);
      }
    }

    return {
      world: hitPoint,
      normal: hitNormal,
      removedVoxels,
      hardness: touched > 0 ? avgHardness / touched : 0.5,
    };
  }

  consumeDirtyBox(): DirtyBox | null {
    const box = this.dirty;
    this.dirty = null;
    return box;
  }
}
