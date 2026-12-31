import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as records from "./shared-records.mjs";

const show = value => console.log(typeof value === "string" ? value : JSON.stringify(value, null, 2));

function demo() {
  const home = mkdtempSync(join(tmpdir(), "project-os-"));
  const dir = join(home, "records");
  const say = (chat, text) => show(`\n${chat}\n  ${text}`);
  const day = "2030-05-17";
  const plans = () => records.aboutDay(dir, day).map(plan => `${plan.what} (from ${plan.savedIn})`).join("\n  ");
  try {
    records.createRecords(dir);
    records.savePlan(dir, "Health", "training", day, "Leg day at 07:30");
    say("Health", "Saved Friday's training: leg day at 07:30.");
    records.savePlan(dir, "Travel", "flight home", day, "Overnight flight, lands at 06:40");
    say("Travel", "Your flight moved. I saved the new one: overnight, lands Friday at 06:40.");
    say("Health, asked about Friday", plans());
    records.savePlan(dir, "Health", "training", "2030-05-18", "Leg day at 10:00");
    say("Health", "You land an hour before leg day, so I moved it to Saturday at 10:00.");
    const task = records.addTask(dir, "Laptop", "Ask the airline about the seat refund", "laptop-session-12");
    say("Laptop", `Added #${task.number}: ${task.title}.`);
    const again = records.addTask(dir, "Travel", "Ask the airline about the seat refund", "laptop-session-12");
    say("Travel, reading the same session", `That's already #${again.number}, so nothing new was added.`);
    records.closeTask(dir, "Phone", task.number);
    say("Phone", `Closed #${task.number}.`);
    say("Phone, a minute later", `Undone: ${records.undo(dir, "Phone").undone}. #${records.openTasks(dir)[0].number} is open again.`);
    show(`\nWhat the records kept\n  ${records.history(dir).join("\n  ")}`);
  } finally { rmSync(home, { recursive: true, force: true }); }
}

const commands = {
  demo,
  init: dir => { records.createRecords(dir); return `Records created in ${dir}.`; },
  plan: (dir, chat, name, day, what) => records.savePlan(dir, chat, name, day, what),
  day: (dir, day) => records.aboutDay(dir, day),
  task: (dir, chat, title, source) => records.addTask(dir, chat, title, source),
  done: (dir, chat, number) => records.closeTask(dir, chat, number),
  tasks: dir => records.openTasks(dir),
  undo: (dir, chat) => records.undo(dir, chat),
  history: dir => records.history(dir).join("\n"),
};

const [name, ...args] = process.argv.slice(2);
try {
  if (!Object.hasOwn(commands, name ?? "")) throw new Error(`Choose a command: ${Object.keys(commands).join(", ")}.`);
  if (name !== "demo" && !args[0]) throw new Error("Give the folder that holds the records.");
  const result = commands[name](...args);
  if (result !== undefined) show(result);
} catch (error) { console.error(error.message); process.exitCode = 1; }
