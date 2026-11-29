export interface DistanceConstraint {
  i: number;
  j: number;
  restLen: number;
}

export interface BendingConstraint {
  i: number;
  j: number;
  k: number;
  l: number;
  restAngle: number;
  stiffness: number;
  creaseMemory: number;
  midU: number;
  midV: number;
  dirU: number;
  dirV: number;
}

export interface ScoredCrease {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  sign: 1 | -1; // +1 mountain, -1 valley
}

export class PaperPhysics {
  readonly segs: number;
  readonly cols: number;
  readonly count: number;
  readonly size: number;

  readonly pos: Float32Array;
  readonly prevPos: Float32Array;
  readonly vel: Float32Array;
  readonly uvs: Float32Array;
  readonly frontIndices: Uint16Array;
  readonly backIndices: Uint16Array;

  readonly distConstraints: DistanceConstraint[] = [];
  readonly bendConstraints: BendingConstraint[] = [];
  readonly creases: ScoredCrease[] = [];

  grabIdx = -1;
  grabNeighbors: Array<{ idx: number; weight: number }> = [];
  anchorVertices: Array<{ idx: number; x: number; z: number }> = [];
  grabTarget: [number, number, number] = [0, 0, 0];
  lastBendEnergy = 0;

  constructor(segs = 16, size = 2.24) {
    this.segs = segs;
    this.cols = segs + 1;
    this.count = this.cols * this.cols;
    this.size = size;

    this.pos = new Float32Array(this.count * 3);
    this.prevPos = new Float32Array(this.count * 3);
    this.vel = new Float32Array(this.count * 3);
    this.uvs = new Float32Array(this.count * 2);

    const triCount = segs * segs * 2;
    this.frontIndices = new Uint16Array(triCount * 3);
    this.backIndices = new Uint16Array(triCount * 3);

    this.buildTopology();
    this.resetVirgin();
  }

  private idx(c: number, r: number): number {
    return r * this.cols + c;
  }

