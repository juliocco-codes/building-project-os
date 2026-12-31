# Several chats, one set of records

Your travel chat and your health chat should agree about your week. This small example shows how: they read and write the same file, and code looks after the parts a model is bad at.

```sh
npm run demo
```

You'll see a flight change in Travel, Health take it into account, and one task keep its number from the laptop to the phone. The demo uses a temporary folder and cleans up after itself.

In the demo, the lines that sound like an assistant are written in advance. The saving, looking up, numbering, and undoing are real.

## Try it yourself

Each command stands in for a different conversation. Run them in order from the repo folder.

```sh
npm run records -- init state/life
npm run records -- plan state/life Health training 2030-05-17 "Leg day at 07:30"
npm run records -- plan state/life Travel flight 2030-05-17 "Overnight flight, lands at 06:40"
npm run records -- day state/life 2030-05-17
```

The last one shows both plans, and which chat saved each. Now add the same task twice, as if two chats had read the same email:

```sh
npm run records -- task state/life Travel "Choose a seat" email-41
npm run records -- task state/life Laptop "Pick my seat" email-41
npm run records -- done state/life Phone 1
npm run records -- undo state/life Phone
npm run records -- history state/life
```

The second one returns the first task's number, because both came from `email-41`. If one email asks for two things, give each its own source, such as `email-41/seat` and `email-41/refund`, so neither is lost.

`undo` takes back the latest change, whichever chat made it, and tells you what that was.

## The four rules

| Rule | Why | Where |
| --- | --- | --- |
| Code hands out numbers, and never reuses one | "Close 12" has to mean the same thing in every chat | `addTask` |
| One request makes one task | The same email is often read more than once | `addTask` |
| Saves take turns | Two chats saving together would otherwise lose one of the changes | `withRecords` |
| Every change keeps what was there before | You can let it act without asking when you can take it back | `undo` |

The code is in [`src/shared-records.mjs`](../src/shared-records.mjs), and the [tests](../test/shared-records.test.mjs) include twelve programs saving at the same moment.

## What a real one adds

- **A database.** SQLite, a database in a single file, is enough for one person and handles taking turns for you.
- **The details you need.** Due dates are the first thing I'd add.
- **A way in for every tool.** Put these few actions behind an [MCP](https://modelcontextprotocol.io) server, so your phone chats and your coding agent use the same ones.
- **Matching by meaning.** Two different emails can be about the same task. A model can suggest the match, and code should make the change so it can be undone.
- **Backups.** Keep a copy somewhere else, and restore it once to be sure it works.

If a program is killed while saving, it can leave a `.lock` folder behind, and later commands will say the workspace is locked. Check that nothing is still running, then delete that folder.
