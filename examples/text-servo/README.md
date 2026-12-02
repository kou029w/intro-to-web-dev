# テキストでサーボモーターを動かす

[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/text-servo/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/text-servo/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/text-servo?file=script.js&view=preview)

文字で入力した指示を、Prompt APIで角度の変え方（JSON）に変換し、Web Serial APIでCore2に送るサンプルです。
Core2を接続しなくても、画面上の角度の変化で動作を確かめられます。

## 動かし方

Chrome 148以降で、このディレクトリを静的サーバーで配信して開いてください。

```bash
npm install
npm start
```

## 解説

このサンプルの背景にある仕組みは [テキストでサーボモーターを動かす](../../src/web-ai/hardware/text-servo.md) で解説しています。
