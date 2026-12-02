# 制約カード

[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/constraint-cards/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?x=https://github.com/kou029w/intro-to-web-dev/tree/main/examples/constraint-cards)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/constraint-cards?file=script.js&view=preview)

グループワークの課題に足す条件を、「使う人」「使う場面」「追加の条件」の3つの山から1枚ずつランダムに引くページです。
引いた結果はURLのハッシュに残るので、URLを共有すると同じカードを表示できます。
カードの内容は`script.js`の`decks`にあり、項目を足せば山に加わります。

## 動かし方

このディレクトリを静的サーバーで配信して開いてください。

```bash
npm install
npm start
```

## 解説

使い方は [グループワーク](../../src/web-ai/hardware/group-work.md) で解説しています。
