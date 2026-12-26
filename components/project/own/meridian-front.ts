import type { Film } from "./meridian-film";

type Box = { x: number; y: number; w: number; h: number };
const VERTEX = "attribute vec2 p;varying vec2 u;uniform vec4 b;void main(){u=p;vec2 q=b.xy+p*b.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}";
const FRAGMENT = "precision highp float;varying vec2 u;uniform sampler2D f,m;void main(){float a=clamp((texture2D(m,u).r-.03)*1.07,0.,1.);gl_FragColor=vec4(texture2D(f,u).rgb*a,a);}";

// What stands in front of the name: the film's own picture once more, cut out by the matte that belongs to it.
export function front(c: HTMLCanvasElement) {
  const gl = c.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return undefined;
  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); // the only one
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const i of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, x);
  }
  gl.uniform1i(gl.getUniformLocation(program, "m"), 1);
  const where = gl.getUniformLocation(program, "b");
  let empty = true;
  return {
    clear() {
      if (empty) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      empty = true;
    },
    draw(picture: ImageBitmap, mattes: Film, k: number, box: Box, W: number, H: number) {
      const m = mattes.get(k);
      if (!m) return false;
      gl.viewport(0, 0, c.width, c.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(where, box.x / W, box.y / H, box.w / W, box.h / H);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      empty = false;
      return true;
    },
  };
}
