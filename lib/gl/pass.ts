const vertex = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
export function pass(gl: WebGL2RenderingContext, fragment: string) {
  const program = gl.createProgram();
  if (!program) throw new Error("program");
  try {
    for (const type of [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER]) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("shader");
      try {
        gl.shaderSource(shader, type === gl.VERTEX_SHADER ? vertex : fragment);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(shader) ?? "GLSL");
        gl.attachShader(program, shader);
      } finally {
        gl.deleteShader(shader);
      }
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? "link");
  } catch (e) {
    gl.deleteProgram(program);
    throw e;
  }
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  for (
    let i = 0;
    i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    i++
  ) {
    const name = gl.getActiveUniform(program, i)!.name;
    uniforms.set(name.replace("[0]", ""), gl.getUniformLocation(program, name));
  }
  return {
    use(tex: WebGLTexture | null, fb: WebGLFramebuffer | null, n: number) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, n, n);
      gl.useProgram(program);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    },
    u: (key: string) => uniforms.get(key) ?? null,
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    dispose: () => gl.deleteProgram(program),
  };
}
