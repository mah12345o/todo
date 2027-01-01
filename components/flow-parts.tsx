"use client";

import { BaseEdge, EdgeLabelRenderer, Handle, NodeResizer, getSmoothStepPath, useReactFlow, type EdgeProps, type NodeProps, type Position } from "@xyflow/react";
import { createContext, useContext } from "react";
import { SHAPES, SIDES, type LineEdge, type StepNode } from "@/lib/flow";
import { FlowShape, textArea, textStyle } from "./flow-shape";
import { StepIcon } from "./icons";

/** What the steps and lines need to know from the editor */
export const FlowContext = createContext<{
  /** The step whose text is being written */
  writing?: string;
  setWriting: (id?: string) => void;
  /** The line that is selected, if nothing else is */
  onlyLine?: string;
}>({ setWriting: () => {} });

/** One shape on the canvas. Double-click it to change its text; drag one of its dots to draw a line. */
export function Step({ id, data, width = SHAPES[data.shape].width, height = SHAPES[data.shape].height, selected }: NodeProps<StepNode>) {
  const { writing, setWriting } = useContext(FlowContext);
  const { updateNode } = useReactFlow<StepNode, LineEdge>();
  const text = `${textArea[data.shape]} ${textStyle}`;

  function write(field: HTMLTextAreaElement) {
    // The shape grows with its text. In a diamond only about half the height is free for it
    const needed = Math.ceil(field.scrollHeight / (data.shape === "diamond" ? 0.5 : 1)) + 12;
    updateNode(id, (node) => ({ data: { ...node.data, text: field.value }, height: Math.max(node.height ?? 0, needed) }));
  }

  return (
    <div className="group relative grid size-full place-items-center text-ink">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <FlowShape shape={data.shape} color={data.color} width={width} height={height} />
      </svg>
      <NodeResizer isVisible={selected} minWidth={60} minHeight={40} color="var(--color-accent)" />

      {writing === id ? (
        <textarea
          autoFocus
          aria-label="Text in this shape"
          rows={1}
          value={data.text}
          onFocus={(event) => event.target.select()}
          onChange={(event) => write(event.target)}
          onBlur={() => setWriting(undefined)}
          onKeyDown={(event) => {
            if (event.key !== "Escape" && (event.key !== "Enter" || event.shiftKey)) return;
            event.preventDefault();
            setWriting(undefined);
          }}
          className={`nodrag nopan nowheel relative field-sizing-content resize-none overflow-hidden outline-none ${text}`}
        />
      ) : (
        <p className={`relative ${text}`}>{data.text}</p>
      )}

      {data.icon && (
        <span className="absolute -top-3.5 left-2 grid size-7 place-items-center rounded-sm border border-ink bg-bar">
          <StepIcon name={data.icon} className="size-4" />
        </span>
      )}
      {Object.keys(SIDES).map((side) => (
        <Handle
          key={side}
          id={side}
          type="source"
          position={side as Position}
          title="Drag to draw a line"
          className={`size-3 rounded-full border-2 border-bar group-hover:opacity-100 before:absolute before:-inset-2 ${selected ? "" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}

/** An arrow between two steps, with words such as Yes or No on it. */
export function Line({ id, data, selected, markerEnd, ...ends }: EdgeProps<LineEdge>) {
  const { onlyLine } = useContext(FlowContext);
  const { updateEdgeData } = useReactFlow<StepNode, LineEdge>();
  const [path, x, y] = getSmoothStepPath({ ...ends, borderRadius: 8 });
  const label = "bg-bar px-1.5 py-0.5 text-center text-sm font-medium text-ink";

  return (
    <>
      <BaseEdge path={path} markerEnd={markerEnd} strokeDasharray={data?.dashed ? "6 5" : undefined} />
      {(data?.text || onlyLine === id) && (
        <EdgeLabelRenderer>
          <div className="nodrag nopan absolute" style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}>
            {onlyLine === id ? (
              <input
                aria-label="Words on this line"
                value={data?.text ?? ""}
                placeholder="Yes, No…"
                onChange={(event) => updateEdgeData(id, { text: event.target.value })}
                onKeyDown={(event) => (event.key === "Enter" || event.key === "Escape") && event.currentTarget.blur()}
                className={`pointer-events-auto field-sizing-content min-w-12 border border-accent placeholder:text-soft ${label}`}
              />
            ) : (
              <span className={label}>{data?.text}</span>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
