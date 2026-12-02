# 温湿度からエアコンをつけて読み上げる

> **Note**\
> このページは2026年12月の研修に向けて編集中です。内容は変更されることがあります。

温湿度センサーの値から、エアコンをつけるか消すかをPrompt APIに判定させます。
判定に従ってサーボモーターでエアコンのスイッチを押し、判断の理由を音声で読み上げます。

読み上げには、Web Speech APIの音声合成（`speechSynthesis`）を使います。
[Speech Recognition API](speech-recognition.md)が音声を文字列に変換するのに対し、音声合成は文字列を音声に変換します。

ENV Ⅲは[温湿度センサーをつなぐ](env-sensor.md)でPort Aに、サーボモーターは[サーボモーターを動かす](servo.md)でPort Bにつないだ状態で始めます。

## サンプルを起動する

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/aircon-assistant)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/aircon-assistant/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/aircon-assistant/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/aircon-assistant?file=script.js&view=preview)

「モデルを準備」を押してから「Core2に接続」を押します。
Core2は1秒間隔で温湿度を送り、画面には温度、湿度、不快指数、エアコンの状態が表示されます。
ENV Ⅲの値は1秒に1回しか更新されないため、送信間隔も1秒にしています。

サーボホーンがエアコンのスイッチ（またはリモコンのボタン）に当たるように、サーボモーターを固定します。
「押す角度」でスイッチが押し込まれ、「戻す角度」で離れるように、[サーボモーターを動かす](servo.md)の手順で角度を確かめてから設定してください。
エアコンがない場合は、画面の「エアコンの状態」の表示とサーボホーンの動きで確認します。

## Prompt APIに判定させる

「今すぐ判断」を押すと、サンプルは次のような集計と、入力欄の「利用者の希望」をモデルに渡します。

```json
{
  "temperatureC": 28.4,
  "humidityPercent": 66.2,
  "discomfortIndex": 78.1,
  "aircon": "off"
}
```

**不快指数**は、温度と湿度から蒸し暑さを表す指標です。
70未満で快適、75以上で暑く感じる人が増え、80以上ではほぼ全員が暑く感じるとされます。
この目安はシステムプロンプトにも書いてあり、モデルは数値と希望を合わせて判断します。

モデルは操作と読み上げ文を返します。
`responseConstraint`で操作を`turn_on`、`turn_off`、`keep`に限定します。

```js
const decisionSchema = {
  type: "object",
  properties: {
    action: { type: "string", enum: ["turn_on", "turn_off", "keep"] },
    speech: { type: "string" },
  },
  required: ["action", "speech"],
  additionalProperties: false,
};
```

モデルが返す出力の例です。
出力例は説明用であり、文言は実行ごとに変わります。

```json
{
  "action": "turn_on",
  "speech": "蒸し暑くなってきたので、冷房をつけます。"
}
```

境目の数値をコードに書けば、モデルなしでも判定はできます。
Prompt APIに任せると、「暑がりなので早めにつけたい」「寒がりなので28度までは我慢したい」のような、数値の条件に書きにくい希望を判断に含められます。
希望を書き換えて、同じ温湿度でも判定が変わるかを試してください。

## スイッチを押して読み上げる

コードはモデルの出力を検証してから、スイッチを押すかどうかを決めます。
エアコンのスイッチは押すたびにON/OFFが切り替わるため、`turn_on`でもすでにONなら押しません。

```js
export function shouldPress(result, power) {
  if (!result || !ACTIONS.includes(result.action) || typeof result.speech !== "string") {
    throw new Error("モデルの出力を受け付けられませんでした。");
  }
  return (result.action === "turn_on" && power === "off") ||
    (result.action === "turn_off" && power === "on");
}
```

押すと判断した場合は、`servo 0 120`で押し込み、0.5秒後に`servo 0 90`で戻します（角度は設定値）。
モデルには角度を生成させず、コードが設定値を0〜180度の整数として検証します。
押した直後の1分間は、モデルが逆の判定を返しても押し直しません。

ブラウザはエアコンの実際の状態を測っていません。
スイッチを押した回数から状態を推定しているだけなので、最初に「現在の状態を合わせる」で実機に合わせ、ずれたら直してください。

最後に、モデルが返した`speech`を読み上げます。

```js
const utterance = new SpeechSynthesisUtterance(result.speech);
utterance.lang = "ja-JP";
speechSynthesis.speak(utterance);
```

Chromeは、ページを一度も操作していない状態での読み上げを止めることがあります。
「今すぐ判断」や自動判断のチェックボックスを押した後であれば、読み上げられます。

## 自動で判断させる

可動範囲を確認したら、「15秒ごとに自動で判断します」を有効にします。
ENV Ⅲに息を吹きかけるか手で包んで温度と湿度を上げ、モデルが`turn_on`を返してスイッチが押されることを確認してください。
推論中は次の判断を始めません。

`sent`の記録はコマンドを送ったことを示すだけで、エアコンがついた証拠ではありません。
スイッチが押されたかどうかは、エアコン本体の表示を目で確認します。
