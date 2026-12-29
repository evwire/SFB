import { US_STATES } from "./us-states.generated";

const LOWER48 = US_STATES.filter((s) => s.abbr !== "AK" && s.abbr !== "HI");

/** Quiet lower-48 outline with open-site points, for the homepage share card. */
export function ogHomeMapDataUrl(points: { x: number; y: number }[]): string {
  const paths = LOWER48.map((s) => `<path d="${s.d}"/>`).join("");
  const dots = points
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <g transform="translate(688,62) scale(0.48)" fill="none" stroke="rgba(242,245,244,0.22)" stroke-width="1.8">${paths}</g>
    <g transform="translate(688,62) scale(0.48)" fill="#5FE39A">${dots}</g>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
