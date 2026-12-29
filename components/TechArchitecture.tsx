"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import OpenAIMark from "@/components/OpenAIMark";
import { useI18n } from "@/components/PreferencesProvider";
import { useGsap } from "@/lib/gsap";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import { devicon, japanIcon, simpleIcon, type TechItem } from "@/lib/tech-icons";
import { useMediaQuery } from "@/lib/use-media-query";

type LayerId = "ai" | "frontend" | "backend" | "database" | "cloud";

type Layer = { id: LayerId; title: string; icon: string; stack: TechItem[] };

/**
 * In reading order (top → bottom, left → right) so keyboard focus follows the picture.
 * Each layer has a Japanese counterpart: clouds, the lantern at the shop front, the daruma that
 * works toward a goal, the castle that holds the ground, and the storehouse.
 */
const LAYERS: Layer[] = [
  {
    id: "cloud",
    title: "Cloud",
    icon: japanIcon("cloud"),
    stack: [
      { name: "AWS", src: devicon("amazonwebservices/amazonwebservices-original-wordmark.svg"), wide: true },
      { name: "Azure", src: devicon("azure/azure-original.svg") },
      { name: "GCP", src: devicon("googlecloud/googlecloud-original.svg") },
      { name: "Docker", src: devicon("docker/docker-original.svg") },
      { name: "Kubernetes", src: devicon("kubernetes/kubernetes-plain.svg") },
      { name: "Terraform", src: devicon("terraform/terraform-original.svg") },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    icon: japanIcon("lantern"),
    stack: [
      { name: "React", src: devicon("react/react-original.svg") },
      { name: "Next.js", src: simpleIcon("nextdotjs", "000000") },
      { name: "TypeScript", src: devicon("typescript/typescript-original.svg") },
      { name: "Vue.js", src: devicon("vuejs/vuejs-original.svg") },
      { name: "Tailwind", src: devicon("tailwindcss/tailwindcss-original.svg") },
    ],
  },
  {
    id: "ai",
    title: "AI",
    icon: japanIcon("daruma"),
    stack: [
      { name: "OpenAI", isOpenAI: true },
      { name: "Claude", src: simpleIcon("anthropic", "D4A27F") },
      { name: "Gemini", src: simpleIcon("googlegemini", "8E75F0") },
      { name: "LangChain", src: simpleIcon("langchain", "1C3C3C") },
      { name: "Python", src: devicon("python/python-original.svg") },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    icon: japanIcon("castle"),
    stack: [
      { name: "Node.js", src: devicon("nodejs/nodejs-original.svg") },
      { name: "FastAPI", src: devicon("fastapi/fastapi-original.svg") },
      { name: "Laravel", src: devicon("laravel/laravel-original.svg") },
      { name: "Go", src: devicon("go/go-original-wordmark.svg"), wide: true },
      { name: "GraphQL", src: devicon("graphql/graphql-plain.svg") },
    ],
  },
  {
    id: "database",
    title: "Database",
    icon: japanIcon("storehouse"),
    stack: [
      { name: "PostgreSQL", src: devicon("postgresql/postgresql-original.svg") },
      { name: "MySQL", src: devicon("mysql/mysql-original.svg") },
      { name: "MongoDB", src: devicon("mongodb/mongodb-original.svg") },
      { name: "Redis", src: devicon("redis/redis-original.svg") },
      { name: "Supabase", src: simpleIcon("supabase", "3FCF8E") },
    ],
  },
];

type Edge = {
  from: LayerId;
  to: LayerId;
  /** Technical name of what travels along the connection. */
  label: string;
  /** Outer ring connections curve around the AI core instead of running through it. */
  ring?: boolean;
  /** Request and response: packets travel both ways. */
  twoWay?: boolean;
  /** Where the label sits along a straight connection, 0 (from) → 1 (to). */
  labelAt?: number;
};

const EDGES: Edge[] = [
  { from: "frontend", to: "ai", label: "Prompt · Stream", twoWay: true },
  { from: "ai", to: "backend", label: "Tools · API", twoWay: true },
  // kept clear of the core's own caption
  { from: "database", to: "ai", label: "RAG · Vector", twoWay: true, labelAt: 0.4 },
  { from: "cloud", to: "ai", label: "GPU · Inference" },
  { from: "cloud", to: "frontend", label: "CDN · Edge", ring: true },
  { from: "cloud", to: "backend", label: "CI/CD", ring: true },
  { from: "backend", to: "database", label: "SQL · Cache", ring: true, twoWay: true },
  { from: "database", to: "frontend", label: "Realtime", ring: true },
];

type Layout = {
  w: number;
  h: number;
  nodes: Record<LayerId, [number, number]>;
  /** How far ring connections bow outward, as a share of their distance from the core. */
  bow: number;
  /** Orbit radius around the core, in viewBox units. */
  coreR: number;
  /** Orb sizes in px: satellites and the AI core. */
  orb: number;
  coreOrb: number;
  labels: boolean;
};

const WIDE: Layout = {
  w: 1000,
  h: 580,
  nodes: { cloud: [500, 80], frontend: [150, 290], ai: [500, 290], backend: [850, 290], database: [500, 488] },
  bow: 0.5,
  coreR: 82,
  orb: 72,
  coreOrb: 104,
  labels: true,
};

const NARROW: Layout = {
  w: 400,
  h: 470,
  nodes: { cloud: [200, 56], frontend: [58, 228], ai: [200, 228], backend: [342, 228], database: [200, 398] },
  bow: 0.42,
  coreR: 52,
  orb: 50,
  coreOrb: 70,
  labels: false,
};

function edgeGeometry(layout: Layout, edge: Edge) {
  const [x1, y1] = layout.nodes[edge.from];
  const [x2, y2] = layout.nodes[edge.to];
  const [cx, cy] = layout.nodes.ai;

  if (!edge.ring) {
    const at = edge.labelAt ?? 0.5;
    const mx = x1 + (x2 - x1) * at;
    const my = y1 + (y2 - y1) * at;
    const horizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1);
    return {
      d: `M${x1} ${y1} L${x2} ${y2}`,
      label: horizontal ? { x: mx, y: my - 12, anchor: "middle" as const } : { x: mx + 14, y: my + 4, anchor: "start" as const },
    };
  }

  // Quadratic curve whose control point is pushed away from the core.
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const qx = mx + (mx - cx) * layout.bow;
  const qy = my + (my - cy) * layout.bow;
  // Point on the curve at t = 0.5, nudged outward for the label.
  const px = 0.25 * x1 + 0.5 * qx + 0.25 * x2;
  const py = 0.25 * y1 + 0.5 * qy + 0.25 * y2;
  const len = Math.hypot(px - cx, py - cy) || 1;
  return {
    d: `M${x1} ${y1} Q${qx} ${qy} ${x2} ${y2}`,
    label: { x: px + ((px - cx) / len) * 16, y: py + ((py - cy) / len) * 16 + 4, anchor: "middle" as const },
  };
}

function StackTile({ tech }: { tech: TechItem }) {
  return (
    <li
      title={tech.name}
      className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f2f3] transition-transform duration-500 ease-out-expo hover:-translate-y-1.5"
    >
      {tech.isOpenAI ? (
        <OpenAIMark size={22} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={tech.src}
          alt={tech.name}
          className={tech.wide ? "h-5 w-8 object-contain" : "h-6 w-6 object-contain"}
          draggable={false}
          loading="lazy"
        />
      )}
    </li>
  );
}

