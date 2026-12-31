# A reply that waits for your yes

Mom asks for a copy of the April electricity bill. Your assistant finds the bill, writes a reply the way you'd write to her, and shows it to you. Nothing goes out until you approve that exact message and file.

This runs on your computer with made-up people. "Sending" saves to a local file.

## Draft it

From the repo folder:

```sh
mkdir -p state
npm run bill -- init state/bill
npm run bill -- review state/bill
npm run bill -- draft state/bill parent examples/whatsapp-mirror-parent.json
```

The review shows Mom's question as **Open**. The draft shows who it's for, the exact words, what's in the file, and a `previewId`, which stands for all of that together.

## Say yes

Read the draft. If you're happy with it, replace `PASTE_PREVIEW_ID` with the one you were shown:

```sh
npm run bill -- approve state/bill parent PASTE_PREVIEW_ID --mock-send
npm run bill -- send state/bill parent
npm run bill -- review state/bill
```

The review now says **Sent, awaiting confirmation**. Run `send` again and you get the same receipt, and still one message.

Mom writes back. Bring in her reply, then review twice:

```sh
npm run bill -- receive state/bill parent examples/parent-bill-acknowledgment.json
npm run bill -- review state/bill
npm run bill -- review state/bill
```

The first review reports the request as closed and shows the evidence. The second has nothing new to say, so you don't hear about it again. Her sample reply belongs to the first draft in a new folder. If you edited or redrafted it, the two won't match and the reply is refused.

## Change your mind

Your bookkeeper wants the same bill. The facts are the same, and the tone isn't:

```sh
npm run bill -- draft state/bill bookkeeper examples/whatsapp-mirror-bookkeeper.json
npm run bill -- edit state/bill bookkeeper text "Attached is the April electricity bill, reference PF-APR."
```

The edit gives the draft a new `previewId`, so a yes to the first version no longer counts. The same happens if the person or the file changes.

## When it's interrupted

What if the computer stops right after sending, before it writes that down? Approve the bookkeeper's draft with its new `previewId`, then try it. The first `send` stops with an error on purpose:

```sh
npm run bill -- approve state/bill bookkeeper PASTE_NEW_PREVIEW_ID --mock-send
npm run bill -- send state/bill bookkeeper --crash-after-provider
npm run bill -- send state/bill bookkeeper
```

The second `send` looks for the first one, finds it, and fixes the record. Nothing goes out twice.

You can also drop a draft you haven't sent. `npm run bill -- cancel state/bill bookkeeper` does that and leaves the request open.

## What a real one adds

- **A yes that only you can give.** Here, anyone using your computer can type `approve`. In a real setup, take it from your own signed-in account, and check it in the code that sends.
- **A real check for "did it go out?"** Look at the actual conversation before trying again. A copy that hasn't updated yet proves nothing.
- **Your own voice.** The drafts here are fixed. The [draft-personal-reply skill](../workspace/skills/draft-personal-reply/SKILL.md) and your [voice guide](../workspace/VOICE.example.md) show an agent how to write yours.

The code is in [`src/whatsapp-reply.mjs`](../src/whatsapp-reply.mjs).
