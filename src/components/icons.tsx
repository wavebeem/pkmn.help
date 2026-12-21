import { createLucideIcon } from "lucide-react";

export {
  // Gender select
  VenusAndMars as IconGender,
  // Tab bar
  Sword as IconOffenseSingle,
  Swords as IconOffenseDual,
  ShieldUser as IconDefenseSolo,
  // Menu nav
  Book as IconPokedex,
  Settings as IconSettings,
  Info as IconAbout,
  // Monster
  Users as IconDefenseTeam,
  Sparkles as IconShiny,
  AudioLines as IconCry,
  // Header
  Menu as IconMenu,
  // Menu
  X as IconClose,
  // Pagination
  ChevronLeft as IconPrevious,
  ChevronsLeft as IconFirst,
  ChevronRight as IconNext,
  ChevronsRight as IconLast,
  // Select
  ChevronDown as IconSelectCaret,
  // Collapsible section
  ChevronDown as IconCaret,
  // Add
  Plus as IconAdd,
  // Back button
  ArrowLeft as IconBack,
  // Search
  Search as IconSearch,
  // Clear text input
  X as IconClear,
  // Copy
  Copy as IconCopy,
  // Reset
  RotateCcw as IconReset,
  // Coverage edit screen
  Upload as IconImport,
  Download as IconExport,
  // Download
  Download as IconDownload,
  // Edit & Remove - team
  Pencil as IconEdit,
  Trash2 as IconRemove,
  // Checkboxes
  Check as IconCheck,
  // Who's that Pokémon?
  Dices as IconRandom,
} from "lucide-react";

const phi = (1 + Math.sqrt(5)) / 2;

// Rotate an angle around the center of two different circles, plotting points
// evenly. This makes the points a star! An inner radius factor of 1 gives the
// "perfect" star, but we want ours to look a little thicker.
function createStarPoints(): Point[] {
  // Center of the viewBox="0 0 24 24"
  const cx = 12;
  const cy = 12;
  // Don't go all the way to the edge of the viewbox
  const radius = 10;
  const innerRadiusFactor = 1.25;
  const innerRadius = (radius / phi ** 2) * innerRadiusFactor;
  return Array.from({ length: 5 * 2 }, (_, i): Point => {
    const r = i % 2 === 0 ? radius : innerRadius;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = (cx + r * Math.cos(angle)).toFixed(2);
    const y = (cy + r * Math.sin(angle)).toFixed(2);
    return [+x, +y];
  });
}

type Point = [number, number];

function points(...coordinates: Point[]): string {
  return coordinates.map((c) => c.join(",")).join(" ");
}

export const IconExtremelyEffective = createLucideIcon(
  "IconExtremelyEffective",
  [
    [
      "polygon",
      {
        points: points(...createStarPoints()),
        fill: "currentColor",
        stroke: "none",
        key: "1",
      },
    ],
  ],
);

function circle(
  cx: number,
  cy: number,
  r: number,
): { cx: string; cy: string; r: string } {
  return {
    cx: String(cx),
    cy: String(cy),
    r: String(r),
  };
}

export const IconSuperEffective = createLucideIcon("IconSuperEffective", [
  ["circle", { ...circle(12, 12, 9), key: "1" }],
  ["circle", { ...circle(12, 12, 4.5), key: "2" }],
]);

export const IconEffective = createLucideIcon("IconEffective", [
  ["circle", { ...circle(12, 12, 9), key: "1" }],
]);

export const IconNotVeryEffective = createLucideIcon("IconNotVeryEffective", [
  [
    "polygon",
    {
      points: points([12, 4], [21, 19], [3, 19]),
      strokeLinejoin: "miter",
      key: "1",
    },
  ],
]);

export const IconMostlyIneffective = createLucideIcon("IconMostlyIneffective", [
  [
    "polygon",
    {
      points: points([3, 3], [21, 3], [12, 18]),
      fill: "currentColor",
      stroke: "none",
      key: "1",
    },
  ],
]);

function line(x1: number, y1: number, x2: number, y2: number): string {
  return `M${x1},${y1} L${x2},${y2}`;
}

export const IconHasNoEffect = createLucideIcon("IconHasNoEffect", [
  ["path", { d: line(18, 6, 6, 18), strokeLinecap: "square", key: "1" }],
  ["path", { d: line(6, 6, 18, 18), strokeLinecap: "square", key: "2" }],
]);
