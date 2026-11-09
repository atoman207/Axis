"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/PreferencesProvider";
import { prefersReducedMotion } from "@/lib/motion";
import type { Theme } from "@/lib/preferences/config";

type NetNode = { x: number; y: number; r: number; layer: number; out: number[] };
type Signal = { from: number; to: number; t: number; duration: number };
type Flash = { node: number; age: number };

type Palette = {
  /** Connection lines. */
  line: string;
  /** Node ring and centre dot. */
  ring: string;
  core: string;
  /** Node face — the page colour, so lines stop at the ring. */
  face: string;
  /** "r, g, b" of a travelling signal and of a node it reaches. */
  signal: string;
  lit: string;
};

// Navy #0B1220 · blue #2563EB · white #F7F9FC. Lines stay faint so text keeps its contrast.
const PALETTES: Record<Theme, Palette> = {
  light: {
    line: "rgba(37, 99, 235, 0.09)",
    ring: "rgba(37, 99, 235, 0.3)",
    core: "rgba(37, 99, 235, 0.4)",
    face: "#f7f9fc",
    signal: "37, 99, 235",
    lit: "37, 99, 235",
  },
  space: {
    line: "rgba(96, 140, 230, 0.13)",
    ring: "rgba(148, 178, 236, 0.32)",
    core: "rgba(247, 249, 252, 0.42)",
    face: "#0b1220",
    signal: "247, 249, 252",
    lit: "96, 150, 245",
  },
};

/** The sheet is taller than the screen and slides up a little as the page scrolls. */
const SHEET_EXTRA = 0.15;
const FLASH_S = 0.9;
/** Fraction of a connection lit behind a moving signal. */
const TAIL = 0.24;

/** Small seeded PRNG, so the network keeps its shape across resizes and theme switches. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeInOut = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/** A layered, feed-forward network laid across the sheet: columns of nodes, each wired to its nearest neighbours in the next column. */
function buildNetwork(width: number, height: number) {
  const rand = random(20251109);
  const layers = clamp(Math.round(width / 220), 4, 8);
  const marginX = width * 0.06;
  const stepX = (width - marginX * 2) / (layers - 1);
  const perLayer = clamp(Math.round(height / 160), 4, 8);

  const nodes: NetNode[] = [];
  const columns: number[][] = [];
  for (let layer = 0; layer < layers; layer++) {
    const count = clamp(perLayer + Math.round((rand() - 0.5) * 3), 3, 9);
    const stepY = (height * 0.88) / count;
    const column: number[] = [];
    for (let i = 0; i < count; i++) {
      column.push(nodes.length);
      nodes.push({
        x: marginX + layer * stepX + (rand() - 0.5) * stepX * 0.28,
        y: height * 0.06 + stepY * (i + 0.5) + (rand() - 0.5) * stepY * 0.5,
        r: 2.2 + rand() * 1.6,
        layer,
        out: [],
      });
    }
    columns.push(column);
  }

  for (let layer = 0; layer < layers - 1; layer++) {
    const next = columns[layer + 1];
    const fed = new Set<number>();
    for (const index of columns[layer]) {
      const node = nodes[index];
      const nearest = [...next].sort((a, b) => Math.abs(nodes[a].y - node.y) - Math.abs(nodes[b].y - node.y));
      const links = 2 + Math.floor(rand() * 2);
      node.out = nearest.slice(0, links);
      node.out.forEach((target) => fed.add(target));
    }
    // every node is reached by at least one connection
    for (const target of next) {
      if (fed.has(target)) continue;
      const nearest = [...columns[layer]].sort((a, b) => Math.abs(nodes[a].y - nodes[target].y) - Math.abs(nodes[b].y - nodes[target].y))[0];
      nodes[nearest].out.push(target);
    }
  }

  return { nodes, layers };
}

/**
 * Site-wide backdrop: an AI neural network of nodes and connections, with signals
 * passing calmly from layer to layer. Two 2D canvases — the network is drawn once,
 * only the few moving signals are redrawn each frame (about 30fps on touch devices).
 * Reduced motion keeps the still network.
 */
