// WebGL2 小工具：编译（带行号报错）、uniform 缓存、纹理、帧缓冲、全屏三角形。
export function createGL(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: true, stencil: false,
    powerPreference: 'high-performance', preserveDrawingBuffer: false, ...opts,
  });
  if (!gl) return null;
  gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  gl.getExtension('EXT_float_blend');
  return gl;
}

function compile(gl, type, source, label) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    const log = gl.getShaderInfoLog(sh) || '';
    const numbered = source.split('\n').map((l, i) => `${i + 1}: ${l}`);
    const lines = [...log.matchAll(/\d+:(\d+)/g)].map((m) => Number(m[1]));
    const context = lines.slice(0, 4).map((n) => numbered.slice(Math.max(0, n - 3), n + 1).join('\n')).join('\n...\n');
    console.error(`[shader ${label}] ${log}\n${context}`);
    throw new Error(`shader compile failed: ${label}`);
  }
  return sh;
}

export function program(gl, vs, fs, label = 'program', { transformFeedback } = {}) {
  const head = '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\nprecision highp sampler3D;\n';
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, head + vs, `${label}.vs`));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, head + fs, `${label}.fs`));
  if (transformFeedback) gl.transformFeedbackVaryings(p, transformFeedback, gl.SEPARATE_ATTRIBS);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    console.error(`[link ${label}] ${gl.getProgramInfoLog(p)}`);
    throw new Error(`program link failed: ${label}`);
  }
  const uniforms = new Map();
  const loc = (name) => {
    if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(p, name));
    return uniforms.get(name);
  };
  let unit = 0;
  const api = {
    p,
    use() { gl.useProgram(p); unit = 0; return api; },
    f(name, x, y, z, w) {
      const l = loc(name);
      if (l === null) return api;
      if (y === undefined) gl.uniform1f(l, x);
      else if (z === undefined) gl.uniform2f(l, x, y);
      else if (w === undefined) gl.uniform3f(l, x, y, z);
      else gl.uniform4f(l, x, y, z, w);
      return api;
    },
    v(name, arr) {
      const l = loc(name);
      if (l === null) return api;
      if (arr.length === 2) gl.uniform2fv(l, arr);
      else if (arr.length === 3) gl.uniform3fv(l, arr);
      else if (arr.length === 4) gl.uniform4fv(l, arr);
      return api;
    },
    arr(name, data, size) {
      const l = loc(name);
      if (l === null) return api;
      if (size === 1) gl.uniform1fv(l, data);
      else if (size === 2) gl.uniform2fv(l, data);
      else if (size === 3) gl.uniform3fv(l, data);
      else gl.uniform4fv(l, data);
      return api;
    },
    i(name, x) { const l = loc(name); if (l !== null) gl.uniform1i(l, x); return api; },
    m(name, mat) { const l = loc(name); if (l !== null) gl.uniformMatrix4fv(l, false, mat); return api; },
    tex(name, texture, target = gl.TEXTURE_2D) {
      const l = loc(name);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(target, texture);
      if (l !== null) gl.uniform1i(l, unit);
      unit++;
      return api;
    },
  };
  return api;
}

export function texture(gl, w, h, {
  internal = gl.RGBA8, format = gl.RGBA, type = gl.UNSIGNED_BYTE, filter = gl.LINEAR,
  wrap = gl.CLAMP_TO_EDGE, data = null,
} = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  t.width = w;
  t.height = h;
  return t;
}

export const floatTexture = (gl, w, h, data = null, filter = gl.NEAREST) =>
  texture(gl, w, h, { internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT, filter, data });
export const halfTexture = (gl, w, h, filter = gl.LINEAR) =>
  texture(gl, w, h, { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, filter });

export function framebuffer(gl, attachments, depth = null) {
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  const list = Array.isArray(attachments) ? attachments : [attachments];
  list.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
  if (list.length > 1) gl.drawBuffers(list.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) console.error('framebuffer incomplete', status.toString(16));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  fb.width = list[0]?.width ?? depth?.width;
  fb.height = list[0]?.height ?? depth?.height;
  return fb;
}

export function bindTarget(gl, fb, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.viewport(0, 0, w ?? (fb ? fb.width : gl.drawingBufferWidth), h ?? (fb ? fb.height : gl.drawingBufferHeight));
}

export const FULLSCREEN_VS = `
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export function fullscreen(gl) {
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export function buffer(gl, data, usage = gl.STATIC_DRAW, target = gl.ARRAY_BUFFER) {
  const b = gl.createBuffer();
  gl.bindBuffer(target, b);
  gl.bufferData(target, data, usage);
  return b;
}

// attributes: [{loc, buffer, size, type, stride, offset, divisor}]
export function vertexArray(gl, attributes, indices) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  for (const a of attributes) {
    gl.bindBuffer(gl.ARRAY_BUFFER, a.buffer);
    gl.enableVertexAttribArray(a.loc);
    gl.vertexAttribPointer(a.loc, a.size, a.type ?? gl.FLOAT, false, a.stride ?? 0, a.offset ?? 0);
    if (a.divisor) gl.vertexAttribDivisor(a.loc, a.divisor);
  }
  if (indices) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bindVertexArray(null);
  return vao;
}
