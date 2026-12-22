// Membuat public/sw.js dari template dengan ID build unik (invalidasi cache otomatis tiap build).
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const tpl = readFileSync(new URL("../public/sw.template.js", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const id = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 10)
  ?? createHash("sha1").update(`${pkg.version}:${Date.now()}`).digest("hex").slice(0, 10);
writeFileSync(new URL("../public/sw.js", import.meta.url), tpl.replaceAll("__BUILD_ID__", id));
console.log(`sw.js dibuat (build ${id})`);