export default function NeuralBackdrop() {
  const { theme } = useTheme();
  const sheetRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    const baseCanvas = baseRef.current;
    const liveCanvas = liveRef.current;
    const base = baseCanvas?.getContext("2d");
    const live = liveCanvas?.getContext("2d");
    if (!sheet || !baseCanvas || !liveCanvas || !base || !live) return;

    const palette = PALETTES[theme];
    const still = prefersReducedMotion();
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const maxSignals = touch ? 4 : 7;
    const frameGap = touch ? 1000 / 30 : 0;

    let width = 0;
    let height = 0;
    let network = buildNetwork(1, 1);
    let signals: Signal[] = [];
    let flashes: Flash[] = [];
    let frame = 0;
    let scrollFrame = 0;
    let previous = 0;
    let lastDraw = 0;
    let spawnIn = 0.4;

    const size = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawNetwork = () => {
      base.clearRect(0, 0, width, height);
      base.lineWidth = 1;
      base.strokeStyle = palette.line;
      base.beginPath();
      for (const node of network.nodes) {
        for (const target of node.out) {
          base.moveTo(node.x, node.y);
          base.lineTo(network.nodes[target].x, network.nodes[target].y);
        }
      }
      base.stroke();

      for (const node of network.nodes) {
        base.beginPath();
        base.arc(node.x, node.y, node.r + 2, 0, Math.PI * 2);
        base.fillStyle = palette.face;
        base.fill();
        base.lineWidth = 1;
        base.strokeStyle = palette.ring;
        base.stroke();
        base.beginPath();
        base.arc(node.x, node.y, node.r * 0.45, 0, Math.PI * 2);
        base.fillStyle = palette.core;
        base.fill();
      }
    };

    const layout = () => {
      const rect = sheet.getBoundingClientRect();
      // only rebuild for a real size change — phones resize the viewport while scrolling
      if (Math.abs(rect.width - width) < 1 && Math.abs(rect.height - height) < 1) return;
      width = rect.width;
      height = rect.height;
      size(baseCanvas, base);
      size(liveCanvas, live);
      network = buildNetwork(width, height);
      signals = [];
      flashes = [];
      drawNetwork();
      baseCanvas.dataset.ready = "true";
    };

    /** Start a signal at a node in the first half of the network and send it along one of its connections. */
    const spawn = () => {
      const { nodes, layers } = network;
      const starts = nodes.map((_, i) => i).filter((i) => nodes[i].layer < Math.max(1, layers - 2));
      const from = starts[Math.floor(Math.random() * starts.length)];
      send(from);
    };

    const send = (from: number) => {
      const node = network.nodes[from];
      if (node.out.length === 0) return;
      const to = node.out[Math.floor(Math.random() * node.out.length)];
      const target = network.nodes[to];
      const length = Math.hypot(target.x - node.x, target.y - node.y);
      signals.push({ from, to, t: 0, duration: clamp(length / 120, 1.4, 2.8) });
    };

    const drawSignals = () => {
      live.clearRect(0, 0, width, height);

      for (const flash of flashes) {
        const node = network.nodes[flash.node];
        const k = flash.age / FLASH_S;
        live.beginPath();
        live.arc(node.x, node.y, node.r + 2 + k * 7, 0, Math.PI * 2);
        live.lineWidth = 1;
        live.strokeStyle = `rgba(${palette.lit}, ${0.45 * (1 - k)})`;
        live.stroke();
        live.beginPath();
        live.arc(node.x, node.y, node.r * 0.6, 0, Math.PI * 2);
        live.fillStyle = `rgba(${palette.lit}, ${0.75 * (1 - k)})`;
        live.fill();
      }

      for (const signal of signals) {
        const a = network.nodes[signal.from];
        const b = network.nodes[signal.to];
        const p = easeInOut(signal.t);
        const tail = Math.max(0, p - TAIL);
        const x = a.x + (b.x - a.x) * p;
        const y = a.y + (b.y - a.y) * p;
        const tx = a.x + (b.x - a.x) * tail;
        const ty = a.y + (b.y - a.y) * tail;

        // the stretch of connection the data has just crossed
        const gradient = live.createLinearGradient(tx, ty, x, y);
        gradient.addColorStop(0, `rgba(${palette.signal}, 0)`);
        gradient.addColorStop(1, `rgba(${palette.signal}, 0.5)`);
        live.strokeStyle = gradient;
        live.lineWidth = 1.25;
        live.beginPath();
        live.moveTo(tx, ty);
        live.lineTo(x, y);
        live.stroke();

        live.beginPath();
        live.arc(x, y, 2, 0, Math.PI * 2);
        live.fillStyle = `rgba(${palette.signal}, 0.9)`;
        live.fill();
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (frameGap && now - lastDraw < frameGap) return;
      lastDraw = now;
      const dt = Math.min((now - previous) / 1000, 0.1);
      previous = now;

      spawnIn -= dt;
      if (spawnIn <= 0 && signals.length < maxSignals) {
        spawn();
        spawnIn = 0.5 + Math.random() * 0.9;
      }

      const arrived: Signal[] = [];
      for (const signal of signals) {
        signal.t += dt / signal.duration;
        if (signal.t >= 1) arrived.push(signal);
      }
      if (arrived.length > 0) {
        signals = signals.filter((signal) => signal.t < 1);
        for (const signal of arrived) {
          flashes.push({ node: signal.to, age: 0 });
          // most signals carry on through the next layer; some settle here
          if (Math.random() < 0.8) send(signal.to);
        }
      }

      for (const flash of flashes) flash.age += dt;
      flashes = flashes.filter((flash) => flash.age < FLASH_S);

      drawSignals();
    };

    // the sheet drifts up by its extra height over the length of the page
    const placeSheet = () => {
      scrollFrame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
      sheet.style.transform = `translate3d(0, ${(-progress * height * (SHEET_EXTRA / (1 + SHEET_EXTRA))).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(placeSheet);
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(sheet);

    if (!still) {
      placeSheet();
      window.addEventListener("scroll", onScroll, { passive: true });
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      live.clearRect(0, 0, width, height);
    };
  }, [theme]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div ref={sheetRef} className="neural-sheet absolute inset-x-0 top-0 will-change-transform">
        <canvas ref={baseRef} className="neural-canvas absolute inset-0 h-full w-full" />
        <canvas ref={liveRef} className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
