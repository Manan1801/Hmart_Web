/**
 * Illustrated artwork for catalog categories.
 *
 * Every category gets a branded gradient and a line illustration, so the
 * storefront always has a picture to show, even before an admin uploads real
 * photos. When a category or product has its own image, that image wins and
 * this artwork is only the fallback.
 */

import { useId } from "react";

type Visual = {
  from: string;
  to: string;
  /** SVG path data drawn on a 24×24 grid with round strokes. */
  icon: string;
};

const ICONS = {
  bucket:
    "M5 9h14l-1.5 11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z M5 9a7 5 0 0 1 14 0 M9 13h6",
  spray:
    "M9 3h5v3H9z M14 4h3l2 2 M10 6v2 M13 6v2 M8 10a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z M10.5 14h2",
  broom:
    "M17 2l-4.5 10 M8 12h8.5l2 9H6z M9.5 16v5 M12.5 16v5 M15.5 16v5",
  bin: "M4 7h16 M9 7V4h6v3 M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13 M10 11v6 M14 11v6",
  mask: "M4 9c3-1 5-2 8-2s5 1 8 2v4c0 3-4 6-8 6s-8-3-8-6z M4 10H2.5 M20 10h1.5 M8 11h8 M8 14h8",
  books: "M3 20h18 M5 20V8h4v12 M9 20V5h4v15 M14.5 19.5l2.2-11.8 3.9.7-2.2 11.8z",
  pen: "M16.5 3.5l4 4L8 20H4v-4z M14 6l4 4 M3 21h18",
  notebook:
    "M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z M6 3v18 M9 7h6 M9 11h6 M4 7h2 M4 12h2 M4 17h2",
  clip: "M15.5 7.5v8a3.5 3.5 0 0 1-7 0V6a2.5 2.5 0 0 1 5 0v9a1 1 0 0 1-2 0V8",
  pencilCup:
    "M6 10h12l-1 10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z M8 10V5l1.5-2L11 5v5 M13 10V4h3v6",
  palette:
    "M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z M7.5 11h.01 M9.5 7h.01 M14.5 7h.01",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4",
  hardHat: "M3 18h18 M4 18v-3a8 8 0 0 1 16 0v3 M10 7V5h4v2 M12 7v6",
  extinguisher:
    "M9 8h6v12a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z M10 8V5h4v3 M14 5h3l2 2 M11 13h2",
  cone: "M10 3h4l5 16H5z M8.2 9h7.6 M7 14h10 M3 21h18",
  lock: "M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2",
  cup: "M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 11h1.5a2.5 2.5 0 0 1 0 5H16 M8 3c0 1.5 1 1.5 1 3 M12 3c0 1.5 1 1.5 1 3",
  glass: "M7 5h10l-1.5 15a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1z M7.5 10h9 M13 5l2-3h2",
  cookie:
    "M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3z M8 10h.01 M10 15h.01 M15 15h.01 M12 12h.01",
  football:
    "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 8l3 2.2-1.1 3.6h-3.8L9 10.2z M12 8V3.5 M15 10.2l4-1.5 M13.9 13.8l2.4 3.6 M10.1 13.8l-2.4 3.6 M9 10.2l-4-1.5",
  basketball:
    "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M3 12h18 M12 3v18 M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8 M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8",
  dumbbell: "M6.5 7v10 M17.5 7v10 M3.5 9.5v5 M20.5 9.5v5 M6.5 12h11",
  helmet: "M3 15a9 8 0 0 1 18 0 M3 15h18 M12 7v8 M7 15v4h10v-4",
  shirt: "M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z",
  bag: "M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z M9 8V6a3 3 0 0 1 6 0v2",
} as const;

const VISUALS: Record<string, Visual> = {
  // Housekeeping
  housekeeping: { from: "#0f766e", to: "#06b6d4", icon: ICONS.bucket },
  "cleaning-chemicals": { from: "#0e7490", to: "#22d3ee", icon: ICONS.spray },
  "cleaning-tools": { from: "#115e59", to: "#2dd4bf", icon: ICONS.broom },
  "waste-management": { from: "#334155", to: "#14b8a6", icon: ICONS.bin },
  "housekeeping-ppe": { from: "#155e75", to: "#67e8f9", icon: ICONS.mask },
  // Stationery
  stationery: { from: "#4338ca", to: "#a78bfa", icon: ICONS.books },
  "writing-tools": { from: "#3730a3", to: "#818cf8", icon: ICONS.pen },
  "paper-products": { from: "#5b21b6", to: "#c4b5fd", icon: ICONS.notebook },
  "office-supplies": { from: "#1e40af", to: "#60a5fa", icon: ICONS.clip },
  "desk-accessories": { from: "#6d28d9", to: "#f0abfc", icon: ICONS.pencilCup },
  "art-supplies": { from: "#be185d", to: "#fbbf24", icon: ICONS.palette },
  // Safety
  safety: { from: "#c2410c", to: "#fbbf24", icon: ICONS.shield },
  "personal-protective-equipment": { from: "#b45309", to: "#fde047", icon: ICONS.hardHat },
  "industrial-safety": { from: "#b91c1c", to: "#fb923c", icon: ICONS.extinguisher },
  "road-safety": { from: "#ea580c", to: "#facc15", icon: ICONS.cone },
  // Security
  security: { from: "#0f172a", to: "#3b82f6", icon: ICONS.lock },
  // Office pantry
  "office-pantry": { from: "#78350f", to: "#f59e0b", icon: ICONS.cup },
  beverages: { from: "#9a3412", to: "#fdba74", icon: ICONS.glass },
  snacks: { from: "#a16207", to: "#fde68a", icon: ICONS.cookie },
  // Sports
  sports: { from: "#15803d", to: "#a3e635", icon: ICONS.football },
  "team-sports": { from: "#c2410c", to: "#f97316", icon: ICONS.basketball },
  fitness: { from: "#065f46", to: "#34d399", icon: ICONS.dumbbell },
  "protective-gear": { from: "#1e3a8a", to: "#22c55e", icon: ICONS.helmet },
  "sports-apparel": { from: "#9f1239", to: "#fb7185", icon: ICONS.shirt },
};

