import { FLOW_COLORS } from "@/lib/flow";
import type { FlowStep } from "@/lib/types";

/** The outline of a step, as SVG. Used in the editor, on its buttons and in the small pictures of the flows. */
export function FlowShape({ shape, color, width: w, height: h }: Pick<FlowStep, "shape" | "color" | "width" | "height">) {
  const look = { fill: FLOW_COLORS[color], stroke: "var(--color-ink)", strokeWidth: 1.25, vectorEffect: "non-scaling-stroke" } as const;
  if (shape === "text") return null;
  if (shape === "diamond") return <path d={`M${w / 2} 0L${w} ${h / 2} ${w / 2} ${h} 0 ${h / 2}z`} strokeLinejoin="round" {...look} />;
  if (shape === "database") {
    const r = h / 9;
    return (
      <>
        <path d={`M0 ${r}a${w / 2} ${r} 0 0 1 ${w} 0V${h - r}a${w / 2} ${r} 0 0 1 ${-w} 0z`} {...look} />
        <path d={`M0 ${r}a${w / 2} ${r} 0 0 0 ${w} 0`} {...look} fill="none" />
      </>
    );
  }
  return <rect width={w} height={h} rx={shape === "round" ? Math.min(w, h) / 2 : 4} {...look} />;
}

/** How much of the shape its text can use */
export const textArea = { box: "w-full px-3", round: "w-full px-5", diamond: "w-[64%]", database: "w-full px-2 pt-[16%]", text: "w-full" };
export const textStyle = "text-center text-[15px] leading-tight font-medium break-words whitespace-pre-wrap";
