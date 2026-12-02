# サーボモーターを動かす

[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/web-serial-servo/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/web-serial-servo/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/web-serial-servo?file=script.js&view=preview)

スライダーで、M5StackのGPIOに接続したサーボモーターの角度を指定するサンプルです。
サーボモーターを安全に動かせる角度の範囲（可動範囲）を確かめるために使います。

## 動かし方

Chrome 89以降で、このディレクトリを静的サーバーで配信して開いてください。

```bash
npm install
npm start
```

## 解説

このサンプルの背景にある仕組みは [サーボモーターを動かす](../../src/web-serial/servo.md) で解説しています。
