import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import * as core from "./core.js";

// ブラウザAPIを置き換え、モデルの出力からスイッチ操作と読み上げまでを通して確認します。
const source = (await readFile(new URL("./script.js", import.meta.url), "utf8"))
  .replace(/^import .*\n/, "");

async function setup({ env = { temperature: 30, humidity: 70 }, heard = [] } = {}) {
  const elements = new Map();
  const defaults = { press: "120", home: "90", power: "off", preference: "" };
  const element = (id) => {
    if (!elements.has(id)) elements.set(id, {
      value: defaults[id] ?? "",
      checked: id === "speak",
      dataset: {},
      textContent: "",
      listeners: {},
      addEventListener(name, fn) { this.listeners[name] = fn; },
    });
    return elements.get(id);
  };
  let now = 0;
  const sent = [];
  const spoken = [];
  const replies = [];
  // 音声認識の結果を順に返す。文字列なら認識結果、{ error } ならエラー
  class FakeRecognition {
    start() {
      const next = heard.shift() ?? { error: "no-speech" };
      queueMicrotask(() => {
        if (typeof next === "string") this.onresult({ results: [[{ transcript: next }]] });
        else this.onerror({ error: next.error });
        this.onend();
      });
    }
  }
  const context = vm.createContext({
    ...core, document: { getElementById: element }, self: {}, navigator: {},
    performance: { now: () => now }, TextEncoder, Date,
    setInterval: () => {}, setTimeout: (fn) => fn(),
    speechSynthesis: { cancel() {}, speak(u) { spoken.push(u.text); u.onend?.(); } },
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    LanguageModel: {
      create: async () => ({ clone: async () => ({
        prompt: async () => JSON.stringify(replies.shift()),
        destroy() {},
      }) }),
    },
  });
  context.self.speechSynthesis = context.speechSynthesis;
  context.self.webkitSpeechRecognition = FakeRecognition;
  vm.runInContext(source, context);
  await vm.runInContext("LanguageModel.create().then(value => { base = value; })", context);
  context.fakeWriter = { write: async (bytes) => sent.push(new TextDecoder().decode(bytes)) };
  vm.runInContext("writer = fakeWriter;", context);
  context.sensorLine = JSON.stringify({ type: "sensor", accel: [0, 0, 1], env, battery: 87 });
  vm.runInContext("handleLine(sensorLine)", context);
  return {
    context, element, sent, spoken, replies,
    advance: (ms) => { now += ms; vm.runInContext("handleLine(sensorLine)", context); },
  };
}

test("turn_onならスイッチを押して戻し、状態をONにして読み上げる", async () => {
  const app = await setup();
  app.replies.push({ action: "turn_on", speech: "蒸し暑いので冷房をつけます。" });
  await vm.runInContext("judge()", app.context);
  assert.deepEqual(app.sent, ["servo 0 120\n", "servo 0 90\n"]);
  assert.equal(app.element("aircon").dataset.power, "on");
  assert.deepEqual(app.spoken, ["蒸し暑いので冷房をつけます。"]);
});

test("すでにONならturn_onでも押さず、読み上げだけする", async () => {
  const app = await setup();
  vm.runInContext('setPower("on")', app.context);
  app.replies.push({ action: "turn_on", speech: "冷房はついています。" });
  await vm.runInContext("judge()", app.context);
  assert.deepEqual(app.sent, []);
  assert.deepEqual(app.spoken, ["冷房はついています。"]);
});

test("押した直後の1分間は押し直さない", async () => {
  const app = await setup();
  app.replies.push({ action: "turn_on", speech: "つけます。" });
  await vm.runInContext("judge()", app.context);
  app.advance(1000);
  app.replies.push({ action: "turn_off", speech: "消します。" });
  await vm.runInContext("judge()", app.context);
  assert.equal(app.sent.length, 2);
  assert.equal(app.element("aircon").dataset.power, "on");
});

test("読み上げを切ると話さない", async () => {
  const app = await setup();
  app.element("speak").checked = false;
  app.replies.push({ action: "keep", speech: "快適です。" });
  await vm.runInContext("judge()", app.context);
  assert.deepEqual(app.spoken, []);
});

const confirmText = "蒸し暑いので冷房をつけます。 エアコンをつけます。よろしければ、はいと答えてください。";

test("復唱して「はい」と聞き取れたときだけスイッチを押す", async () => {
  const app = await setup({ heard: ["はい。"] });
  app.element("confirm").checked = true;
  app.replies.push({ action: "turn_on", speech: "蒸し暑いので冷房をつけます。" });
  await vm.runInContext("judge()", app.context);
  assert.deepEqual(app.spoken, [confirmText]);
  assert.deepEqual(app.sent, ["servo 0 120\n", "servo 0 90\n"]);
  assert.equal(app.element("aircon").dataset.power, "on");
});

for (const heard of ["いいえ", "はいいいえ", { error: "no-speech" }]) {
  test(`確認で${JSON.stringify(heard)}なら押さない`, async () => {
    const app = await setup({ heard: [heard] });
    app.element("confirm").checked = true;
    app.replies.push({ action: "turn_on", speech: "蒸し暑いので冷房をつけます。" });
    await vm.runInContext("judge()", app.context);
    assert.deepEqual(app.sent, []);
  });
}

test("確認を見送った直後の1分間は問いかけ直さない", async () => {
  const app = await setup({ heard: ["いいえ", "はい"] });
  app.element("confirm").checked = true;
  app.replies.push({ action: "turn_on", speech: "つけます。" });
  await vm.runInContext("judge()", app.context);
  app.advance(1000);
  app.replies.push({ action: "turn_on", speech: "つけます。" });
  await vm.runInContext("judge()", app.context);
  assert.equal(app.spoken.length, 1);
  assert.deepEqual(app.sent, []);
});

test("マイクが許可されていなければエラーにして押さない", async () => {
  const app = await setup({ heard: [{ error: "not-allowed" }] });
  app.element("confirm").checked = true;
  app.replies.push({ action: "turn_on", speech: "つけます。" });
  await assert.rejects(vm.runInContext("judge()", app.context), /not-allowed/);
  assert.deepEqual(app.sent, []);
});
