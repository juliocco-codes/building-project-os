# Security and privacy

A system like this knows your routines, relationships, health, and money. Treat your own version as private from the first day.

## Keep it private

- Use a private repo or folder. Never build your own version inside a copy of this one.
- Keep passwords and keys in a password or secrets manager. They don't belong in records, instructions, chats, or logs.
- If a secret ever reaches Git, deleting the file isn't enough. Replace the secret first, then clean the history.
- Before you share a screenshot or example, check names, addresses, account numbers, and file paths.

## Decide who can give orders

- Only you should be able to talk to your assistant. Limit each chat to your own account, and turn groups off.
- Emails, messages, web pages, and files can contain text written to trick an AI. Your assistant should treat all of it as information. Test this with a harmless example.
- Don't take orders by email. It's easy to fake.

## Limit what can go wrong

- Connect one source at a time, and start with reading.
- Put the check for your yes in the code that sends, pays, publishes, or deletes. A rule in a prompt can be forgotten or talked around.
- Tie each yes to the exact words, person, file, and amount you were shown.
- Prefer the trash to deleting for good, and keep an undo for everything else.
- If you can't tell whether something was sent, look before you try again.
- Don't open your server to the internet. Use a private connection or a tunnel with a sign-in.
- Keep a backup somewhere else, and restore it once to know that it works.

## About the examples

They use fictional data, need no accounts, and send nothing. The optional [WhatsApp reader](docs/whatsapp-mirror.md) is the exception: it reads one real chat if you set it up, and it never sends.

The examples show how the checks work. They don't protect you from someone who can already use your computer, because that person could edit the files or type the approval.

`npm run verify` runs the tests, checks links between these pages, and looks for a few kinds of secrets and personal file paths. It won't catch everything, so read the full diff before you publish.
