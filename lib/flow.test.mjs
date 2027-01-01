import assert from "node:assert/strict";
import { test } from "node:test";
import { boundsOf, copyOf, pick, toDrawing, toEdge, toNode } from "./flow.ts";

const drawing = {
  steps: [
    { id: "a", x: 0, y: 0, width: 160, height: 80, text: "1. Middleware", shape: "box", color: "brown", icon: "filter" },
    { id: "b", x: 300, y: -20, width: 190, height: 130, text: "Data valid?", shape: "diamond", color: "brown" },
    { id: "c", x: 300, y: 300, width: 160, height: 80, text: "400 Bad Request", shape: "round", color: "red" },
  ],
  lines: [
    { id: "ab", from: "a", fromSide: "right", to: "b", toSide: "left" },
    { id: "bc", from: "b", fromSide: "bottom", to: "c", toSide: "top", text: "No", dashed: true },
  ],
};

test("a drawing comes back from the editor as it was saved", () => {
  assert.deepEqual(toDrawing(drawing.steps.map(toNode), drawing.lines.map(toEdge)), drawing);
});

test("what is only on screen is not saved", () => {
  const nodes = drawing.steps.map((step) => ({ ...toNode(step), selected: true, dragging: false, measured: { width: 1, height: 1 } }));
  const edges = drawing.lines.map((line) => ({ ...toEdge(line), selected: true }));
  assert.deepEqual(toDrawing(nodes, edges), drawing);
});

test("the bounds go around every step", () => {
  assert.deepEqual(boundsOf(drawing.steps), { x: 0, y: -20, width: 490, height: 400 });
});

test("picking some steps leaves out lines that would have a loose end", () => {
  const picked = pick(drawing, new Set(["b", "c"]));
  assert.deepEqual(picked.steps.map((s) => s.id), ["b", "c"]);
  assert.deepEqual(picked.lines.map((l) => l.id), ["bc"]);
});

test("a copy has new ids, is moved, and its lines join the copied steps", () => {
  const copy = copyOf(drawing, { x: 40, y: 10 });
  const old = new Set([...drawing.steps, ...drawing.lines].map((item) => item.id));
  const ids = [...copy.steps, ...copy.lines].map((item) => item.id);
  assert.equal(new Set(ids).size, 5);
  assert.ok(ids.every((id) => !old.has(id)));
  assert.deepEqual([copy.steps[1].x, copy.steps[1].y], [340, -10]);
  assert.deepEqual([copy.lines[1].from, copy.lines[1].to, copy.lines[1].text], [copy.steps[1].id, copy.steps[2].id, "No"]);
});
