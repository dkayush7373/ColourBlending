// @vitest-environment node
import { it, expect } from "vitest";
import { half } from "../../lib/gl/readback";
import { Clock } from "../../lib/paint/clock";
it("decodes half precision floats", () => {
  expect(half(0x3c00)).toBe(1);
  expect(half(0xc000)).toBe(-2);
  expect(half(1)).toBe(2 ** -24);
  expect(half(0)).toBe(0);
});
it("runs 60 physics steps at 120 Hz with a catch-up cap", () => {
  let n = 0;
  const clock = new Clock();
  for (let i = 0; i < 120; i++) clock.advance(1 / 120, () => n++);
  expect(n).toBe(60);
  clock.advance(1, () => n++);
  expect(n).toBe(63);
});
import { AdaptiveQuality } from "../../lib/paint/clock";
it("reduces the grid only after 30 slow frames, never below 128", () => {
  const a = new AdaptiveQuality();
  let size = 256;
  for (let i = 0; i < 29; i++) size = a.observe(15, size);
  expect(size).toBe(256);
  expect((size = a.observe(15, size))).toBe(192);
  for (let i = 0; i < 30; i++) size = a.observe(15, size);
  expect(size).toBe(160);
  for (let i = 0; i < 90; i++) size = a.observe(15, size);
  expect(size).toBe(128);
});

import { vi } from "vitest";
import { supported } from "../../lib/gl/caps";
import { Readback } from "../../lib/gl/readback";

// Simulate failures at each allocation boundary. Browser QA covers real shader compilation.
function probe() {
  const gl = {
    getExtension: vi.fn(() => ({})),
    createTexture: vi.fn(() => ({})),
    createFramebuffer: vi.fn(() => ({})),
    bindTexture: vi.fn(),
    bindFramebuffer: vi.fn(),
    texStorage2D: vi.fn(),
    texParameteri: vi.fn(),
    framebufferTexture2D: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    FRAMEBUFFER_COMPLETE: "complete",
    checkFramebufferStatus: vi.fn(() => "complete"),
    deleteFramebuffer: vi.fn(),
    deleteTexture: vi.fn(),
    createProgram: vi.fn(() => ({})),
    deleteProgram: vi.fn(),
    createShader: vi.fn(() => ({})),
    deleteShader: vi.fn(),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    getShaderInfoLog: vi.fn(() => "compile failure"),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    LINK_STATUS: "linked",
    getProgramParameter: vi.fn(
      (_: unknown, param: string) => param === "linked",
    ),
    viewport: vi.fn(),
    useProgram: vi.fn(),
    drawArrays: vi.fn(),
    NO_ERROR: "ok",
    getError: vi.fn(() => "ok"),
  };
  return { gl, context: gl as unknown as WebGL2RenderingContext };
}
it.each(["ok", "incomplete", "compile failure"])(
  "releases the probe resources after %s",
  (outcome) => {
    const { gl, context } = probe();
    if (outcome === "incomplete")
      gl.checkFramebufferStatus.mockReturnValue("incomplete");
    if (outcome === "compile failure")
      gl.getShaderParameter.mockReturnValue(false);
    expect(supported(context)).toBe(outcome === "ok");
    expect(gl.deleteFramebuffer).toHaveBeenCalledWith(
      gl.createFramebuffer.mock.results[0]!.value,
    );
    expect(gl.deleteTexture).toHaveBeenCalledWith(
      gl.createTexture.mock.results[0]!.value,
    );
    expect(gl.deleteShader.mock.calls.length).toBe(
      gl.createShader.mock.calls.length,
    );
    expect(gl.deleteProgram.mock.calls.length).toBe(
      gl.createProgram.mock.calls.length,
    );
    expect(gl.drawArrays).toHaveBeenCalledTimes(outcome === "ok" ? 1 : 0);
  },
);
it("requests one readback at a time and computes spread over opaque cells", () => {
  const gl = {
    FLOAT: "float",
    getParameter: () => "float",
    createBuffer: () => ({}),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    readPixels: vi.fn(),
    fenceSync: () => ({}),
    flush: vi.fn(),
    clientWaitSync: () => "ready",
    deleteSync: vi.fn(),
    deleteBuffer: vi.fn(),
    NO_ERROR: "ok",
    getError: () => "ok",
    getBufferSubData: vi.fn(
      (_: unknown, offset: number, buffer: Float32Array) =>
        buffer.set([0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0], offset),
    ),
  };
  const r = new Readback(),
    context = gl as unknown as WebGL2RenderingContext;
  r.init(context);
  r.request(context);
  r.request(context);
  expect(gl.readPixels).toHaveBeenCalledOnce();
  expect(r.read(context)).toBeCloseTo(50, 3);
  expect(r.pending).toBe(false);
  r.request(context);
  r.dispose(context);
  expect(gl.deleteSync).toHaveBeenCalledTimes(2);
  expect(gl.deleteBuffer).toHaveBeenCalledOnce();
});
