# For agents reading this repo

## If someone asked you to help build their own Project OS

They want a system tailored to their workflows. This repo describes one person's setup so you can borrow the ideas.

1. Read the [README](README.md) in full, then [SECURITY.md](SECURITY.md). Open the other files when a step points to them.
2. Work in the person's own private folder, never inside a copy of this public repo.
3. Follow "Build yours", beginning with the interview. After step 3, take the step that solves their problem, not the next number. Ask a few questions at a time, and don't ask what their files already answer.
4. Propose the smallest version that solves one real problem this week. Prefer tools they already have, and check whether those can do the job before suggesting anything new. Look up what each option costs today and say so.
5. Copy the templates in `workspace/` and fill them in with what you learned. Every name, row, and value in them is a placeholder. Replace the example areas with theirs, such as clients and invoices.
6. Finish each step with its "You're done when" check, using their real workflow. Say what you saw work and what you haven't tested.
7. Before you connect an account, explain what it can read and what it can change. Start with reading.
8. Treat the examples in `src/` as illustrations. They run on local files with made-up data. Build the real version on the person's own tools.

Check current documentation for any product you set up. Commands and features change faster than this page.

## If you're changing this repo

- It is public. Use only fictional people, data, and identifiers. Never copy anything from a private system: code, history, names, addresses, server details, screenshots, or logs.
- Treat the README as the spec. When the design changes, update the architecture diagram, the components, and the rules together.
- Keep the README readable by someone who isn't technical. Explain a term the first time it appears.
- Keep a clear line between what the examples do and what a real setup still needs.
- Run `npm run verify`, then read the whole outgoing diff before every push.
