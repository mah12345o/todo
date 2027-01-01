"use client";

import {
  Background,
  ConnectionMode,
  Controls,
  MarkerType,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type OnConnectEnd,
} from "@xyflow/react";
import { toPng } from "html-to-image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { saveFlow } from "@/lib/actions";
import { FLOW_COLORS, SHAPES, SIDES, boundsOf, copyOf, newId, pick, toDrawing, toEdge, toNode, type LineEdge, type StepNode } from "@/lib/flow";
import type { Flow, FlowColor, FlowDrawing, FlowShape as Shape, FlowSide } from "@/lib/types";
import { FlowContext, Line, Step } from "./flow-parts";
import { FlowShape } from "./flow-shape";
import { DownloadIcon, MoveIcon, RedoIcon, STEP_ICONS, SelectIcon, StepIcon, TrashIcon, UndoIcon } from "./icons";

const nodeTypes = { step: Step };
const edgeTypes = { line: Line };
const newLine = { type: "line", markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 } } as const;
const GRID = 10;
const snap = (n: number) => Math.round(n / GRID) * GRID;

// Kept here, so that you can copy in one flow and paste in another
let clipboard: FlowDrawing | undefined;

type Point = { x: number; y: number };
type Selectable = { selected?: boolean };
const unselect = <T extends Selectable>(items: T[]) => items.map((item) => (item.selected ? { ...item, selected: false } : item));
const select = <T extends Selectable>(items: T[]) => items.map((item) => ({ ...item, selected: true }));

const toolButton = "grid size-10 shrink-0 place-items-center text-soft hover:bg-field hover:text-ink disabled:pointer-events-none disabled:opacity-35";
const wordButton = "h-9 shrink-0 px-3 text-[15px] font-semibold whitespace-nowrap hover:bg-field";

/** The page where a flow is drawn. Every change is saved by itself. */
export function FlowEditor({ flow }: { flow: Flow }) {
  return (
    <ReactFlowProvider>
      <Editor flow={flow} />
    </ReactFlowProvider>
  );
}

