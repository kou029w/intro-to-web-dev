# 温湿度からエアコンをつけて読み上げる

[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/aircon-assistant/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/aircon-assistant/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/aircon-assistant?file=script.js&view=preview)

温湿度センサーの値と利用者の希望から、エアコンをつけるか消すかをPrompt APIに判定させ、サーボモーターでスイッチを押し、判断をWeb Speech APIの音声合成で読み上げるサンプルです。
スイッチを押す前に判断を復唱し、音声認識で「はい」と聞き取れたときだけ押します。

## 起動

```bash
npm install
npm start
```

表示されたlocalhostのURLをブラウザで開きます。
Chrome 148以降でPrompt APIの動作を確認し、M5Stack Core2に隣の`m5stack-serial-bridge`を書き込んでください。
操作手順は[教材](https://kou029w.github.io/intro-to-web-dev/web-ai/hardware/aircon-assistant.html)を参照してください。

## 確認

```bash
npm test
```

温湿度の集計、モデルの出力の検証、スイッチ操作と読み上げ、音声での確認を、ブラウザAPIを置き換えて確認します。
実機、音声合成と音声認識、Prompt APIの推論は、このテストでは確認しません。