  private buildTopology(): void {
    const N = this.segs;
    for (let r = 0; r <= N; r++) {
      for (let c = 0; c <= N; c++) {
        const id = this.idx(c, r);
        const u = c / N;
        const v = r / N;
        this.uvs[id * 2] = u;
        this.uvs[id * 2 + 1] = v;
        this.pos[id * 3] = (u - 0.5) * this.size;
        this.pos[id * 3 + 1] = 0.012;
        this.pos[id * 3 + 2] = (v - 0.5) * this.size;
      }
    }

    let ptr = 0;
    const edgeMap = new Map<string, { i: number; j: number; wings: number[] }>();

    const addTri = (a: number, b: number, c: number) => {
      this.frontIndices[ptr] = a;
      this.frontIndices[ptr + 1] = b;
      this.frontIndices[ptr + 2] = c;
      this.backIndices[ptr] = a;
      this.backIndices[ptr + 1] = c;
      this.backIndices[ptr + 2] = b;
      ptr += 3;

      const edges: Array<[number, number, number]> = [
        [a, b, c],
        [b, c, a],
        [c, a, b],
      ];
      for (const [u, v, w] of edges) {
        const lo = Math.min(u, v);
        const hi = Math.max(u, v);
        const key = `${lo}_${hi}`;
        let entry = edgeMap.get(key);
        if (!entry) {
          entry = { i: lo, j: hi, wings: [] };
          edgeMap.set(key, entry);
        }
        entry.wings.push(w);
      }
    };

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const a = this.idx(c, r);
        const b = this.idx(c + 1, r);
        const d = this.idx(c, r + 1);
        const e = this.idx(c + 1, r + 1);
        if ((r + c) % 2 === 0) {
          addTri(a, d, e);
          addTri(a, e, b);
        } else {
          addTri(a, d, b);
          addTri(b, d, e);
        }
      }
    }

    const addDist = (i: number, j: number) => {
      const dx = this.pos[i * 3] - this.pos[j * 3];
      const dy = this.pos[i * 3 + 1] - this.pos[j * 3 + 1];
      const dz = this.pos[i * 3 + 2] - this.pos[j * 3 + 2];
      this.distConstraints.push({ i, j, restLen: Math.hypot(dx, dy, dz) });
    };

    for (const entry of edgeMap.values()) {
      addDist(entry.i, entry.j);
      if (entry.wings.length === 2) {
        const ui = this.uvs[entry.i * 2];
        const vi = this.uvs[entry.i * 2 + 1];
        const uj = this.uvs[entry.j * 2];
        const vj = this.uvs[entry.j * 2 + 1];
        const du = uj - ui;
        const dv = vj - vi;
        const dLen = Math.hypot(du, dv) || 1;

        const [w0, w1] = entry.wings;
        const cross0 = du * (this.uvs[w0 * 2 + 1] - vi) - dv * (this.uvs[w0 * 2] - ui);
        const k = cross0 < 0 ? w0 : w1;
        const l = cross0 < 0 ? w1 : w0;

        this.bendConstraints.push({
          i: entry.i,
          j: entry.j,
          k,
          l,
          restAngle: 0,
          stiffness: 0.42,
          creaseMemory: 0,
          midU: 0.5 * (ui + uj),
          midV: 0.5 * (vi + vj),
          dirU: du / dLen,
          dirV: dv / dLen,
        });
      }
    }

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if ((r + c) % 2 === 0) {
          addDist(this.idx(c + 1, r), this.idx(c, r + 1));
        } else {
          addDist(this.idx(c, r), this.idx(c + 1, r + 1));
        }
      }
    }
  }

  resetVirgin(): void {
    const N = this.segs;
    for (let r = 0; r <= N; r++) {
      for (let c = 0; c <= N; c++) {
        const id = this.idx(c, r);
        const u = c / N;
        const v = r / N;
        const x = (u - 0.5) * this.size;
        const y = 0.012;
        const z = (v - 0.5) * this.size;
        this.pos[id * 3] = x;
        this.pos[id * 3 + 1] = y;
        this.pos[id * 3 + 2] = z;
        this.prevPos[id * 3] = x;
        this.prevPos[id * 3 + 1] = y;
        this.prevPos[id * 3 + 2] = z;
        this.vel[id * 3] = 0;
        this.vel[id * 3 + 1] = 0;
        this.vel[id * 3 + 2] = 0;
      }
    }
    for (const b of this.bendConstraints) {
      b.restAngle = 0;
      b.stiffness = 0.42;
      b.creaseMemory = 0;
    }
    this.creases.length = 0;
    this.grabIdx = -1;
    this.anchorVertices = [];
  }

  flattenWithMemory(): void {
    const N = this.segs;
    for (let r = 0; r <= N; r++) {
      for (let c = 0; c <= N; c++) {
        const id = this.idx(c, r);
        const u = c / N;
        const v = r / N;
        const x = (u - 0.5) * this.size;
        const y = 0.014;
        const z = (v - 0.5) * this.size;
        this.pos[id * 3] = x;
        this.pos[id * 3 + 1] = y;
        this.pos[id * 3 + 2] = z;
        this.prevPos[id * 3] = x;
        this.prevPos[id * 3 + 1] = y;
        this.prevPos[id * 3 + 2] = z;
        this.vel[id * 3] = 0;
        this.vel[id * 3 + 1] = 0;
        this.vel[id * 3 + 2] = 0;
      }
    }
    for (const b of this.bendConstraints) {
      b.restAngle *= 0.28;
    }
    this.grabIdx = -1;
    this.anchorVertices = [];
  }

  /**
   * Exact 3D rigid-body hinge rotation of one side of a crease line (angle strictly < pi/2 -> zero edge distortion or sky-floating!)
   */
  foldHalfAlongLine(u0: number, v0: number, u1: number, v1: number, foldRad: number, side: 1 | -1): void {
    const axX = (u0 - 0.5) * this.size;
    const axZ = (v0 - 0.5) * this.size;
    const bxX = (u1 - 0.5) * this.size;
    const bxZ = (v1 - 0.5) * this.size;
    let dx = bxX - axX;
    let dz = bxZ - axZ;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    const nx = -dz;
    const nz = dx;

    const clampedRad = Math.max(0, Math.min(1.42, foldRad));
    const c = Math.cos(clampedRad);
    const s = Math.sin(clampedRad);

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      const px = this.pos[i3] - axX;
      const py = this.pos[i3 + 1] - 0.012;
      const pz = this.pos[i3 + 2] - axZ;
      const perp = px * nx + pz * nz;
      if (perp * side > 0.002) {
        const along = px * dx + pz * dz;
        const pAbs = Math.abs(perp);
        const rotPerp = (pAbs * c - py * s) * side;
        const rotY = pAbs * s + py * c;
        const fx = axX + dx * along + nx * rotPerp;
        const fy = 0.012 + Math.max(0, rotY);
        const fz = axZ + dz * along + nz * rotPerp;
        this.pos[i3] = fx;
        this.pos[i3 + 1] = fy;
        this.pos[i3 + 2] = fz;
        this.prevPos[i3] = fx;
        this.prevPos[i3 + 1] = fy;
        this.prevPos[i3 + 2] = fz;
      }
    }
  }

  scoreCrease(u0: number, v0: number, u1: number, v1: number, sign: 1 | -1, targetFoldRad = 0.85): number {
    const du = u1 - u0;
    const dv = v1 - v0;
    const segLen = Math.hypot(du, dv);
    if (segLen < 0.06) return 0;

    this.creases.push({ u0, v0, u1, v1, sign });
    const dirU = du / segLen;
    const dirV = dv / segLen;
    let affected = 0;

    // Valley (+restAngle): wings rise UP showing vermilion back; Mountain (-restAngle): crease ridge rises UP
    const signedTarget = sign === 1 ? -targetFoldRad : targetFoldRad;

    for (const b of this.bendConstraints) {
      const px = b.midU - u0;
      const py = b.midV - v0;
      const proj = Math.max(0, Math.min(segLen, px * dirU + py * dirV));
      const cx = u0 + dirU * proj;
      const cy = v0 + dirV * proj;
      const dist = Math.hypot(b.midU - cx, b.midV - cy);
      const align = Math.abs(b.dirU * dirU + b.dirV * dirV);

      if (dist < 0.072 && align > 0.56) {
        const proximity = 1 - dist / 0.072;
        const w = proximity * align;
        b.restAngle = Math.max(-1.65, Math.min(1.65, b.restAngle * 0.25 + signedTarget * w));
        b.stiffness = Math.max(0.20, b.stiffness * (1 - 0.32 * w));
        b.creaseMemory = Math.min(1, b.creaseMemory + 0.9 * w);
        affected++;
      }
    }
    return affected;
  }

  applyPreset(kind: 'diagonal' | 'accordion' | 'bird'): void {
    this.resetVirgin();
    if (kind === 'diagonal') {
      // Sculptural poised corner fold (~48 deg): cleanly shows cotton front + rich vermilion underside, staying neatly on desk!
      this.scoreCrease(0.32, 0.02, 0.98, 0.68, -1, 0.92);
      this.foldHalfAlongLine(0.32, 0.02, 0.98, 0.68, 0.88, -1);
    } else if (kind === 'accordion') {
      this.scoreCrease(0.25, 0.02, 0.25, 0.98, 1, 1.15);
      this.scoreCrease(0.50, 0.02, 0.50, 0.98, -1, 1.15);
      this.scoreCrease(0.75, 0.02, 0.75, 0.98, 1, 1.15);
      const N = this.segs;
      for (let r = 0; r <= N; r++) {
        for (let c = 0; c <= N; c++) {
          const id = this.idx(c, r);
          const u = c / N;
          const v = r / N;
          const wave = Math.abs(((u * 2) % 1) - 0.5) * 2;
          const x = (u - 0.5) * this.size * 0.80;
          const y = 0.014 + wave * 0.36;
          const z = (v - 0.5) * this.size;
          this.pos[id * 3] = x;
          this.pos[id * 3 + 1] = y;
          this.pos[id * 3 + 2] = z;
          this.prevPos[id * 3] = x;
          this.prevPos[id * 3 + 1] = y;
          this.prevPos[id * 3 + 2] = z;
        }
      }
    } else {
      this.scoreCrease(0.02, 0.02, 0.98, 0.98, -1, 0.95);
      this.scoreCrease(0.98, 0.02, 0.02, 0.98, 1, 0.72);
      this.foldHalfAlongLine(0.02, 0.02, 0.98, 0.98, 0.86, 1);
    }
  }

  beginGrab(vertexIdx: number, target: [number, number, number]): void {
    this.grabIdx = vertexIdx;
    this.grabTarget = [...target];
    this.grabNeighbors = [];
    this.anchorVertices = [];

    const gu = this.uvs[vertexIdx * 2];
    const gv = this.uvs[vertexIdx * 2 + 1];

    // Weight the far third of the sheet gently onto the desk (like a resting left hand holding paper flat while the right hand folds!)
    for (let i = 0; i < this.count; i++) {
      const d = Math.hypot(this.uvs[i * 2] - gu, this.uvs[i * 2 + 1] - gv);
      if (d < 0.16) {
        this.grabNeighbors.push({ idx: i, weight: Math.pow(1 - d / 0.16, 1.35) });
      } else if (d > 0.68 && this.pos[i * 3 + 1] < 0.25) {
        this.anchorVertices.push({ idx: i, x: this.pos[i * 3], z: this.pos[i * 3 + 2] });
      }
    }
  }

  updateGrab(target: [number, number, number]): void {
    this.grabTarget[0] = target[0];
    this.grabTarget[1] = Math.min(1.05, Math.max(0.03, target[1]));
    this.grabTarget[2] = target[2];
  }

  endGrab(): void {
    this.grabIdx = -1;
    this.grabNeighbors = [];
    this.anchorVertices = [];
  }

  step(dt: number): number {
    const substeps = 8;
    const sdt = Math.min(0.022, dt) / substeps;
    const gravity = -5.2;
    const damping = Math.pow(0.84, 1 / substeps);
    let bendImpulse = 0;

    for (let s = 0; s < substeps; s++) {
      for (let i = 0; i < this.count; i++) {
        const i3 = i * 3;
        this.prevPos[i3] = this.pos[i3];
        this.prevPos[i3 + 1] = this.pos[i3 + 1];
        this.prevPos[i3 + 2] = this.pos[i3 + 2];

        this.vel[i3] *= damping;
        this.vel[i3 + 1] = (this.vel[i3 + 1] + gravity * sdt) * damping;
        this.vel[i3 + 2] *= damping;

        this.pos[i3] += this.vel[i3] * sdt;
        this.pos[i3 + 1] += this.vel[i3 + 1] * sdt;
        this.pos[i3 + 2] += this.vel[i3 + 2] * sdt;
      }

      // Active hand grab + desk-anchored opposing base flap -> pure hinging origami fold, NEVER levitates whole sheet!
      if (this.grabIdx >= 0) {
        const c3 = this.grabIdx * 3;
        for (const nb of this.grabNeighbors) {
          const i3 = nb.idx * 3;
          const pull = 0.26 * nb.weight;
          const tx = this.grabTarget[0] + (this.pos[i3] - this.pos[c3]) * 0.78;
          const ty = Math.max(0.02, this.grabTarget[1] + (this.pos[i3 + 1] - this.pos[c3 + 1]) * 0.78);
          const tz = this.grabTarget[2] + (this.pos[i3 + 2] - this.pos[c3 + 2]) * 0.78;
          this.pos[i3] += (tx - this.pos[i3]) * pull;
          this.pos[i3 + 1] += (ty - this.pos[i3 + 1]) * pull;
          this.pos[i3 + 2] += (tz - this.pos[i3 + 2]) * pull;
        }
        for (const anc of this.anchorVertices) {
          const a3 = anc.idx * 3;
          this.pos[a3] += (anc.x - this.pos[a3]) * 0.55;
          this.pos[a3 + 2] += (anc.z - this.pos[a3 + 2]) * 0.55;
          this.pos[a3 + 1] = Math.min(this.pos[a3 + 1], 0.016);
        }
      }

      // Inextensible PBD distance projection
      for (let pass = 0; pass < 4; pass++) {
        for (let c = 0; c < this.distConstraints.length; c++) {
          const dc = this.distConstraints[c];
          const i3 = dc.i * 3;
          const j3 = dc.j * 3;
          const dx = this.pos[j3] - this.pos[i3];
          const dy = this.pos[j3 + 1] - this.pos[i3 + 1];
          const dz = this.pos[j3 + 2] - this.pos[i3 + 2];
          const len = Math.hypot(dx, dy, dz);
          if (len < 1e-6) continue;
          const corr = 0.5 * ((len - dc.restLen) / len);
          const cx = dx * corr;
          const cy = dy * corr;
          const cz = dz * corr;
          this.pos[i3] += cx;
          this.pos[i3 + 1] += cy;
          this.pos[i3 + 2] += cz;
          this.pos[j3] -= cx;
          this.pos[j3 + 1] -= cy;
          this.pos[j3 + 2] -= cz;
        }
      }

      // Smooth dihedral bending + plastic crease memory
      for (let bIdx = 0; bIdx < this.bendConstraints.length; bIdx++) {
        const b = this.bendConstraints[bIdx];
        const i3 = b.i * 3;
        const j3 = b.j * 3;
        const k3 = b.k * 3;
        const l3 = b.l * 3;

        const ex = this.pos[j3] - this.pos[i3];
        const ey = this.pos[j3 + 1] - this.pos[i3 + 1];
        const ez = this.pos[j3 + 2] - this.pos[i3 + 2];
        const eLen = Math.hypot(ex, ey, ez);
        if (eLen < 1e-5) continue;
        const enx = ex / eLen;
        const eny = ey / eLen;
        const enz = ez / eLen;

        const kx = this.pos[k3] - this.pos[i3];
        const ky = this.pos[k3 + 1] - this.pos[i3 + 1];
        const kz = this.pos[k3 + 2] - this.pos[i3 + 2];

        const lx = this.pos[l3] - this.pos[i3];
        const ly = this.pos[l3 + 1] - this.pos[i3 + 1];
        const lz = this.pos[l3 + 2] - this.pos[i3 + 2];

        let n1x = ey * kz - ez * ky;
        let n1y = ez * kx - ex * kz;
        let n1z = ex * ky - ey * kx;
        const n1Len = Math.hypot(n1x, n1y, n1z);

        let n2x = ly * ez - lz * ey;
        let n2y = lz * ex - lx * ez;
        let n2z = lx * ey - ly * ex;
        const n2Len = Math.hypot(n2x, n2y, n2z);

        if (n1Len < 1e-6 || n2Len < 1e-6) continue;
        n1x /= n1Len;
        n1y /= n1Len;
        n1z /= n1Len;
        n2x /= n2Len;
        n2y /= n2Len;
        n2z /= n2Len;

        const cosA = Math.max(-1, Math.min(1, n1x * n2x + n1y * n2y + n1z * n2z));
        const cx = n1y * n2z - n1z * n2y;
        const cy = n1z * n2x - n1x * n2z;
        const cz = n1x * n2y - n1y * n2x;
        const sinA = -(cx * enx + cy * eny + cz * enz);
        const angle = Math.atan2(sinA, cosA);

        const err = angle - b.restAngle;

        if (this.grabIdx >= 0 && Math.abs(err) > 0.24 && s === 0) {
          const creep = (Math.abs(err) - 0.24) * 0.065 * Math.sign(err);
          b.restAngle = Math.max(-1.85, Math.min(1.85, b.restAngle + creep));
          b.creaseMemory = Math.min(1, b.creaseMemory + Math.abs(creep) * 1.15);
          b.stiffness = Math.max(0.18, b.stiffness - Math.abs(creep) * 0.05);
          bendImpulse += Math.abs(creep);
        }

        // Gentle well-damped angular projection (eliminates crease pillowing & sky-pumping!)
        const torque = Math.max(-0.016, Math.min(0.016, err * b.stiffness * 0.024));
        if (Math.abs(torque) < 1e-6) continue;

        const dkx = n1x * torque;
        const dky = n1y * torque;
        const dkz = n1z * torque;
        const dlx = n2x * torque;
        const dly = n2y * torque;
        const dlz = n2z * torque;

        this.pos[k3] -= dkx;
        this.pos[k3 + 1] -= dky;
        this.pos[k3 + 2] -= dkz;
        this.pos[l3] -= dlx;
        this.pos[l3 + 1] -= dly;
        this.pos[l3 + 2] -= dlz;
        this.pos[i3] += 0.5 * (dkx + dlx);
        this.pos[i3 + 1] += 0.5 * (dky + dly);
        this.pos[i3 + 2] += 0.5 * (dkz + dlz);
        this.pos[j3] += 0.5 * (dkx + dlx);
        this.pos[j3 + 1] += 0.5 * (dky + dly);
        this.pos[j3 + 2] += 0.5 * (dkz + dlz);
      }

      // Desk plane contact + strong resting table friction
      for (let i = 0; i < this.count; i++) {
        const i3 = i * 3;
        if (this.pos[i3 + 1] < 0.012) {
          this.pos[i3 + 1] = 0.012;
          this.pos[i3] = this.prevPos[i3] + (this.pos[i3] - this.prevPos[i3]) * 0.45;
          this.pos[i3 + 2] = this.prevPos[i3 + 2] + (this.pos[i3 + 2] - this.prevPos[i3 + 2]) * 0.45;
        }
        this.pos[i3] = Math.max(-2.3, Math.min(2.3, this.pos[i3]));
        this.pos[i3 + 2] = Math.max(-2.2, Math.min(2.2, this.pos[i3 + 2]));
        this.pos[i3 + 1] = Math.min(1.55, this.pos[i3 + 1]);

        this.vel[i3] = (this.pos[i3] - this.prevPos[i3]) / sdt;
        this.vel[i3 + 1] = (this.pos[i3 + 1] - this.prevPos[i3 + 1]) / sdt;
        this.vel[i3 + 2] = (this.pos[i3 + 2] - this.prevPos[i3 + 2]) / sdt;
        const spd = Math.hypot(this.vel[i3], this.vel[i3 + 1], this.vel[i3 + 2]);
        if (spd > 3.8) {
          const sc = 3.8 / spd;
          this.vel[i3] *= sc;
          this.vel[i3 + 1] *= sc;
          this.vel[i3 + 2] *= sc;
        }
      }
    }

    this.lastBendEnergy = bendImpulse;
    return bendImpulse;
  }

  getAverageCreaseMemory(): number {
    let sum = 0;
    for (const b of this.bendConstraints) sum += b.creaseMemory;
    return sum / Math.max(1, this.bendConstraints.length);
  }

  getMaxElevation(): number {
    let maxY = 0;
    for (let i = 0; i < this.count; i++) {
      const y = this.pos[i * 3 + 1];
      if (y > maxY) maxY = y;
    }
    return maxY;
  }
}
