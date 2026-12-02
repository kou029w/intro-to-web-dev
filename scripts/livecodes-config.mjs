// examples/<name>/ を LiveCodes の設定ファイル <out>/<name>/livecodes.json に書き出す
// livecodes.io/?config=<URL> で読み込めば GitHub API のレート制限を受けない
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [
  src = "examples",
  out = "book/examples",
  site = "https://kou029w.github.io/intro-to-web-dev/examples/",
] = process.argv.slice(2);

const read = (name, file) =>
  readFile(join(src, name, file), "utf8").catch(() => "");

for (const { name } of await readdir(src, { withFileTypes: true })) {
  const html = await read(name, "index.html");
  if (!html) continue;

  // style.css と script.js はエディターに分けて入れるので、HTML からは参照を外す
  const markup = html
    .replace(/<!doctype html>\s*|<\/?html[^>]*>\s*/gi, "")
    .replace(/\s*<link[^>]*href="style\.css"[^>]*>/, "")
    .replace(/\s*<script[^>]*src="script\.js"[^>]*><\/script>/, "");

  const config = {
    title: html.match(/<title>(.*?)<\/title>/)?.[1] ?? name,
    htmlAttrs: html.match(/<html\s([^>]*)>/)?.[1] ?? "",
    // core.js など、エディターに入れないファイルの相対パスを解決する
    head: `<base href="${site}${name}/">`,
    markup: { language: "html", content: markup },
    style: { language: "css", content: await read(name, "style.css") },
    script: { language: "javascript", content: await read(name, "script.js") },
  };

  await writeFile(join(out, name, "livecodes.json"), JSON.stringify(config));
}
