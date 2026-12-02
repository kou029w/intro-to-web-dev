# センサー値をPrompt APIで解説させる

> **Note**\
> このページは2026年12月の研修に向けて編集中です。内容は変更されることがあります。

[センサー値を表示する](sensor-monitor.md)と[温湿度センサーをつなぐ](env-sensor.md)で受け取ったセンサー値を、今度はPrompt APIに渡して装置の状態を判断させます。
Core2のボタンを押すと、ブラウザの中の言語モデルが「揺れが続いているので固定を確認してください」のようなコメントを返す仕組みを作ります。

## サンプル

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/web-serial-sensor-ai)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/web-serial-sensor-ai/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/web-serial-sensor-ai/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/web-serial-sensor-ai?file=script.js&view=preview)

<iframe loading="lazy" allow="serial; language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/web-serial-sensor-ai/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

## 動かしてみる

「接続」を押してCore2を選び、数秒待ってから「今の状態を説明する」を押します。
「モデルに渡した文」に直近約3秒間のセンサーの集計が、「モデルの判断」に正常、注意、警告のいずれかとコメントが表示されます。
「判断を読み上げる」にチェックが入っていれば、判断の結果が音声でも読み上げられます。

続けて、Core2を手に持って揺らしながら、画面下の左ボタン（A）を押してみます。
ブラウザのボタンを押さなくても判断が始まり、揺れについてのコメントが返ってきます。
Core2を裏返して置いた場合や、ENV Ⅲに息を吹きかけて湿度を上げた場合も試してみましょう。

## 数値をそのまま渡さない

センサーは100ミリ秒ごとに加速度と角速度を送ってきますが、この数値の列をそのままモデルに渡しても、よい判断は得られません。
Gemini Nanoは端末上で動く小型のモデルで、「加速度の標準偏差0.04Gは揺れとして大きいのか」のような、機器ごとに異なる尺度の知識を持っていないからです。
[Prompt API](../prompt-api/index.md)で天気コードを日本語のラベルに変換したのと同じく、数値の解釈はコードで済ませてからモデルに渡します。

![気象APIの天気コード61を、コードで「雨」というラベルに変換してからPrompt APIに渡し、やさしい説明文を得る流れ](../assets/slides/day1-labels.webp)

サンプルの`summarize()`は、直近30件のセンサー値から次の値を計算し、ラベルを付けます。
温度と湿度は1秒に1回しか変わらないので、集計せずに最新の値を使います。

| 項目 | 計算方法                                         | ラベルの例                       |
| ---- | ------------------------------------------------ | -------------------------------- |
| 傾き | 加速度の平均から、重力の向きと画面の法線のなす角 | ほぼ水平、少し傾いている、裏返し |
| 揺れ | 加速度の大きさの標準偏差                         | 静止、小さな揺れ、大きな揺れ     |
| 回転 | 角速度の大きさの最大値                           | （数値のみ）                     |
| 落下 | 加速度の大きさが0.3Gを下回った瞬間があるか       | あり、なし                       |
| 温度 | ENV Ⅲの最新の値                                  | （数値のみ）                     |
| 湿度 | ENV Ⅲの最新の値                                  | 乾燥、ふつう、多湿               |

その結果、モデルには次のような文が渡ります。

```text
直近2.9秒間のセンサーの集計です。
- 傾き: 3度（ほぼ水平）
- 揺れ: 標準偏差0.044G（小さな揺れ）
- 回転: 最大151度/秒
- 自由落下に近い瞬間: なし
- 温度: 25.3℃
- 湿度: 48%（ふつう）
- バッテリー: 87%（充電していない）
```

