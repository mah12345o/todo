import { getSmoothStepPath, type Position } from "@xyflow/react";
import { SIDES, boundsOf } from "@/lib/flow";
import type { FlowDrawing, FlowSide, FlowStep } from "@/lib/types";
import { FlowShape, textArea, textStyle } from "./flow-shape";

/** The middle of one side of a step */
const end = (step: FlowStep, side: FlowSide) => ({
  x: step.x + (step.width / 2) * (1 + SIDES[side].x),
  y: step.y + (step.height / 2) * (1 + SIDES[side].y),
});

/** A small picture of a flow. */
export function FlowPreview({ steps, lines }: FlowDrawing) {
  if (steps.length === 0) return <p className="grid h-[190px] place-items-center text-soft">Empty</p>;
  const { x, y, width, height } = boundsOf(steps);
  const byId = new Map(steps.map((s) => [s.id, s]));

  return (
    <svg aria-hidden="true" viewBox={`${x - 20} ${y - 20} ${width + 40} ${height + 40}`} className="h-[190px] w-full p-3">
      {lines.map((line) => {
        const from = end(byId.get(line.from)!, line.fromSide);
        const to = end(byId.get(line.to)!, line.toSide);
        const [path] = getSmoothStepPath({
          sourceX: from.x,
          sourceY: from.y,
          sourcePosition: line.fromSide as Position,
          targetX: to.x,
          targetY: to.y,
          targetPosition: line.toSide as Position,
        });
        return <path key={line.id} d={path} fill="none" stroke="var(--color-soft)" vectorEffect="non-scaling-stroke" />;
      })}
      {steps.map((step) => (
        <g key={step.id} transform={`translate(${step.x} ${step.y})`}>
          <FlowShape {...step} />
          <foreignObject width={step.width} height={step.height}>
            <div className="grid h-full place-items-center">
              <p className={`${textArea[step.shape]} ${textStyle}`}>{step.text}</p>
            </div>
          </foreignObject>
        </g>
      ))}
    </svg>
  );
}
