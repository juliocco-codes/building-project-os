import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import test from "node:test";
import { aboutDay, addTask, closeTask, createRecords, history, openTasks, savePlan, undo } from "../src/shared-records.mjs";

const cli = fileURLToPath(new URL("../src/shared-records-cli.mjs", import.meta.url));
function fresh(t) {
  const home = mkdtempSync(join(tmpdir(), "records-test-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const dir = join(home, "records");
  createRecords(dir);
  return dir;
}

test("a plan saved in one chat is part of the answer in another", t => {
  const dir = fresh(t);
  savePlan(dir, "Health", "training", "2030-05-17", "Leg day at 07:30");
  savePlan(dir, "Travel", "flight", "2030-05-17", "Lands at 06:40");
  assert.deepEqual(aboutDay(dir, "2030-05-17").map(plan => plan.savedIn), ["Health", "Travel"]);
  savePlan(dir, "Health", "training", "2030-05-18", "Leg day at 10:00");
  assert.deepEqual(aboutDay(dir, "2030-05-17").map(plan => plan.name), ["flight"]);
});

test("the same source never becomes two tasks, and a number is never reused", t => {
  const dir = fresh(t);
  assert.deepEqual(addTask(dir, "Laptop", "Call the clinic", "session-1"), { number: 1, title: "Call the clinic", created: true });
  assert.deepEqual(addTask(dir, "Health", "Phone the clinic", "session-1"), { number: 1, title: "Call the clinic", created: false });
  assert.equal(addTask(dir, "Laptop", "Ask for the form", "session-1/form").number, 2);
  undo(dir, "Laptop");
  undo(dir, "Laptop");
  assert.deepEqual(openTasks(dir), []);
  assert.equal(addTask(dir, "Laptop", "Buy stamps", "session-2").number, 3);
});

test("undo from any chat restores what was there, one change at a time", t => {
  const dir = fresh(t);
  savePlan(dir, "Travel", "flight", "2030-05-17", "Lands at 06:40");
  savePlan(dir, "Travel", "flight", "2030-05-19", "Lands at 11:00");
  addTask(dir, "Travel", "Pick a seat", "mail-1");
  closeTask(dir, "Phone", 1);
  assert.equal(closeTask(dir, "Laptop", 1).changed, false);
  assert.match(undo(dir, "Laptop").undone, /closed #1/);
  assert.equal(openTasks(dir).length, 1);
  undo(dir, "Laptop");
  undo(dir, "Laptop");
  assert.equal(aboutDay(dir, "2030-05-17")[0].what, "Lands at 06:40");
  undo(dir, "Laptop");
  assert.deepEqual(undo(dir, "Laptop"), { undone: null });
  assert.equal(history(dir).length, 8);
});

test("separate programs saving at the same moment lose nothing", async t => {
  const dir = fresh(t);
  const run = promisify(execFile);
  await Promise.all(Array.from({ length: 12 }, (_, i) =>
    run(process.execPath, [cli, "task", dir, `chat-${i}`, `Task ${i}`, `source-${i}`])));
  const tasks = openTasks(dir);
  assert.deepEqual(tasks.map(task => task.number), Array.from({ length: 12 }, (_, i) => i + 1));
  assert.equal(new Set(tasks.map(task => task.title)).size, 12);
});

test("bad input is refused and changes nothing", t => {
  const dir = fresh(t);
  assert.throws(() => createRecords(dir), /already exist/);
  assert.throws(() => openTasks(join(dir, "nowhere")), /Run init first/);
  assert.throws(() => savePlan(dir, "Travel", "flight", "2030-02-30", "Lands"), /YYYY-MM-DD/);
  assert.throws(() => addTask(dir, "Travel", "one\ntwo", "mail-1"), /one line/);
  assert.throws(() => closeTask(dir, "Travel", 9), /no task #9/);
  assert.throws(() => closeTask(dir, "Travel", "toString"), /no task/);
  assert.deepEqual(history(dir), []);
});

test("the demo tells the whole story and leaves nothing behind", () => {
  const result = spawnSync(process.execPath, [cli, "demo"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Leg day at 07:30 \(from Health\)\n {2}Overnight flight, lands at 06:40 \(from Travel\)/);
  assert.match(result.stdout, /already #1/);
  assert.match(result.stdout, /#1 is open again/);
});
