// One set of records that several conversations read and write at once.
// Plain JSON files, so you can open them and see what happened.
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { locked, read, write } from "./local-json.mjs";

const fail = message => { throw new Error(message); };
const line = (value, name) => typeof value === "string" && value.trim() && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value)
  ? value.trim() : fail(`Give ${name} as one line of text.`);
const isDay = value => typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);

export function createRecords(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (existsSync(join(dir, "records.json"))) fail("Records already exist here. Choose a new folder.");
  write(dir, "records", { version: 1, nextNumber: 1, tasks: {}, plans: {}, history: [] });
}

// Two chats can save at the same moment. Each waits its turn instead of overwriting the other.
function withRecords(dir, action, patience = 10_000) {
  if (!existsSync(join(dir, "records.json"))) fail("There are no records here yet. Run init first.");
  const deadline = Date.now() + patience;
  for (;;) {
    try { return locked(dir, () => action(read(dir, "records"))); }
    catch (error) {
      if (!error.message.startsWith("Workspace locked") || Date.now() > deadline) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5 + Math.random() * 20);
    }
  }
}

// Every change keeps what was there before, so it can be undone from any conversation.
function change(records, chat, kind, id, after, what) {
  records.history.push({ chat, kind, id, before: records[kind][id] ?? null, what });
  records[kind][id] = after;
}

export function addTask(dir, chat, title, source) {
  chat = line(chat, "the chat"); title = line(title, "the task"); source = line(source, "the source");
  return withRecords(dir, records => {
    // The code gives out numbers and spots a repeat. The model never has to remember either.
    const known = Object.entries(records.tasks).find(([, task]) => task.source === source);
    if (known) return { number: Number(known[0]), title: known[1].title, created: false };
    const number = records.nextNumber++;
    change(records, chat, "tasks", number, { title, source, status: "open", addedIn: chat }, `added #${number} ${title}`);
    write(dir, "records", records);
    return { number, title, created: true };
  });
}

export function closeTask(dir, chat, number) {
  chat = line(chat, "the chat");
  return withRecords(dir, records => {
    if (!Object.hasOwn(records.tasks, number)) fail(`There is no task #${number}.`);
    const task = records.tasks[number];
    if (task.status === "done") return { number: Number(number), status: "done", changed: false };
    change(records, chat, "tasks", number, { ...task, status: "done" }, `closed #${number} ${task.title}`);
    write(dir, "records", records);
    return { number: Number(number), status: "done", changed: true };
  });
}

export function savePlan(dir, chat, name, day, what) {
  chat = line(chat, "the chat"); name = line(name, "the plan's name"); what = line(what, "the plan");
  if (!isDay(day)) fail("Give the day as YYYY-MM-DD.");
  if (name === "__proto__") fail("Choose another name for the plan.");
  return withRecords(dir, records => {
    change(records, chat, "plans", name, { day, what, savedIn: chat }, `saved ${name}: ${day}, ${what}`);
    write(dir, "records", records);
    return { name, day, what };
  });
}

// Whichever chat asks, the answer includes what the others saved.
export function aboutDay(dir, day) {
  if (!isDay(day)) fail("Give the day as YYYY-MM-DD.");
  return withRecords(dir, records => Object.entries(records.plans)
    .filter(([, plan]) => plan.day === day).map(([name, plan]) => ({ name, ...plan })));
}

export function openTasks(dir) {
  return withRecords(dir, records => Object.entries(records.tasks)
    .filter(([, task]) => task.status === "open").map(([number, task]) => ({ number: Number(number), ...task })));
}

export function undo(dir, chat) {
  chat = line(chat, "the chat");
  return withRecords(dir, records => {
    const last = records.history.findLast(event => !event.undone && event.kind);
    if (!last) return { undone: null };
    if (last.before === null) delete records[last.kind][last.id];
    else records[last.kind][last.id] = last.before;
    last.undone = true;
    records.history.push({ chat, what: `undid: ${last.what}` });
    write(dir, "records", records);
    return { undone: last.what };
  });
}

export const history = dir => withRecords(dir, records => records.history.map(event => `${event.chat}: ${event.what}`));
