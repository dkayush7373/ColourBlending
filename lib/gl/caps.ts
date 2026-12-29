import { pass } from "./pass";
import { target } from "./targets";
export function supported(gl: WebGL2RenderingContext) {
  if (
    !gl.getExtension("EXT_color_buffer_float") &&
    !gl.getExtension("EXT_color_buffer_half_float")
  )
    return false;
  try {
    const probe = target(gl, 4);
    try {
      const draw = pass(
        gl,
        `#version 300 es
 precision highp float;
 out vec4 color;void main(){color=vec4(1.);}`,
      );
      try {
        draw.use(null, probe.fb, 4);
        draw.draw();
        return (
          gl.getError() === gl.NO_ERROR &&
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
        );
      } finally {
        draw.dispose();
      }
    } finally {
      probe.dispose();
    }
  } catch {
    return false;
  }
}