const FALLBACK: Visual = { from: "#166534", to: "#4ade80", icon: ICONS.bag };

// Category names whose slugified form differs from their catalog slug.
const NAME_ALIASES: Record<string, string> = {
  "cleaning-chemicals-solutions": "cleaning-chemicals",
  "cleaning-tools-equipment": "cleaning-tools",
};

function slugify(value: string) {
  return value.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Keywords let new categories created in the admin still get a fitting picture.
const KEYWORDS: Array<[RegExp, string]> = [
  [/writ|\bpens?\b|pencil|marker|highlighter/, "writing-tools"],
  [/\bmops?\b|broom|brush|cleaning tool/, "cleaning-tools"],
  [/clean|chemical|sanit|disinfect|detergent/, "cleaning-chemicals"],
  [/waste|garbage|\bbins?\b|trash/, "waste-management"],
  [/glove|mask|\bppe\b/, "housekeeping-ppe"],
  [/paper|notebook|envelope/, "paper-products"],
  [/office|stapl|folder/, "office-supplies"],
  [/desk/, "desk-accessories"],
  [/\bart\b|paint|craft|colou?r/, "art-supplies"],
  [/sport|\bball\b|cricket|game|\bteam\b/, "team-sports"],
  [/protective gear|pads?\b/, "protective-gear"],
  [/helmet|hard hat|goggle|protect/, "personal-protective-equipment"],
  [/fire|industr/, "industrial-safety"],
  [/road|traffic|\bcones?\b/, "road-safety"],
  [/safety/, "safety"],
  [/secur|cctv|\blocks?\b|camera|alarm/, "security"],
  [/\btea\b|coffee|drink|beverage|juice|water/, "beverages"],
  [/snack|biscuit|chips|food|grocer/, "snacks"],
  [/pantry|kitchen/, "office-pantry"],
  [/fitness|\bgym\b|yoga|dumbbell/, "fitness"],
  [/apparel|jersey|shoe/, "sports-apparel"],
  [/house|home/, "housekeeping"],
];

export function getCategoryVisual(slug: string | null | undefined, name?: string | null): Visual {
  if (slug && VISUALS[slug]) return VISUALS[slug];

  if (name) {
    const fromName = NAME_ALIASES[slugify(name)] ?? slugify(name);
    if (VISUALS[fromName]) return VISUALS[fromName];
  }

  const haystack = `${slug ?? ""} ${name ?? ""}`.toLowerCase();
  for (const [pattern, key] of KEYWORDS) {
    if (pattern.test(haystack)) return VISUALS[key];
  }

  return FALLBACK;
}

export function CategoryArt({
  slug,
  name,
  className = "",
  variant = "banner",
}: {
  slug: string | null | undefined;
  name?: string | null;
  className?: string;
  /** "banner" for category tiles, "square" for product images, "wide" for page headers. */
  variant?: "banner" | "square" | "wide";
}) {
  const visual = getCategoryVisual(slug, name);
  // Unique per instance: the same artwork can appear several times on a page
  // (some copies inside hidden menus), and shared gradient ids break painting.
  const id = `ca${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const isSquare = variant === "square";
  const width = isSquare ? 300 : variant === "wide" ? 1200 : 400;
  const height = 300;
  const iconSize = isSquare ? 132 : variant === "wide" ? 160 : 150;
  const iconX = isSquare
    ? (width - iconSize) / 2
    : width - iconSize - (variant === "wide" ? 140 : 46);
  const iconY = (height - iconSize) / 2;
  const scale = iconSize / 24;

  return (
    <svg
      aria-hidden="true"
      className={className}
      preserveAspectRatio={variant === "wide" ? "xMaxYMid slice" : "xMidYMid slice"}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={visual.from} />
          <stop offset="100%" stopColor={visual.to} />
        </linearGradient>
        <pattern height="22" id={`${id}-dots`} patternUnits="userSpaceOnUse" width="22">
          <circle cx="2" cy="2" fill="white" fillOpacity="0.14" r="1.4" />
        </pattern>
      </defs>

      <rect fill={`url(#${id}-bg)`} height={height} width={width} />
      <rect fill={`url(#${id}-dots)`} height={height} width={width} />

      {/* Soft decorative shapes */}
      <circle cx={width * 0.12} cy={height * 0.95} fill="white" fillOpacity="0.08" r="110" />
      <circle cx={width * 0.95} cy={height * 0.02} fill="white" fillOpacity="0.10" r="90" />
      <circle
        cx={iconX + iconSize / 2}
        cy={iconY + iconSize / 2}
        fill="white"
        fillOpacity="0.16"
        r={iconSize * 0.72}
      />
      <circle
        cx={iconX + iconSize / 2}
        cy={iconY + iconSize / 2}
        fill="none"
        r={iconSize * 0.86}
        stroke="white"
        strokeDasharray="4 10"
        strokeOpacity="0.35"
        strokeWidth="2"
      />

      {/* Shadowed illustration */}
      <g
        fill="none"
        opacity="0.25"
        stroke="#000"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        transform={`translate(${iconX + 5} ${iconY + 7}) scale(${scale})`}
      >
        <path d={visual.icon} />
      </g>
      <g
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        transform={`translate(${iconX} ${iconY}) scale(${scale})`}
      >
        <path d={visual.icon} />
      </g>
    </svg>
  );
}
