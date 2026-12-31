import { familyEveningReview, replyCommand } from "./whatsapp-reply.mjs";

const today = () => {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
};

const [command, dir, name, ...args] = process.argv.slice(2);
try {
  if (command === "review") {
    if (!dir || name) throw new Error("review takes only the state directory.");
    console.log(familyEveningReview(dir, today()));
  } else console.log(JSON.stringify(replyCommand(command, dir, name, args), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
