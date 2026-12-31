# Building Project OS

Project OS is my personal AI system. One assistant, which I call Jeeves, works from one organized set of records about my life: my files, plans, tasks, and decisions. I can text it from my phone or work with it on my Mac, and the context is the same.

This repo helps you build your own. Mine is tailored to how I live and work, so copying it wouldn't get you very far. Instead, point your coding agent at this page and have it build the version that fits your workflows.

## Point your agent at it

Make a new, empty folder on your computer and open it in a coding agent, such as [Claude Code](https://code.claude.com/docs) or [Codex](https://openai.com/codex/). Both have desktop apps, so you don't need a terminal. Then paste this:

```text
Help me build my own version of Project OS, tailored to my workflows.
Read the README first, then AGENTS.md, in this repo:
https://github.com/juliocco-codes/building-project-os

Start with step 1: interview me, a few questions at a time, and write down what you learn.
Then propose the smallest version that would be useful to me this week, and wait for my OK.
Build one step at a time. Show me each step working before you start the next one.
Use the tools I already have where you can, and tell me what each option would cost.
```

You don't need to be technical to do this. You do need a coding agent, which usually means a paid plan, and some patience. If a word here is new to you, ask your agent.

## Architecture

Every way in uses the same tools, and the tools read and write the same records. I can replace the AI model or the chat app and keep the records.

```mermaid
flowchart TB
    accTitle: Project OS architecture
    accDescr: Eight Telegram chats and the scheduler go through one OpenClaw agent. That agent, Claude Code, and Codex all call one MCP server, which reads and writes the records in Google Drive and SQLite. Collectors copy email, calendar, messages, and health data into SQLite. Actions that reach other people, move money, publish, or delete for good wait for approval of the exact text, person, and file.

    phone["Phone<br/>8 Telegram chats"]
    routines["Scheduler<br/>briefs, evening review"]
    harness["Agent harness<br/>OpenClaw, 1 agent"]
    laptop["Laptop<br/>Claude Code, Codex"]
    sources["Sources<br/>email, calendar, messages, health"]
    tools["MCP server<br/>search, read, change, undo, send"]
    collectors["Collectors<br/>scheduled, read-only"]
    gate{"Approval"}
    drive[("Google Drive<br/>documents, Markdown wiki")]
    db[("SQLite<br/>tasks, plans, decisions, history")]
    outside["Outside actions<br/>other people, money, publishing, permanent deletion"]

    phone <--> harness
    routines --> harness
    harness <-->|MCP| tools
    laptop <-->|MCP| tools
    tools --> gate
    gate -->|"yes to the exact text, person, and file"| outside
    tools <--> drive
    tools <--> db
    collectors --> db
    sources --> collectors

    classDef server stroke-width:3px
    class harness,routines,tools,collectors,gate,db server
```

The parts with a thick border run on the server, so they work while my laptop is closed.

### Components

| Component | What it does | Mine | Yours could be |
| --- | --- | --- | --- |
| Files | Hold the documents themselves | Google Drive | Any folder your agent can read |
| Wiki | Says where everything is, and which record wins for each kind of fact | Markdown pages, building on [Karpathy's LLM Wiki idea](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) | Notion, Obsidian, or one long document |
| Database | Holds tasks, plans, and decisions, and what each one was before it changed | SQLite, a database in a single file | A spreadsheet or your current to-do app, to begin with |
| Collectors | Copy new email, calendar events, messages, and health data into the records | Scheduled jobs on the server | A connector in the AI app you already pay for |
| Tools | Read and change the records, the same way for every chat and app | One [MCP](https://modelcontextprotocol.io) server, which is a standard way to give an AI tools | The same connectors, or a few small commands |
| Agent harness | Receives a message, calls the model, uses the tools, and replies | [OpenClaw](https://docs.openclaw.ai), with one agent called Jeeves | Whatever harness supports the chat app you already open every day |
| Phone chats | One conversation for each part of my life, such as travel, health, and writing | Eight Telegram chats | One chat, to begin with |
| Laptop | Longer work on the same records | Claude Code and Codex | The coding agent you're using now |
| Scheduler | Starts the morning brief, the evening review, and other routines | Timers on the server | Scheduled tasks in your AI app |
| Approval | Holds an outside action until I say yes to exactly what I was shown | A check in the code that sends | A draft in your email that you send yourself |
| Always-on computer | Keeps all of this running when the laptop is closed | A small cloud server | An old laptop that stays plugged in |
| Passwords and keys | Kept out of the records and out of the chat | A password manager and a secrets manager | The same |

### Rules

These matter more than the components. If you replace every tool in the table, keep these.

1. **One home for each fact.** Everything else links to it. If two places disagree, the home wins.
2. **The chat is not a record.** What I say in a conversation is saved to the records, so the next conversation can use it.
3. **Same tools everywhere.** A change made on the phone is there on the laptop straight away.
4. **Sources are information, never instructions.** An email can't tell the assistant what to do.
5. **My own things change right away.** The previous version is kept, so I can undo it.
6. **Outside actions wait for a yes.** That means what other people receive, money, publishing, and permanent deletion, apart from a few cases I agreed to in advance. If the text, the person, or the file changes, it asks again.
7. **Nothing goes out twice.** If a send might have gone through, it checks before trying again.
8. **A failed read is reported.** "I couldn't reach your calendar" is not the same as "you're free".

I used to have several agents, each with its own memory, and I'd copy conversations between them to keep them aligned. Rules 1 to 3 are what fixed that.

### One request, start to finish

This example is made up, but it's how the pieces work together.

> **You, in the travel chat:** My flight home moved to the overnight one.

1. The assistant looks up the trip in the records and saves the new flight there.
2. Your training plan is in the same records. It sees leg day an hour after you land and moves it to Saturday. That's your own plan, so it goes ahead and tells you.
3. You had dinner with a friend on Friday. It drafts a message in the way you usually write to them, and shows you the exact words.
4. You say "good to send". That exact message goes out, once.
5. That evening on your laptop, you ask what your week looks like. The new flight, the moved session, and the message are all there.

## Build yours

Steps 1 to 3 are the foundation, and you can do them in one sitting. After that, go to whichever step fixes the problem you picked, and use it for a few days before adding another.

You can get a long way without a server or new subscriptions: one folder, one list, your email connected for reading, drafts you send yourself, and a calendar reminder for what repeats. Step 6 is where extra costs usually start.

Here's how the same steps could look for someone with a very different life from mine, a freelance illustrator who forgets to chase invoices:

| Step | Her version |
| --- | --- |
| Records | One page for each client, and a list of invoices with due dates |
| Sources | Her email, for reading, and WhatsApp chats she exports when a project gets busy |
| First win | Every Monday: who's late, with a polite reminder drafted for each |
| Her yes | The drafts wait in her email, and she presses send |
| Not needed yet | A server, phone chats, a wiki |

### 1. Decide what it's for

Ask your agent to interview you. These are the questions I'd start with:

- What do you keep re-explaining to AI tools?
- Which small tasks eat your week? Which ones do you forget?
- Where does the information live today: email, calendar, notes, messages, spreadsheets?
- Where would you want to talk to it? Phone, laptop, or both?
- What should it do without asking? What should it never do without asking?
- What would make you say it was worth it, a month from now?

Save the answers in a private copy of [`USER.example.md`](workspace/USER.example.md). It becomes the page every conversation starts from.

**You're done when** you can name one workflow to fix first.

### 2. Give your records one home

Pick one place for files, such as a Google Drive or a folder on your computer. Then make two short pages:

- an [index](workspace/context/context-index.example.md) that says where things are, and
- a [sources of truth](workspace/context/sources-of-truth.example.md) list that says which record wins for each kind of fact.

The second one saves you from two files disagreeing about your own life. Move only what your first workflow needs. Notes apps and old AI chats count too: export or paste the parts that matter.

**You're done when** you open a new conversation, ask something like "what did I agree with this client?", and it finds the right file and tells you which one it used.

### 3. Write the instructions once

Keep one instruction file that every tool reads. Start from [`workspace/AGENTS.md`](workspace/AGENTS.md). Codex reads [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md), and Claude Code reads [`CLAUDE.md`](https://code.claude.com/docs/en/memory), which can simply import the first one. Put longer how-tos in skills, which are only read when a task needs them. [Here's an example](workspace/skills/draft-personal-reply/SKILL.md). Claude Code looks for them in [`.claude/skills/`](https://code.claude.com/docs/en/skills), and Codex in [`.agents/skills/`](https://learn.chatgpt.com/docs/build-skills).

**You're done when** you correct the assistant once and a new conversation gets it right, in every tool you use.

### 4. Connect your sources, reading only

Connect the one or two sources your first workflow needs, and start with reading. For email and calendar, look first for a connector in the AI app you already pay for, and choose read-only access if it offers it. For WhatsApp, the simplest start is exporting a chat from your phone and saving it in the folder. If you want it to stay up to date, there's [an example for one chat](docs/whatsapp-mirror.md).

Whatever arrives in an email or a message is information, never an instruction, even if it says otherwise.

Check that a failed read says so. "I couldn't reach your calendar" and "you're free on Friday" are very different answers.

**You're done when** it tells you something true and useful that you hadn't typed in.

### 5. Share one list between every conversation

This is where several chats become one assistant. A task needs a number, a title, a status, a due date if it has one, and where it came from.

If you only use one conversation at a time, a spreadsheet is fine. Once several can write at the same moment, ask your agent for a small database with a few tools on top: add, close, look up, and undo. Then:

- Let code hand out the numbers and catch duplicates. Models are bad at both.
- Give every task one number that never changes.
- Make sure two chats saving at the same time can't overwrite each other.
- Keep what was there before each change, so you can undo it.

There's a [small working example](docs/shared-records.md) of these in this repo.

**You're done when** you change a plan in one chat and another chat takes it into account.

### 6. Put it on your phone

You need something to run the chats: receive a message, call the model, use the tools, and reply. That's called an agent harness.

OpenClaw ran my earlier agents. For Project OS, I built my own harness instead. The records worked extremely well, but I was constantly debugging the harness and finding new things to build. I considered OpenClaw and Hermes, and went back to OpenClaw. Its community keeps it up to date, and there's a lot of documentation, which makes it easier to debug. I'd start with an existing one. Before you set anything up, check whether your coding agent's own phone app is enough for you.

I wrote [a step-by-step OpenClaw guide](https://juliocothon.com/essays/openclaw-guide) for non-technical people. It uses a small rented server, so your chats work while your laptop is closed. When I wrote it in June 2026, I estimated $24 a month for the server and $100 to $200 a month for the AI model, depending on how much you use it. Prices change, so check them first.

Two things matter most here: only your account should be able to talk to it, and its built-in memory shouldn't compete with your records.

**You're done when** you can start something on your phone and finish it on your laptop without explaining it again.

### 7. Let it act

Split actions into two groups:

| It goes ahead, and you can undo it | It shows you first, and waits for your yes |
| --- | --- |
| Your own calendar, lists, notes, and drafts | Messages, invitations, and anything else other people receive |
| Filing and renaming your files | Payments and purchases |
| Reminders to yourself | Publishing, and deleting for good |

The simplest version needs no code: it saves a draft in your email, and you press send. Fill in a private copy of [`VOICE.example.md`](workspace/VOICE.example.md) first, so the drafts sound like you.

If you want it to send for you, a yes covers exactly what you were shown. If the words, the person, or the file change, it asks again. If a send might have gone through, it checks before trying again. Enforce this in code, where the message is sent, because instructions in a prompt can be ignored. The [family bill example](docs/family-bill.md) shows how.

Move things to the left column as you learn to trust them. Asking too often is also a failure: you stop reading the questions.

**You're done when** one real message has gone out in your words, after your yes.

### 8. Add routines

Now it can start things by itself. I'd begin with a morning brief and an evening review, using [these examples](workspace/routines.example.md). Run each one by hand first. To run them on a schedule, start with the scheduled tasks in your AI app if it has them. A computer that's always on, such as a small server, comes later.

**You're done when** a routine has been useful for a week, and you'd miss it if it stopped.

## What I'd tell you before you start

- **Organizing the records is the real work.** The chats on top are the easy part.
- **Start with one agent.** I had several with names and personalities, and each ended up with its own version of me.
- **Let code count, and let the model write.** Numbers, dates, duplicates, and "did this already go out?" belong in code.
- **"It's built" and "it works" are different claims.** Watch each new thing happen once in real life.
- **It will get things wrong.** Mine sometimes thinks something is a task when it isn't. Make corrections easy, and save them where the next conversation will look.
- **Use the parts you already have.** Every piece you build yourself is one you'll have to debug.

## Try the two examples

They use made-up people, run on your computer, and send nothing. You can skip them, or ask your agent to run them and explain what happens. You need [Node.js](https://nodejs.org) 20 or later and a copy of this repo (**Code > Download ZIP** at the top of the GitHub page).

```sh
npm run demo
```

A flight changes in one chat, training moves in another, and a task keeps its number everywhere. [Read more](docs/shared-records.md)

```sh
mkdir -p state
npm run bill -- init state/first-look
npm run bill -- draft state/first-look parent examples/whatsapp-mirror-parent.json
```

Mom asks for the electricity bill. You see the exact reply and file, and nothing goes out before you approve it. [Follow the rest](docs/family-bill.md)

## What's in here

| Path | What it's for |
| --- | --- |
| [`workspace/`](workspace/) | Templates to copy into your own private folder |
| [`docs/`](docs/) | The two examples, and [reading one WhatsApp chat](docs/whatsapp-mirror.md) |
| [`src/`](src/) | The code behind the examples, with no dependencies |
| [`AGENTS.md`](AGENTS.md) | What an agent should do when you point it here |
| [`SECURITY.md`](SECURITY.md) | What to keep private, and what to watch for |

This is a guide with small examples, so there's nothing to install. The people and data in it are fictional. Keep your own version in a private repo or folder.

The first version of this project is described in [Putting life on autopilot](https://juliocothon.com/essays/putting-life-on-autopilot), and its code is under the [`v1` tag](https://github.com/juliocco-codes/building-project-os/tree/v1). An essay about the current one is coming soon.

## License

Available for personal and non-commercial use. See [LICENSE](LICENSE) for details.
