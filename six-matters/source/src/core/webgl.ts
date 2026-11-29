export interface WebGL2Capabilities {
  ok: boolean;
  renderer: string;
  maxTextureSize: number;
  max3DTextureSize: number;
  colorBufferFloat: boolean;
  colorBufferHalfFloat: boolean;
  floatLinear: boolean;
  halfFloatLinear: boolean;
}

export function createWebGL2Context(
  canvas: HTMLCanvasElement,
  attrs: WebGLContextAttributes = {},
): { gl: WebGL2RenderingContext | null; caps: WebGL2Capabilities } {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
    ...attrs,
  });

  if (!gl) {
    return {
      gl: null,
      caps: {
        ok: false,
        renderer: 'unavailable',
        maxTextureSize: 0,
        max3DTextureSize: 0,
        colorBufferFloat: false,
        colorBufferHalfFloat: false,
        floatLinear: false,
        halfFloatLinear: false,
      },
    };
  }

  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = dbg
    ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
    : String(gl.getParameter(gl.RENDERER));

  const colorBufferFloat = Boolean(gl.getExtension('EXT_color_buffer_float'));
  const colorBufferHalfFloat = Boolean(gl.getExtension('EXT_color_buffer_half_float'));
  const floatLinear = Boolean(gl.getExtension('OES_texture_float_linear'));
  const halfFloatLinear = Boolean(gl.getExtension('OES_texture_half_float_linear'));

  return {
    gl,
    caps: {
      ok: true,
      renderer,
      maxTextureSize: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)),
      max3DTextureSize: Number(gl.getParameter(gl.MAX_3D_TEXTURE_SIZE)),
      colorBufferFloat,
      colorBufferHalfFloat,
      floatLinear,
      halfFloatLinear,
    },
  };
}

export function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create WebGL2 shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(`Shader compile error:\n${log}`);
  }
  return shader;
}

export function createProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('Failed to create WebGL2 program');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || 'Unknown link error';
    gl.deleteProgram(program);
    throw new Error(`Program link error:\n${log}`);
  }
  return program;
}

export const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID & 1) << 2, (gl_VertexID & 2) << 1) - 1.0;
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export function createRenderTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number = gl.LINEAR,
): { fbo: WebGLFramebuffer; tex: WebGLTexture; width: number; height: number } {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);

  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    throw new Error(`Framebuffer incomplete: 0x${status.toString(16)}`);
  }
  return { fbo, tex, width, height };
}

export function renderFallbackNotice(
  container: HTMLElement,
  title: string,
  detail: string,
  onBack: () => void,
): void {
  const div = document.createElement('div');
  div.style.cssText =
    'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;background:#141413;color:#ece9e0;font-family:system-ui,sans-serif;gap:1rem;';
  div.innerHTML = `<h2 style="margin:0;font-size:1.3rem;font-weight:500;">${title}</h2><p style="margin:0;max-width:440px;opacity:0.78;line-height:1.6;">${detail}</p>`;
  const btn = document.createElement('button');
  btn.textContent = '返回展厅';
  btn.style.cssText =
    'padding:0.6rem 1.2rem;border:1px solid rgba(255,255,255,0.28);background:transparent;color:inherit;cursor:pointer;';
  btn.addEventListener('click', onBack);
  div.appendChild(btn);
  container.appendChild(div);
}
