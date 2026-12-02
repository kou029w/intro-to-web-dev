import assert from "node:assert/strict";
import { test } from "node:test";
import { discomfortIndex, summarize, shouldPress, pressCommands, servoCommand, isAffirmative, confirmationText } from "./core.js";

test("不快指数を計算する", () => {
  assert.equal(discomfortIndex(25, 50), 71.8);
  assert.equal(discomfortIndex(30, 70), 81.4);
  assert.equal(discomfortIndex(20, 40), 64.7);
});

test("最新の温湿度と不快指数、エアコンの状態をまとめる", () => {
  const samples = [
    { env: { temperature: 27, humidity: 60 }, receivedAt: 0 },
    { env: { temperature: 28, humidity: 65 }, receivedAt: 1000 },
  ];
  assert.deepEqual(summarize(samples, 1500, "off"), {
    temperatureC: 28,
    humidityPercent: 65,
    discomfortIndex: discomfortIndex(28, 65),
    aircon: "off",
  });
});

test("受信停止やENV Ⅲなしでは判断しない", () => {
  const samples = [{ env: { temperature: 27, humidity: 60 }, receivedAt: 0 }];
  assert.throws(() => summarize(samples, 4000, "off"), /届いていません/);
  assert.throws(() => summarize([], 0, "off"), /届いていません/);
  assert.throws(() => summarize([{ env: null, receivedAt: 0 }], 0, "off"), /ENV/);
});

test("現在の状態と逆向きの指示のときだけスイッチを押す", () => {
  assert.equal(shouldPress({ action: "turn_on", speech: "" }, "off"), true);
  assert.equal(shouldPress({ action: "turn_on", speech: "" }, "on"), false);
  assert.equal(shouldPress({ action: "turn_off", speech: "" }, "on"), true);
  assert.equal(shouldPress({ action: "turn_off", speech: "" }, "off"), false);
  assert.equal(shouldPress({ action: "keep", speech: "" }, "off"), false);
});

test("決めた形でない出力を拒否する", () => {
  for (const result of [null, {}, { action: "cool", speech: "" }, { action: "turn_on" }]) {
    assert.throws(() => shouldPress(result, "off"), /受け付けられません/);
  }
  assert.throws(() => shouldPress({ action: "turn_on", speech: "" }, "unknown"), /不明/);
});

test("押して戻す角度を検証する", () => {
  assert.deepEqual(pressCommands(120, 90), ["servo 0 120", "servo 0 90"]);
  for (const value of [-1, 181, 90.5, NaN]) assert.throws(() => servoCommand(value), /0〜180/);
});

test("「はい」だけを承諾とみなす", () => {
  for (const text of ["はい", "はい。", " はい！"]) assert.equal(isAffirmative(text), true, text);
  for (const text of ["", "いいえ", "はいいいえ", "はいはい", "いいえはい", undefined]) {
    assert.equal(isAffirmative(text), false, String(text));
  }
});

test("確認の文で操作を復唱する", () => {
  assert.equal(
    confirmationText({ action: "turn_off", speech: "涼しくなったので消します。" }),
    "涼しくなったので消します。 エアコンを消します。よろしければ、はいと答えてください。",
  );
});
