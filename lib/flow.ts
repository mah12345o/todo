import type { Edge, Node } from "@xyflow/react";
import type { FlowColor, FlowDrawing, FlowLine, FlowShape, FlowSide, FlowStep } from "./types";

// A flow is saved as steps and lines. The editor (React Flow) calls them nodes and edges.

export type StepNode = Node<Pick<FlowStep, "text" | "shape" | "color" | "icon">, "step">;
export type LineEdge = Edge<Pick<FlowLine, "text" | "dashed">, "line">;

/** The shapes, with the size and colour a new one gets */
export const SHAPES: Record<FlowShape, { label: string; width: number; height: number; color: FlowColor }> = {
  box: { label: "Box", width: 160, height: 80, color: "blue" },
  round: { label: "Start or end", width: 160, height: 80, color: "gray" },
  diamond: { label: "Question", width: 190, height: 130, color: "brown" },
  database: { label: "Database", width: 130, height: 110, color: "green" },
  text: { label: "Only text", width: 160, height: 40, color: "gray" },
};

export const FLOW_COLORS: Record<FlowColor, string> = {
  gray: "var(--color-flow-gray)",
  brown: "var(--color-flow-brown)",
  blue: "var(--color-flow-blue)",
  green: "var(--color-flow-green)",
  red: "var(--color-flow-red)",
  purple: "var(--color-flow-purple)",
  teal: "var(--color-flow-teal)",
};

/** Each side, which way it points, and the side facing it */
export const SIDES: Record<FlowSide, { x: number; y: number; facing: FlowSide }> = {
  top: { x: 0, y: -1, facing: "bottom" },
  right: { x: 1, y: 0, facing: "left" },
  bottom: { x: 0, y: 1, facing: "top" },
  left: { x: -1, y: 0, facing: "right" },
};

// Not crypto.randomUUID(): that is missing when the app is opened from another device over http
export const newId = () => Math.random().toString(36).slice(2, 12);

export const toNode = ({ id, x, y, width, height, ...data }: FlowStep): StepNode => ({ id, type: "step", position: { x, y }, width, height, data });

export const toEdge = ({ id, from, fromSide, to, toSide, ...data }: FlowLine): LineEdge => ({
  id,
  type: "line",
  source: from,
  sourceHandle: fromSide,
  target: to,
  targetHandle: toSide,
  data,
});

/** What is saved: without what only matters on screen, such as what is selected */
export const toDrawing = (nodes: StepNode[], edges: LineEdge[]): FlowDrawing => ({
  steps: nodes.map(({ id, position, width, height, data: { text, shape, color, icon } }) => ({
    id,
    x: Math.round(position.x),
    y: Math.round(position.y),
    width: Math.round(width ?? SHAPES[shape].width),
    height: Math.round(height ?? SHAPES[shape].height),
    text,
    shape,
    color,
    ...(icon && { icon }),
  })),
  lines: edges.map(({ id, source, sourceHandle, target, targetHandle, data }) => ({
    id,
    from: source,
    fromSide: sourceHandle as FlowSide,
    to: target,
    toSide: targetHandle as FlowSide,
    ...(data?.text && { text: data.text }),
    ...(data?.dashed && { dashed: true }),
  })),
});

/** The rectangle around all the steps */
export function boundsOf(steps: FlowStep[]) {
  const x = Math.min(...steps.map((s) => s.x));
  const y = Math.min(...steps.map((s) => s.y));
  return {
    x,
    y,
    width: Math.max(...steps.map((s) => s.x + s.width)) - x,
    height: Math.max(...steps.map((s) => s.y + s.height)) - y,
  };
}

/** Only these steps, and the lines that have both ends on them */
export const pick = ({ steps, lines }: FlowDrawing, ids: Set<string>): FlowDrawing => ({
  steps: steps.filter((s) => ids.has(s.id)),
  lines: lines.filter((l) => ids.has(l.from) && ids.has(l.to)),
});

/** The same drawing with new ids, moved by this much */
export function copyOf({ steps, lines }: FlowDrawing, by: { x: number; y: number }): FlowDrawing {
  const ids = new Map(steps.map((s) => [s.id, newId()]));
  return {
    steps: steps.map((s) => ({ ...s, id: ids.get(s.id)!, x: s.x + by.x, y: s.y + by.y })),
    lines: lines.map((l) => ({ ...l, id: newId(), from: ids.get(l.from)!, to: ids.get(l.to)! })),
  };
}
