import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("static");
const destination = resolve("dist", "static");

mkdirSync(destination, { recursive: true });

for (const entry of readdirSync(source, { withFileTypes: true })) {
  if (entry.name === "react") continue;
  cpSync(resolve(source, entry.name), resolve(destination, entry.name), {
    recursive: true,
  });
}

cpSync(resolve(source, "sw.js"), resolve("dist", "sw.js"));
