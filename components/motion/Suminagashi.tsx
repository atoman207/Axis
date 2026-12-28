"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Two passes of domain warping give the marbled flow; its contour lines become the ink rings.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform vec3 ink;
uniform vec3 tint;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float flow(vec2 p) { return noise(p) * 0.65 + noise(p * 2.03 + 7.1) * 0.35; }

void main() {
  vec2 uv = gl_FragCoord.xy / size.y;
  vec2 p = uv * vec2(1.15, 1.7);
  float t = time * 0.035;
  vec2 q = vec2(flow(p + t), flow(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(flow(p + 2.4 * q + vec2(1.7, 9.2) + t * 0.6), flow(p + 2.4 * q + vec2(8.3, 2.8)));
  float field = flow(p + 2.6 * r);

  float rings = field * 26.0;
  float width = fwidth(rings);
  float line = 1.0 - smoothstep(width * 0.6, width * 1.7, abs(fract(rings) - 0.5));
  // lines thin out where they crowd together, as ink does on water
  line *= smoothstep(0.75, 0.12, width) * (0.35 + 0.65 * smoothstep(0.25, 0.75, q.x));

  float pool = smoothstep(0.55, 0.85, r.x) * 0.5;
  color = vec4(mix(ink, tint, clamp(line * 0.6 + pool * 0.12, 0.0, 1.0)), 1.0);
}`;

const FRAME_MS = 1000 / 30;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

type Color = [number, number, number];

type Props = {
  className?: string;
  /** Ground and line colours, 0–1 RGB. */
  ink?: Color;
  tint?: Color;
};

/**
 * Suminagashi — ink marbling that keeps drifting, drawn on the GPU. Runs only while on
 * screen, at a reduced resolution and 30fps. Reduced motion shows one still pattern, and
 * without WebGL the parent's flat colour simply shows through.
 */
export default function Suminagashi({
  className = "",
  ink = [0.067, 0.071, 0.082],
  tint = [0.42, 0.52, 0.98],
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const colors = JSON.stringify([ink, tint]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    // one triangle that covers the whole canvas
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const [inkColor, tintColor] = JSON.parse(colors) as [Color, Color];
    gl.uniform3fv(gl.getUniformLocation(program, "ink"), inkColor);
    gl.uniform3fv(gl.getUniformLocation(program, "tint"), tintColor);
    const sizeAt = gl.getUniformLocation(program, "size");
    const timeAt = gl.getUniformLocation(program, "time");

    const still = prefersReducedMotion();
    let frame = 0;
    let last = 0;
    let elapsed = 40;
    let visible = false;

    const draw = () => {
      gl.uniform1f(timeAt, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(sizeAt, canvas.width, canvas.height);
      draw();
      canvas.dataset.ready = "";
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      elapsed += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw();
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && !still) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, [colors]);

  return <canvas ref={ref} aria-hidden className={`suminagashi absolute inset-0 h-full w-full ${className}`} />;
}