function Editor({ flow }: { flow: Flow }) {
  const { screenToFlowPosition, deleteElements, setCenter, getZoom } = useReactFlow<StepNode, LineEdge>();
  const canvas = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<StepNode>(flow.steps.map(toNode));
  const [edges, setEdges, onEdgesChange] = useEdgesState<LineEdge>(flow.lines.map(toEdge));
  const [name, setName] = useState(flow.name);
  const [writing, setWriting] = useState<string>();
  const [selecting, setSelecting] = useState(false);
  const [menu, setMenu] = useState<Point>();
  const [status, setStatus] = useState("Saved");

  const pickedNodes = nodes.filter((n) => n.selected);
  const pickedEdges = edges.filter((e) => e.selected);
  const onlyLine = pickedNodes.length === 0 && pickedEdges.length === 1 ? pickedEdges[0].id : undefined;
  const context = useMemo(() => ({ writing, setWriting, onlyLine }), [writing, onlyLine]);

  // ---- Undo and saving. Both compare the drawing as text, so selecting something does not count as a change

  const current = useRef({ nodes, edges, name });
  useLayoutEffect(() => {
    current.current = { nodes, edges, name };
  });
  const asText = () => JSON.stringify(toDrawing(current.current.nodes, current.current.edges));

  const history = useRef({ now: "", undo: [] as string[], redo: [] as string[] });
  const saved = useRef("");
  const [can, setCan] = useState({ undo: false, redo: false });
  const showCan = () => setCan({ undo: history.current.undo.length > 0, redo: history.current.redo.length > 0 });
  const unsaved = () => current.current.name + asText() !== saved.current;

  /** Makes what changed since the last time one step for Undo */
  function remember() {
    const now = asText();
    if (now === history.current.now) return;
    history.current = { now, undo: [...history.current.undo, history.current.now], redo: [] };
    showCan();
  }

  function travel(back: "undo" | "redo", forth: "undo" | "redo") {
    remember();
    const drawing = history.current[back].pop();
    if (drawing === undefined) return;
    history.current[forth].push(history.current.now);
    history.current.now = drawing;
    showCan();
    setWriting(undefined);
    const { steps, lines }: FlowDrawing = JSON.parse(drawing);
    setNodes(steps.map(toNode));
    setEdges(lines.map(toEdge));
  }

  async function save() {
    remember();
    if (!unsaved()) return;
    const drawing = history.current.now;
    const title = current.current.name;
    setStatus("Saving…");
    try {
      await saveFlow({ id: flow.id, name: title.trim() || "New flow", ...JSON.parse(drawing) });
      saved.current = title + drawing;
      if (!unsaved()) setStatus("Saved");
    } catch {
      setStatus("Not saved");
    }
  }

  // Saves half a second after the last change, and not in the middle of a drag
  const moving = nodes.some((n) => n.dragging || n.resizing);
  useEffect(() => {
    if (moving) return;
    const timer = setTimeout(save, 500);
    return () => clearTimeout(timer);
  }, [nodes, edges, name, moving]);

  // Saves what is left when this page is closed
  useEffect(() => {
    history.current.now = asText();
    saved.current = current.current.name + history.current.now;
    const warn = (event: BeforeUnloadEvent) => unsaved() && event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      save();
    };
  }, []);

  // ---- Changing the drawing

  function insert(drawing: FlowDrawing) {
    remember();
    setNodes((all) => [...unselect(all), ...select(drawing.steps.map(toNode))]);
    setEdges((all) => [...unselect(all), ...drawing.lines.map(toEdge)]);
  }

  /** Adds a shape with its middle here, ready to write in. Returns its id */
  function addStep(shape: Shape, middle: Point) {
    const { width, height, color } = SHAPES[shape];
    const id = newId();
    insert({ steps: [{ id, x: snap(middle.x - width / 2), y: snap(middle.y - height / 2), width, height, text: "", shape, color }], lines: [] });
    setWriting(id);
    return id;
  }

  function addInView(shape: Shape) {
    const { left, top, width, height } = canvas.current!.getBoundingClientRect();
    const middle = screenToFlowPosition({ x: left + width / 2, y: top + height / 2 });
    const { width: w, height: h } = SHAPES[shape];
    // Not right on top of another one
    while (nodes.some((n) => Math.abs(n.position.x + (n.width ?? 0) / 2 - middle.x) < w / 2 && Math.abs(n.position.y + (n.height ?? 0) / 2 - middle.y) < h / 2)) {
      middle.y += h + 50;
    }
    addStep(shape, middle);
    const bottom = screenToFlowPosition({ x: left, y: top + height }).y;
    if (middle.y + h / 2 > bottom) setCenter(middle.x, middle.y, { zoom: getZoom() });
  }

  function connect({ source, sourceHandle, target, targetHandle }: Connection) {
    remember();
    setNodes(unselect);
    setEdges((all) => [
      ...unselect(all),
      { ...toEdge({ id: newId(), from: source, fromSide: sourceHandle as FlowSide, to: target, toSide: targetHandle as FlowSide }), selected: true },
    ]);
  }

  /** A line dropped next to a dot: on a shape it joins that shape, on the empty canvas it adds a new box there */
  const dropLine: OnConnectEnd = (event, { isValid, fromNode, fromHandle }) => {
    if (isValid || !fromNode || !fromHandle) return;
    const { clientX: x, clientY: y } = "changedTouches" in event ? event.changedTouches[0] : event;
    const under = document.elementFromPoint(x, y);
    const source = fromNode.id;
    const side = fromHandle.id as FlowSide;
    const line = { source, sourceHandle: side, targetHandle: SIDES[side].facing };

    const target = under?.closest(".react-flow__node")?.getAttribute("data-id");
    if (target) {
      if (target !== source) connect({ ...line, target });
    } else if (under?.closest(".react-flow__pane")) {
      const at = screenToFlowPosition({ x, y });
      const { width, height } = SHAPES.box;
      const id = addStep("box", { x: at.x + (SIDES[side].x * width) / 2, y: at.y + (SIDES[side].y * height) / 2 });
      setEdges((all) => [...all, toEdge({ id: newId(), from: source, fromSide: side, to: id, toSide: line.targetHandle })]);
    }
  };

  function changeSteps(change: (node: StepNode) => Partial<StepNode>) {
    remember();
    setNodes((all) => all.map((n) => (n.selected ? { ...n, ...change(n) } : n)));
  }

  const picked = () => pick(toDrawing(nodes, edges), new Set(pickedNodes.map((n) => n.id)));
  const copy = () => (clipboard = picked());
  const duplicate = () => insert(copyOf(picked(), { x: 40, y: 40 }));
  const remove = () => deleteElements({ nodes: pickedNodes, edges: pickedEdges });

  function paste(at?: Point) {
    if (!clipboard) return;
    const { x, y } = boundsOf(clipboard.steps);
    clipboard = copyOf(clipboard, at ? { x: snap(at.x - x), y: snap(at.y - y) } : { x: 40, y: 40 });
    insert(clipboard);
  }

  function selectAll() {
    setNodes(select);
    setEdges(select);
  }

  async function download() {
    // So that no dots and frames are in the picture
    flushSync(() => {
      setNodes(unselect);
      setEdges(unselect);
    });
    const { x, y, width, height } = boundsOf(toDrawing(nodes, edges).steps);
    const margin = 60;
    const size = { width: width + 2 * margin, height: height + 2 * margin };
    try {
      const link = document.createElement("a");
      link.href = await toPng(canvas.current!.querySelector<HTMLElement>(".react-flow__viewport")!, {
        ...size,
        pixelRatio: 2,
        backgroundColor: getComputedStyle(canvas.current!).getPropertyValue("--color-bar"),
        style: { width: `${size.width}px`, height: `${size.height}px`, transform: `translate(${margin - x}px, ${margin - y}px)` },
      });
      link.download = `${name.trim() || "flow"}.png`;
      link.click();
    } catch {
      setStatus("Could not make the picture");
    }
  }

  // ---- Keyboard. React Flow itself takes care of Delete and the arrow keys

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenu(undefined);
      if (!(event.ctrlKey || event.metaKey) || (event.target as Element).closest?.("input, textarea, dialog")) return;
      const key = event.key.toLowerCase();
      const action =
        key === "z" ? () => (event.shiftKey ? travel("redo", "undo") : travel("undo", "redo"))
        : key === "y" ? () => travel("redo", "undo")
        : key === "a" ? selectAll
        : key === "v" && clipboard ? () => paste()
        : key === "c" && pickedNodes.length > 0 ? copy
        : key === "d" && pickedNodes.length > 0 ? duplicate
        : undefined;
      if (!action) return;
      event.preventDefault();
      action();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });

  const hasSteps = nodes.length > 0;
  const menuItems: { label: string; keys?: string; off?: boolean; run: () => void }[] = [
    { label: "Add a box here", run: () => addStep("box", screenToFlowPosition(menu!)) },
    { label: "Copy", keys: "Ctrl C", off: pickedNodes.length === 0, run: copy },
    { label: "Paste", keys: "Ctrl V", off: !clipboard, run: () => paste(screenToFlowPosition(menu!)) },
    { label: "Duplicate", keys: "Ctrl D", off: pickedNodes.length === 0, run: duplicate },
    { label: "Delete", keys: "Del", off: pickedNodes.length + pickedEdges.length === 0, run: remove },
    { label: "Select all", keys: "Ctrl A", off: !hasSteps, run: selectAll },
    { label: "Download picture", off: !hasSteps, run: download },
  ];

  return (
    <section aria-label={name} className="-mb-20 flex h-[calc(100dvh-118px)] min-h-[520px] flex-col border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-x-1 border-b border-line bg-strip px-2 py-1">
        <Link href="/flows" className="flex h-10 items-center px-3 text-[15px] font-semibold text-soft hover:text-ink">All flows</Link>
        <input
          aria-label="Name of this flow"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="New flow"
          className="h-10 min-w-40 flex-1 bg-transparent px-3 text-lg font-semibold hover:bg-field focus:bg-field"
        />
        <span role="status" className={`px-3 text-sm whitespace-nowrap ${status === "Saved" || status === "Saving…" ? "text-soft" : "font-bold text-danger"}`}>{status}</span>
        {status === "Not saved" && <button type="button" onClick={save} className={`${wordButton} text-accent`}>Try again</button>}
        <button type="button" title="Undo (Ctrl Z)" aria-label="Undo" disabled={!can.undo} onClick={() => travel("undo", "redo")} className={toolButton}><UndoIcon /></button>
        <button type="button" title="Redo (Ctrl Y)" aria-label="Redo" disabled={!can.redo} onClick={() => travel("redo", "undo")} className={toolButton}><RedoIcon /></button>
        <button type="button" title="Download picture" aria-label="Download picture" disabled={!hasSteps} onClick={download} className={toolButton}><DownloadIcon /></button>
      </div>

      {/* What can be done with the selected things, or else a hint */}
      <div className="flex h-12 shrink-0 items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-line px-2">
        {pickedNodes.length > 0 ? (
          <>
            {(Object.keys(FLOW_COLORS) as FlowColor[]).map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                aria-label={`Colour: ${color}`}
                aria-pressed={pickedNodes.every((n) => n.data.color === color)}
                onClick={() => changeSteps((n) => ({ data: { ...n.data, color } }))}
                style={{ backgroundColor: FLOW_COLORS[color] }}
                className="mx-0.5 size-6 shrink-0 rounded-full border border-soft aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-accent"
              />
            ))}
            <span className="mx-1.5 h-6 w-px shrink-0 bg-line" />
            {(Object.keys(SHAPES) as Shape[]).map((shape) => (
              <ShapeButton
                key={shape}
                shape={shape}
                label={`Change to: ${SHAPES[shape].label}`}
                onClick={() =>
                  changeSteps((n) => ({
                    data: { ...n.data, shape },
                    width: Math.max(n.width ?? 0, SHAPES[shape].width),
                    height: Math.max(n.height ?? 0, SHAPES[shape].height),
                  }))
                }
              />
            ))}
            <span className="mx-1.5 h-6 w-px shrink-0 bg-line" />
            <button type="button" popoverTarget="step-icons" className={wordButton}>Icon</button>
            <button type="button" onClick={duplicate} className={wordButton}>Duplicate</button>
            <button type="button" title="Delete" aria-label="Delete" onClick={remove} className={toolButton}><TrashIcon /></button>
          </>
        ) : pickedEdges.length > 0 ? (
          <>
            <button
              type="button"
              aria-pressed={pickedEdges.every((e) => e.data?.dashed)}
              onClick={() => {
                remember();
                const dashed = !pickedEdges.every((e) => e.data?.dashed);
                setEdges((all) => all.map((e) => (e.selected ? { ...e, data: { ...e.data, dashed } } : e)));
              }}
              className={`${wordButton} aria-pressed:bg-field aria-pressed:text-accent`}
            >
              Dashed line
            </button>
            <button type="button" title="Delete" aria-label="Delete" onClick={remove} className={toolButton}><TrashIcon /></button>
          </>
        ) : (
          <p className="px-2 text-[15px] whitespace-nowrap text-soft">Double-click to add a box or change its text. Drag a dot on a box to draw a line. Right-click for more.</p>
        )}
      </div>

      <div
        id="step-icons"
        popover="auto"
        role="dialog"
        aria-label="Icon"
        className="mt-1 w-[184px] border border-card-line bg-panel p-2 text-ink shadow-2xl [position-area:bottom]"
      >
        <div className="grid grid-cols-4">
          {Object.keys(STEP_ICONS).map((icon) => (
            <button key={icon} type="button" title={icon} aria-label={icon} popoverTarget="step-icons" popoverTargetAction="hide" onClick={() => changeSteps((n) => ({ data: { ...n.data, icon } }))} className={toolButton}>
              <StepIcon name={icon} />
            </button>
          ))}
        </div>
        <button type="button" popoverTarget="step-icons" popoverTargetAction="hide" onClick={() => changeSteps((n) => ({ data: { ...n.data, icon: undefined } }))} className={`${wordButton} w-full`}>
          No icon
        </button>
      </div>

      <div ref={canvas} className="relative min-h-0 flex-1">
        <FlowContext value={context}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={newLine}
            connectionMode={ConnectionMode.Loose}
            connectionRadius={25}
            isValidConnection={({ source, target }) => source !== target}
            onConnect={connect}
            onConnectEnd={dropLine}
            onBeforeDelete={async () => {
              remember();
              return true;
            }}
            onNodeDoubleClick={(_, node) => setWriting(node.id)}
            onDoubleClick={(event) => {
              if ((event.target as Element).classList.contains("react-flow__pane")) addStep("box", screenToFlowPosition({ x: event.clientX, y: event.clientY }));
            }}
            onContextMenu={(event) => {
              if ((event.target as Element).closest("input, textarea")) return;
              event.preventDefault();
              setMenu({ x: event.clientX, y: event.clientY });
            }}
            onNodeContextMenu={(_, node) => {
              if (!node.selected) {
                setNodes((all) => all.map((n) => ({ ...n, selected: n.id === node.id })));
                setEdges(unselect);
              }
            }}
            deleteKeyCode={["Delete", "Backspace"]}
            selectionOnDrag={selecting}
            panOnDrag={selecting ? [1] : [0, 1]}
            zoomOnDoubleClick={false}
            snapToGrid
            snapGrid={[GRID, GRID]}
            minZoom={0.1}
            fitView={flow.steps.length > 0}
            fitViewOptions={{ maxZoom: 1, padding: 0.1 }}
            forceColorMode="dark"
          >
            <Background color="var(--color-card-line)" gap={20} />
            <Controls showInteractive={false} />
            <Panel position="top-left" className="m-3 flex flex-col border border-line bg-panel">
              <button type="button" title="Drag to move the canvas" aria-label="Drag to move the canvas" aria-pressed={!selecting} onClick={() => setSelecting(false)} className={`${toolButton} aria-pressed:bg-field aria-pressed:text-accent`}><MoveIcon /></button>
              <button type="button" title="Drag to select many" aria-label="Drag to select many" aria-pressed={selecting} onClick={() => setSelecting(true)} className={`${toolButton} border-b border-line aria-pressed:bg-field aria-pressed:text-accent`}><SelectIcon /></button>
              {(Object.keys(SHAPES) as Shape[]).map((shape) => (
                <ShapeButton key={shape} shape={shape} label={`Add: ${SHAPES[shape].label}`} onClick={() => addInView(shape)} />
              ))}
            </Panel>
          </ReactFlow>
        </FlowContext>
        {!hasSteps && <p className="pointer-events-none absolute inset-0 grid place-items-center px-16 text-center text-soft">Double-click anywhere to add your first box.</p>}
      </div>

      {menu && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setMenu(undefined)}
          onContextMenu={(event) => {
            event.preventDefault();
            setMenu(undefined);
          }}
        >
          <div
            role="menu"
            style={{ left: Math.min(menu.x, window.innerWidth - 250), top: Math.min(menu.y, window.innerHeight - 310) }}
            className="absolute w-60 border border-card-line bg-panel py-1.5 shadow-2xl"
          >
            {menuItems.map(({ label, keys, off, run }) => (
              <button key={label} type="button" role="menuitem" disabled={off} onClick={run} className="flex min-h-10 w-full items-center justify-between px-4 font-medium hover:bg-field disabled:pointer-events-none disabled:opacity-40">
                {label}
                <span className="text-sm text-soft">{keys}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function ShapeButton({ shape, label, onClick }: { shape: Shape; label: string; onClick: () => void }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className={toolButton}>
      {shape === "text" ? (
        <span className="text-lg font-semibold">T</span>
      ) : (
        <svg aria-hidden="true" width="26" height="20" className="overflow-visible">
          <FlowShape shape={shape} color={SHAPES[shape].color} width={26} height={20} />
        </svg>
      )}
    </button>
  );
}
