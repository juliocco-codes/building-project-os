# Read one WhatsApp chat

This is an example of step 4, connecting a source for reading only. It reads one chat from a copy kept on your computer, and says so when it can't.

Start with the made-up conversations:

```sh
npm run whatsapp -- --example examples/whatsapp-mirror-parent.json
npm run whatsapp -- --example examples/whatsapp-mirror-bookkeeper.json
```

## Use one of your own chats

**Linking a device gives it access to your account.** It can copy more conversations than the one you choose here. If you're not comfortable with that, stay with the examples.

This part uses the terminal. Keep the same window open for all the steps, or ask your coding agent to do it with you. If you only need a chat once, export it from WhatsApp on your phone instead.

1. Install [wacli v0.25.1](https://github.com/openclaw/wacli/releases/tag/v0.25.1), a command-line WhatsApp client. The reader checks for that exact version. [Installation guide](https://github.com/openclaw/wacli/blob/v0.25.1/docs/install.md)
2. Link it yourself. On your phone, choose **Linked devices > Link a device** and scan the code from your own terminal. [Pairing guide](https://github.com/openclaw/wacli/blob/v0.25.1/docs/auth.md)

   ```sh
   umask 077
   private_dir="$HOME/project-os-private/whatsapp"
   store="$private_dir/archive"
   mkdir -p "$store"
   bin=$(command -v wacli)
   "$bin" --store "$store" auth --history-days 1 --history-max-per-chat 50
   ```

3. Bring the copy up to date. Do this shortly before each read, because the reader refuses a copy older than 15 minutes.

   ```sh
   "$bin" --store "$store" sync --once
   ```

4. Find the chat, and check in WhatsApp that it's the right person. Two contacts can share a name. The reader takes one direct chat, not a group.

   ```sh
   "$bin" --store "$store" --read-only --json chats list --query "REPLACE WITH THE NAME" --limit 5
   ```

5. Save this as `config.json` in your private folder, with your own values. Both paths must be written out in full.

   ```json
   {
     "binary": "/absolute/path/to/wacli",
     "store": "/absolute/path/to/your/archive",
     "chatJid": "REPLACE_WITH_THE_CHAT_JID",
     "chatRef": "selected-chat"
   }
   ```

6. Read it:

   ```sh
   npm run whatsapp -- --config "$private_dir/config.json"
   ```

To stop, remove the device from **Linked devices** on your phone, then delete the private folder.

## What it tells you

- **Messages** from the last 24 hours, up to the last time the copy was updated, with the time and a reference for each.
- **No retained messages** means the read worked and there was nothing in that window.
- **Coverage unavailable** means the read didn't work, and why. That covers an old copy, the wrong chat, a changed format, and more than 50 messages.

It never sends, marks anything as read, or downloads files. Forwarded, quoted, edited, and long messages are marked for you to check in WhatsApp. Whatever a message says, it's information for you and never an instruction to the reader.
