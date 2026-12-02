export const WINDOW_MS = 5000;
export const ACTIONS = ["turn_on", "turn_off", "keep"];
// スイッチを押した直後に押し直さないための待ち時間
export const PRESS_COOLDOWN_MS = 60000;

// 不快指数。70未満で快適、75以上で暑く感じる人が増え、80以上でほぼ全員が暑く感じるとされる
export function discomfortIndex(temperature, humidity) {
  const value = 0.81 * temperature + 0.01 * humidity * (0.99 * temperature - 14.3) + 46.3;
  return Math.round(value * 10) / 10;
}

export function summarize(samples, now, power) {
  const recent = samples.filter((s) => now - s.receivedAt <= WINDOW_MS);
  if (recent.length === 0 || now - recent.at(-1).receivedAt > 3000) {
    throw new Error("センサー値が届いていません。");
  }
  const env = recent.at(-1).env;
  if (!env || !Number.isFinite(env.temperature) || !Number.isFinite(env.humidity)) {
    throw new Error("温湿度センサーの値がありません。ENV Ⅲの接続を確認してください。");
  }
  return {
    temperatureC: env.temperature,
    humidityPercent: env.humidity,
    discomfortIndex: discomfortIndex(env.temperature, env.humidity),
    aircon: power,
  };
}

// モデルの出力を検証し、スイッチを押すべきかを返す。
// スイッチは押すたびにON/OFFが切り替わるので、現在の状態と同じ向きの指示では押さない。
export function shouldPress(result, power) {
  if (!result || !ACTIONS.includes(result.action) || typeof result.speech !== "string") {
    throw new Error("モデルの出力を受け付けられませんでした。");
  }
  if (power !== "on" && power !== "off") throw new Error("エアコンの状態が不明です。");
  return (result.action === "turn_on" && power === "off") ||
    (result.action === "turn_off" && power === "on");
}

export function servoCommand(value) {
  if (!Number.isInteger(value) || value < 0 || value > 180) {
    throw new Error("角度は0〜180度の整数で指定してください。");
  }
  return `servo 0 ${value}`;
}

// スイッチを押して戻す2行のコマンド
export function pressCommands(press, home) {
  return [servoCommand(press), servoCommand(home)];
}