/**
 * Interactive system map: AI at the core, linked to frontend, backend, database and
 * cloud. Connections draw in when the map scrolls into view, then data packets keep
 * flowing along them; hovering, focusing or tapping a layer lights up its links.
 */
export default function TechArchitecture() {
  const { t } = useI18n();
  const copy = t.technology.architecture;
  const wide = useMediaQuery("(min-width: 768px)");
  const layout = wide ? WIDE : NARROW;

  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<LayerId>("ai");
  // Highlighting only while someone is exploring; at rest every connection glows evenly.
  const [engaged, setEngaged] = useState(false);

  const panelId = `${useId()}-panel`;

  useGsap(rootRef, ({ gsap, ScrollTrigger, reduced }) => {
    const root = rootRef.current;
    if (!root) return;

    // Packets only run while the map is on screen.
    ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => root.classList.toggle("is-paused", !self.isActive),
    });

    if (reduced) {
      root.classList.add("is-live");
      return;
    }

    const tl = gsap.timeline({
      scrollTrigger: { trigger: root, start: "top 78%", once: true },
      defaults: { ease: "expo.out" },
    });
    // the core lands, lines are drawn outward, and each layer pops up at the end of its line
    tl.from(".arch-core", { scale: 0, duration: 1.1 })
      .from(".arch-edge-base", { strokeDashoffset: 100, duration: 1.3, stagger: 0.06, ease: "expo.inOut" }, "-=0.8")
      .from(".arch-satellite", { scale: 0, duration: 1, stagger: 0.09, ease: "back.out(1.7)" }, "-=0.9")
      .call(() => root.classList.add("is-live"), [], "-=0.4")
      .from(".arch-edge-label", { opacity: 0, duration: 0.6, stagger: 0.04 }, "<");
  }, []);

  const connected = (id: LayerId) =>
    EDGES.some((edge) => (edge.from === active && edge.to === id) || (edge.to === active && edge.from === id));

  const nodeState = (id: LayerId) => {
    if (!engaged) return id === active ? "active" : "idle";
    if (id === active) return "active";
    return connected(id) ? "near" : "dim";
  };

  const select = (id: LayerId) => {
    setActive(id);
    setEngaged(true);
  };

  const handleLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setEngaged(false);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setEngaged(false);
  };

  const activeLayer = LAYERS.find((layer) => layer.id === active) ?? LAYERS[2];
  const activeCopy = copy.layers[active];

  return (
    <div>
      <div
        ref={rootRef}
        role="group"
        aria-label={copy.diagramLabel}
        onPointerLeave={handleLeave}
        onBlur={handleBlur}
        className="arch relative mx-auto w-full max-w-5xl"
        style={{ aspectRatio: `${layout.w} / ${layout.h}` }}
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${layout.w} ${layout.h}`}
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          {EDGES.map((edge, i) => {
            const { d, label } = edgeGeometry(layout, edge);
            const linked = edge.from === active || edge.to === active;
            const state = !engaged ? "idle" : linked ? "on" : "dim";
            const pace = { "--pulse-dur": `${3 + (i % 4) * 0.45}s`, "--pulse-delay": `${-i * 0.75}s` } as CSSProperties;
            const returnPace = { "--pulse-dur": `${3.4 + (i % 3) * 0.5}s`, "--pulse-delay": `${-i * 0.75 - 1.6}s` } as CSSProperties;

            return (
              <g key={`${edge.from}-${edge.to}`} className="arch-edge" data-state={state}>
                <path className="arch-edge-base" d={d} pathLength={100} />
                <g className="arch-packet" style={pace}>
                  <path className="arch-edge-pulse" d={d} pathLength={100} />
                </g>
                {edge.twoWay && (
                  <g className="arch-packet arch-packet--back" style={returnPace}>
                    <path className="arch-edge-pulse" d={d} pathLength={100} />
                  </g>
                )}
                {layout.labels && (
                  <text className="arch-edge-label" x={label.x} y={label.y} textAnchor={label.anchor}>
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {LAYERS.map((layer) => {
          const [x, y] = layout.nodes[layer.id];
          const isCore = layer.id === "ai";
          const state = nodeState(layer.id);
          const orb = isCore ? layout.coreOrb : layout.orb;

          return (
            <div
              key={layer.id}
              className="absolute z-10 [translate:-50%_calc(var(--orb)/-2)]"
              style={{ left: `${(x / layout.w) * 100}%`, top: `${(y / layout.h) * 100}%`, "--orb": `${orb}px` } as CSSProperties}
            >
              <div className={isCore ? "arch-core" : "arch-satellite"}>
                <button
                  type="button"
                  aria-pressed={active === layer.id}
                  aria-controls={panelId}
                  onClick={() => select(layer.id)}
                  onFocus={() => select(layer.id)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") select(layer.id);
                  }}
                  data-state={state}
                  className={`group/node flex cursor-pointer flex-col items-center gap-2 rounded-card transition-opacity duration-500 data-[state=dim]:opacity-40 ${
                    isCore ? "" : "md:gap-2.5"
                  }`}
                >
                  <span
                    className={`relative flex h-[var(--orb)] w-[var(--orb)] items-center justify-center rounded-full transition-[transform,background-color,color] duration-700 ease-out-expo ${
                      isCore
                        ? "bg-shu-600 text-white group-hover/node:scale-110"
                        : state === "active" && engaged
                          ? "scale-110 bg-sumi text-background"
                          : "bg-surface text-sumi"
                    }`}
                  >
                    {isCore && (
                      <>
                        <span aria-hidden className="arch-halo absolute inset-0 -z-10 rounded-full bg-shu-400" />
                        <span aria-hidden className="arch-halo arch-halo--late absolute inset-0 -z-10 rounded-full bg-shu-400" />
                      </>
                    )}
                    <span
                      aria-hidden
                      className="icon-mask h-1/2 w-1/2"
                      style={{ "--icon": `url(${layer.icon})` } as CSSProperties}
                    />
                  </span>
                  {/* page-coloured backing so connections pass cleanly behind the caption */}
                  <span className="flex flex-col items-center rounded-full bg-background px-3 py-1 leading-tight">
                    <span className="text-[0.8125rem] font-bold text-sumi md:text-base">
                      {layer.title}
                    </span>
                    <span className="mt-0.5 hidden text-[0.8125rem] text-muted md:block">{copy.layers[layer.id].label}</span>
                  </span>
                </button>
              </div>
            </div>
          );
        })}

        {/* The picture is decorative for assistive tech; the connections are listed here instead. */}
        <ul className="sr-only">
          {EDGES.map((edge) => {
            const from = LAYERS.find((layer) => layer.id === edge.from)?.title;
            const to = LAYERS.find((layer) => layer.id === edge.to)?.title;
            return <li key={`${edge.from}-${edge.to}`}>{`${from} → ${to}: ${edge.label}`}</li>;
          })}
        </ul>
      </div>

      <p className="mt-6 text-center text-sm text-muted md:mt-4">{copy.hint}</p>

      <div id={panelId} aria-live="polite" className="mx-auto mt-8 max-w-5xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.8, ease: EASE_OUT } }}
            exit={{ clipPath: "inset(100% 0% 0% 0%)", transition: { duration: 0.3, ease: EASE_IN_OUT } }}
            className="rounded-panel bg-surface p-7 md:p-10"
          >
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
              <div className="min-w-0">
                <p className="font-en text-4xl leading-tight font-medium text-sumi md:text-5xl">{activeLayer.title}</p>
                <h3 className="mt-2 text-lg font-bold text-sumi">{activeCopy.label}</h3>
                <p className="mt-3 max-w-lg text-[0.9375rem] leading-[1.9] text-ink-soft">{activeCopy.description}</p>
              </div>
              <div className="shrink-0">
                <p className="mb-3 text-sm text-muted">{copy.stackLabel}</p>
                <ul className="flex flex-wrap gap-2">
                  {activeLayer.stack.map((tech) => (
                    <StackTile key={tech.name} tech={tech} />
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
