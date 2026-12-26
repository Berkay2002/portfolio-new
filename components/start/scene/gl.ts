// The few WebGL2 helpers the page needs, so there is no library to load.
export type Program = { p: WebGLProgram; u: Record<string, [WebGLUniformLocation, number]> }
export type Value = number | WebGLTexture | ArrayLike<number>
export type Values = Record<string, Value>
type GL = WebGL2RenderingContext

export function context(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  return gl
}

export function program(gl: GL, vs: string, fs: string): Program {
  const p = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src)
    gl.compileShader(s)
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  return { p, u: {} }
}

// Asked later, so the browser can compile all programs at the same time in the background.
export function ready(gl: GL, { p, u }: Program) {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'The program could not be linked')
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name, type } = gl.getActiveUniform(p, i)!
    u[name] = [gl.getUniformLocation(p, name)!, type]
  }
}

// Binds the program and sets uniforms by type. Textures are bound in the order they are given.
export function bind(gl: GL, prog: Program, values: Values) {
  gl.useProgram(prog.p)
  let unit = 0
  for (const k in values) {
    const hit = prog.u[k]
    if (!hit) continue
    const [loc, type] = hit, v = values[k]!
    if (type === gl.SAMPLER_2D) {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, v as WebGLTexture)
      gl.uniform1i(loc, unit++)
    } else if (type === gl.FLOAT) gl.uniform1f(loc, v as number)
    else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v as Float32Array)
    else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, v as Float32Array)
    else if (type === gl.FLOAT_VEC4) gl.uniform4fv(loc, v as Float32Array)
    else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, v as Float32Array)
  }
}

export function texture(gl: GL, min: number = gl.LINEAR) {
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return t
}

// A picture to draw a scene into, with smooth edges (4x) and, when asked, depth and smaller copies.
export function target(gl: GL, { depth = false, mips = false } = {}) {
  const tex = texture(gl, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
  const msaa = gl.createFramebuffer(), flat = gl.createFramebuffer(), color = gl.createRenderbuffer(), z = depth ? gl.createRenderbuffer() : null
  let w = 0, h = 0
  return {
    tex,
    begin(W: number, H: number) {
      if (W !== w || H !== h) {
        w = W; h = H
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, flat)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
        gl.bindFramebuffer(gl.FRAMEBUFFER, msaa)
        gl.bindRenderbuffer(gl.RENDERBUFFER, color)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.RGBA8, w, h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color)
        if (z) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, z)
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.DEPTH_COMPONENT24, w, h)
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z)
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, msaa)
      gl.viewport(0, 0, w, h)
    },
    end() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat)
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, z ? [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT] : [gl.COLOR_ATTACHMENT0])
      if (mips) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D) }
    },
  }
}

// 4x4 matrices, column by column.
export const mul = (a: Float32Array, b: Float32Array) => {
  const c = new Float32Array(16)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) c[i * 4 + j]! += a[k * 4 + j]! * b[i * 4 + k]!
  return c
}
export const move = (x: number, y: number, z: number) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])
export const turn = (axis: 'x' | 'y' | 'z', a: number) => {
  const c = Math.cos(a), s = Math.sin(a)
  return new Float32Array(axis === 'x' ? [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] : axis === 'y' ? [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] : [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
}
