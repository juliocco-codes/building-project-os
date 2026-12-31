import { readMirrorConfig, readMirrorFixture, renderMirror } from "./whatsapp-mirror.mjs";

const [source, path, extra] = process.argv.slice(2);
if (!["--example", "--config"].includes(source) || !path || extra) {
  console.error("Use --example with a file from examples/, or --config with your own private config.");
  process.exitCode = 1;
} else {
  const result = source === "--example" ? readMirrorFixture(path) : readMirrorConfig(path);
  console.log(renderMirror(result).trim());
  if (result.coverage !== "complete") process.exitCode = 1;
}
