# Prompt APIサンプル集

> **Note**\
> このページは2026年12月の研修に向けて編集中です。内容は変更されることがあります。

[Prompt APIサンプル](https://github.com/kou029w/intro-to-web-dev/tree/main/examples)を、インストールなしでオンラインエディター上で動かせます。
[LiveCodes](https://livecodes.io/) と [StackBlitz](https://stackblitz.com/) は、どちらもGitHubリポジトリのディレクトリを直接読み込んで実行できるオンラインエディターです。
コードを直接書き換えて、その場で挙動を確認できます。
「Demo」は、このサイトに置いたサンプルをそのまま新しいタブで開きます。
オンラインエディターが混み合っているときや、GitHubからの読み込みが制限されたときに使ってください。

Open-Meteoの気象データのサンプルは、[Prompt API](index.md)で順を追って解説しています。
ほかのサンプルの仕組みは、GitHubの各ディレクトリにあるREADMEとコードで確認できます。

Day1のこの時間（45分）では、まずプレイグラウンドを動かし、続けてミニチャレンジで作るものに近いサンプルを1つ選んで動かします。
どのサンプルでも、入力、プロンプト、出力の対応を確かめます。

## Prompt API プレイグラウンド

システムプロンプト、ユーザープロンプト、JSON Schemaを自由に入力して、応答をストリーミングで確認できる汎用プレイグラウンドです。
確かめること：システムプロンプトやJSON Schemaを変えたときに、同じユーザープロンプトへの応答がどう変わるか。
システムプロンプトを「入力文を3行に要約してください。」や「入力文を英語に翻訳してください。」に変えると、同じ画面で要約や翻訳も試せます。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-playground)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-playground/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-playground/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-playground?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-playground/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

## 類義語検索

入力と正しい出力の例を何組かプロンプトに並べて応答の形を示す**n-shotプロンプティング**と、`clone()`によるセッション複製を確認できるサンプルです。
確かめること：並べた例の形と、入力した語に対する応答の形が一致しているか。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-synonym-finder)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-synonym-finder/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-synonym-finder/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-synonym-finder?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-synonym-finder/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

## 気象データの説明（Open-Meteo）

APIキー不要のOpen-Meteoから、入力した地名（Tokyo / Osaka / Kyotoなど）の気象データを取得し、自然な日本語の説明と構造化出力（傘の要否判定）に変換します。
地名から緯度経度への変換にもAPIキー不要のジオコーディングAPIを使っています。
確かめること：取得した気象データ、モデルに渡した文、説明と傘の判定の対応。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-weather-open-meteo)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-weather-open-meteo/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-weather-open-meteo/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-weather-open-meteo?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-weather-open-meteo/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

## 気象データの説明（wttr.in）

wttr.inの`format=j1`から取得した英語の天気表現を、日本語に訳しながら説明させます。
確かめること：英語の天気表現と、日本語の説明の対応。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-weather-wttr)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-weather-wttr/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-weather-wttr/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-weather-wttr?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-weather-wttr/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

## 画像を説明してもらう

選択した画像ファイルをPrompt APIに渡し、内容を日本語で説明させます。
確かめること：画像に写っているものと、説明の対応。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-image)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-image/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-image/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-image?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-image/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

## 音声を文字起こしする

マイクで5秒録音した音声を、Prompt APIにそのまま渡して文字起こしします。
確かめること：話した内容と、文字起こしの対応。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-audio)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-audio/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-audio/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-audio?file=script.js&view=preview)

<iframe loading="lazy" allow="microphone; language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-audio/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>

<!--
## コンテキスト使用量の管理

`session.contextUsage`/`contextWindow`を監視し、モデル自身に会話を要約させて圧縮します。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-context-window)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-context-window/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-context-window/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-context-window?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-context-window/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>
-->
<!--
## ツール呼び出し（天気ツール）

`tools`オプションで、モデルが必要に応じて`get_weather`関数を自分で呼び出す様子を確認できます。実験的な機能のため、Chromeのフラグ有効化が必要な場合があります。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-tool-use)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-tool-use/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-tool-use/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-tool-use?file=script.js&view=preview)

<iframe loading="lazy" allow="language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-tool-use/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>
-->

## 書き起こしのフィラー除去

録音した音声をストリーミングで文字起こしし、続けてフィラー（言い淀み）をストリーミングで除去する2段階パイプラインです。
確かめること：1段目の文字起こしと、2段目でフィラーを除いた文の対応。

[![View on GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-filler-cleanup)
[![Demo](https://img.shields.io/badge/Demo-0969da)](https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-filler-cleanup/)
[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757)](https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-filler-cleanup/livecodes.json)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/kou029w/intro-to-web-dev/tree/main/examples/prompt-api-filler-cleanup?file=script.js&view=preview)

<iframe loading="lazy" allow="microphone; language-model" src="https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/prompt-api-filler-cleanup/livecodes.json" style="width:100%; height:680px; border:0; border-radius:0.5rem;"></iframe>
