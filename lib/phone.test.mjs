import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, readTechnology, readTopic } from "./phone.ts";

process.env.PHONE_CODE = "K7QF2MXP9R";

const ask = (code) => new Request("http://laptop/api/phone", { headers: code === undefined ? {} : { Authorization: `Bearer ${code}` } });
const topic = { text: "useMemo", day: "2026-12-29", status: "to-learn" };

test("the right code gets the answer", async () => {
  const response = await answer(ask("K7QF2MXP9R"), async () => ({ id: "1" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: "1" });
});

test("a wrong or missing code is refused before anything runs", async () => {
  for (const code of ["K7QF2MXP9X", "", undefined]) {
    let ran = false;
    const response = await answer(ask(code), async () => { ran = true; });
    assert.equal(response.status, 401);
    assert.equal(ran, false);
  }
});

test("nobody gets in when PHONE_CODE is not set", async (t) => {
  const code = process.env.PHONE_CODE;
  t.after(() => { process.env.PHONE_CODE = code; });
  for (const unset of [() => delete process.env.PHONE_CODE, () => { process.env.PHONE_CODE = ""; }]) {
    unset();
    assert.equal((await answer(ask(""), async () => ({}))).status, 401);
    assert.equal((await answer(ask("undefined"), async () => ({}))).status, 401);
  }
});

test("something that is not a topic answers 400", async () => {
  const response = await answer(ask("K7QF2MXP9R"), async () => readTopic({ text: "" }));
  assert.equal(response.status, 400);
});

test("a database that is down answers 503 without its details", async (t) => {
  t.mock.method(console, "error", () => {});
  const response = await answer(ask("K7QF2MXP9R"), async () => { throw new Error("connect to user:password@host"); });
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /password/);
});

test("a topic keeps all its fields, also the card size set on the web", () => {
  const full = { ...topic, status: "learned", learnedOn: "2026-12-29", label: "react, hooks", technologyId: "abc", link: "https://react.dev", note: "Read twice", size: { columns: 2, height: 180 } };
  assert.deepEqual(readTopic(full), full);
});

test("fields that a topic does not have are left out", () => {
  assert.deepEqual(readTopic({ ...topic, id: "1", $set: { a: 1 } }), topic);
});

test("a wrong topic is refused", () => {
  const wrong = [null, "text", { ...topic, text: "  " }, { ...topic, day: "tomorrow" }, { ...topic, status: "done" }, { ...topic, note: 5 }, { ...topic, link: "javascript:alert(1)" }, { ...topic, learnedOn: "today" }, { ...topic, size: { height: "big" } }];
  for (const value of wrong) assert.throws(() => readTopic(value), undefined, JSON.stringify(value));
});

test("a technology is read, and a wrong one is refused", () => {
  const technology = { name: "Docker", goal: "Run my app", level: "Beginner", color: "#F0A868" };
  assert.deepEqual(readTechnology({ ...technology, id: "1" }), technology);
  for (const change of [{ name: "" }, { goal: 1 }, { level: "Expert" }, { color: "red; }" }]) {
    assert.throws(() => readTechnology({ ...technology, ...change }), undefined, JSON.stringify(change));
  }
});