ENV Ⅲをつないでいないときは、温度と湿度の2行を「温度と湿度: ENV Ⅲが未接続のため不明」の1行に置き換えます。
`env`が`null`のまま`toFixed()`を呼ぶと例外になるので、[温湿度センサーをつなぐ](env-sensor.md#値がnullの場合に備える)と同じく、先に`null`でないことを確かめます。

ラベルの境目（揺れなら0.02Gと0.1G、湿度なら40%と70%）は、目安として置いた値です。
[モニターのサンプル](sensor-monitor.md)で、Core2を置いたときと揺らしたときの値を見比べて調整してください。
取り付ける場所や用途が変われば、適切な境目も変わります。

傾きの計算は、Core2を画面を上にして置いたときに、加速度のz軸が約+1Gを示すことを前提にしています（[軸の向き](m5stack-setup.md#core2の各部)）。
モニターのグラフで、画面を上にして置いたときにz軸が約-1Gを示していたら、`summarize()`の`mean[2]`の符号を反転させてください。

## 判断結果を構造化出力で受け取る

モデルには、コメントの文章と、正常かどうかの判定を返してもらいます。
判定は画面の色分けに使うため、`responseConstraint`のJSON Schemaで3つの値のどれかに限定します。

```js
const schema = {
  type: "object",
  properties: {
    comment: { type: "string" },
    level: { type: "string", enum: ["normal", "warning", "alert"] },
  },
  required: ["comment", "level"],
};
```

`enum`で値を列挙しておくと、モデルの出力はこの3つのどれかになります。
「注意が必要」「やや異常」のような表記の揺れを、コードの側で吸収する必要がありません。

スキーマで`comment`を`level`より先に並べているのにも、理由があります。
モデルは出力を先頭から1語ずつ生成し、JSONのプロパティはスキーマに並べた順に出力されることが多いからです。
先にコメントを書かせれば、モデルはそのコメントを踏まえて判定を選べます。
判定を先に書かせると、根拠を書く前に結論を決めることになります。

ただし、スキーマが保証するのは出力の形までです。
`level`が3つの値のどれかになることは保証されても、その判定が集計の内容と合っているかまでは保証されません。

![モデルの返答のJSONは、形はスキーマどおりでも、快晴なのに`needsUmbrella`が`true`のように中身が合わないことがある](../assets/diagrams/schema.svg)

## セッションを複製して使い回す

判断のたびにシステムプロンプト付きのセッションを`LanguageModel.create()`で作り直すと、モデルがシステムプロンプトを毎回読み込み直すことになり、応答が遅くなります。
サンプルでは、システムプロンプトだけを持つ元のセッションを1つ作っておき、判断のたびに`clone()`で複製して使います。

```js
const base = await getBaseSession();
const session = await base.clone();
const result = JSON.parse(
  await session.prompt(summary, { responseConstraint: schema }),
);
session.destroy();
```

複製したセッションは、元のセッションのシステムプロンプトを引き継ぎますが、複製したあとの会話は元のセッションに残りません。
そのため、前回の判断の内容が次の判断に影響することはありません。
使い終えた複製は`destroy()`で破棄します。

## Core2のボタンで判断を始める

サンプルでは、ブリッジから`{"type": "button", "name": "A"}`が届いたときにも、ボタンを押したときと同じ`explain()`を呼び出しています。

```js
function handleMessage(message) {
  if (message?.type === "sensor") {
    // センサー値を記録する
  } else if (message?.type === "button" && message.name === "A") {
    explain();
  }
}
```

このページでは、データは主にCore2からブラウザへ流れています。
ボタンの押下もセンサー値と同じくデータとして送ることで、機器の側から処理を始められます。
現場に置いた機器のボタンで、PCの画面を見なくても判断を依頼できる、という使い方です。

ただし、モデルが未ダウンロードの状態では、Core2のボタンからは判断を始められません。
[Prompt API](../prompt-api/index.md)で説明したとおり、ダウンロードを伴うセッションの作成は、ブラウザ上のクリックなどのユーザー操作の延長でしか呼び出せないからです。
シリアル経由で届いたボタンの押下は、ブラウザにとってのユーザー操作に当たりません。
初回は画面の「今の状態を説明する」を押してモデルを準備してください。

## 判断を声で読み上げる

Core2のボタンで判断を始められても、結果を知るにはPCの画面を見に行く必要があります。
サンプルでは、モデルの判断をSpeech Synthesis APIで読み上げ、結果も画面を見ずに受け取れるようにしています。

```js
function speak(text) {
  if (!speakEl.checked || !("speechSynthesis" in self)) return;
  speechSynthesis.cancel(); // 前の判断の読み上げが残っていれば止める
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  speechSynthesis.speak(utterance);
}
```

`explain()`は、判断を画面に表示したあとで`speak()`を呼び出し、「注意。揺れが続いているので固定を確認してください」のように、判定のラベルとコメントを続けて読み上げます。
読み上げる文章は、新たに作る必要がありません。
システムプロンプトでコメントを50文字以内に指定しているので、モデルの判断はそのまま数秒で読み終わる長さの要約になっています。

`lang`には`"ja-JP"`を指定します。
指定しないとページやブラウザの既定の言語の音声が選ばれ、日本語の文章を英語の発音で読み上げることがあります。
端末に日本語の音声が入っていない場合（Linuxでは珍しくありません）は、日本語として読み上げられません。

読み上げの途中でもう一度ボタンを押すと、前の判断を読み終える前に次の判断が出ることがあります。
`speechSynthesis.speak()`は読み上げを順番待ちの列に追加するので、そのままでは古い判断を読み終えるまで新しい判断が始まりません。
先に`cancel()`で列を空にして、最新の判断だけを読み上げます。

Chromeでは、ページ上でクリックなどのユーザー操作が一度もないうちは、`speechSynthesis.speak()`を呼び出しても音が出ません。
このサンプルでは、最初に画面の「接続」を押すので、Core2のボタンから始めた判断も読み上げられます。

## 試してみよう

- システムプロンプトの「机の上に置いた計測装置の見守り担当」を、「運搬中の荷物の見守り担当」に変えてみましょう。同じ揺れに対する判定はどう変わるでしょうか。
- 右ボタン（C）を押したときに、判断ではなく「今の状態を一言で」の説明を返すようにしてみましょう。
- 判定が`alert`になったときに、`servo`コマンドを送ってサーボモーターを動かしてみましょう（[サーボモーターを動かす](servo.md)のあとで）。
