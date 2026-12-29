import { supported } from "./caps";
export function context(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    preserveDrawingBuffer: true,
  });
  if (!gl || !supported(gl)) throw new Error("WebGL2");
  return gl;
}
export function watch(
  canvas: HTMLCanvasElement,
  lost: () => void,
  restore: () => void,
) {
  const stop = (e: Event) => {
    e.preventDefault();
    lost();
  };
  canvas.addEventListener("webglcontextlost", stop);
  canvas.addEventListener("webglcontextrestored", restore);
  return () => {
    canvas.removeEventListener("webglcontextlost", stop);
    canvas.removeEventListener("webglcontextrestored", restore);
  };
}
