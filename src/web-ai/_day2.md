---
marp: true
theme: training
lang: ja
size: 16:9
paginate: true
transition: fade 0.3s
title: Day 2 サイバーフィジカルシステムプラットフォームとしての Web
---

<!-- _class: cover seq -->
<!-- _paginate: false -->
<!-- _backgroundImage: url('assets/avatar-wave.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

![WebDINO Japan](assets/webdino-logo-horizontal.svg)

## Day 2

# サイバーフィジカルシステム<br>プラットフォームとしての Web

Web Serial API で M5Stack Core2 をつなぎ、測って、判断して、動かす

> 2026年12月2日　10:00〜17:00

---

<!-- _class: cols timetable -->

<style scoped>
section.timetable h1 { margin-bottom: 8px; }
section.timetable table { font-size: 20px; }
section.timetable th, section.timetable td { padding-top: 1px; padding-bottom: 1px; }
</style>

# 今日の時間割

### **午前**

| 時刻 | 内容 |
| --- | --- |
| 10:00 | Day 1 の振り返り、機材の配布 |
| 10:10 | 参加者の自己紹介 |
| 10:30 | Core2 の動作確認 |
| 10:45 | Web Serial API の基礎 |
| 11:10 | センサー値をモニターする |
| 11:30 | 〜昼休み〜 |

### **午後**

| 時刻 | 内容 |
| --- | --- |
| 12:30 | 温湿度センサーをつなぐ |
| 12:45 | センサー値を Prompt API で解説させる |
| 13:10 | サーボを配線し、可動範囲を記録する |
| 13:35 | テキストでサーボを動かす |
| 14:05 | Speech Recognition API の基礎 |
| 14:20 | 声でサーボを動かす |
| 14:30 | センサーと音声をつなぐ |
| 15:20 | グループワーク |
| 16:10 | 成果の共有 |
| 16:25 | 質疑とディスカッション |

> 休憩は 13:55、15:10 に10分ずつ　昼休み 11:30〜12:30　17:00 終了

---

<!-- _class: seq -->
<!-- _backgroundImage: url('assets/avatar-wave.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

# 参加者の自己紹介

1人2分ほどで

1. 名前と、ふだんの仕事
1. Day 1 のミニチャレンジで作ったもの
1. 自分の現場で、*測っている値*か*動かしている機器*を1つ

> 例：恒温槽の温度、検査装置の判定結果、搬送装置の速度

---

<!-- _class: cols -->
<!-- _backgroundImage: url('assets/avatar-laptop.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

# 機材

### **本体とセンサー**

- M5Stack Core2 for AWS
- USB-C ケーブル（データ通信対応）
- 温湿度センサー ENV Ⅲ

### **サーボまわり**

- マイクロサーボ1個
- HY2.0-4P → 2.54mm 変換ケーブル

どれも1人1組。全員が自分の Core2 とサーボで演習する

---

<!-- _class: part -->
<!-- _backgroundImage: url('assets/avatar-point-left.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

PART 1

# Web から現実の機器へ

## 背景

---

<!-- _class: flow seq -->

# 現実を測り、判断し、動かす

1. センサー
   - 現実を測る
1. **ブラウザー**
   - 集計して、AI が判断する
1. アクチュエーター
   - 現実を動かす

測った値を計算機の側で処理し、結果を現実へ返す仕組みを、サイバーフィジカルシステム（CPS）と呼ぶ

> 工場の設備監視や、ヘルスケア機器の計測と記録も、この形をしている

---

<!-- _class: cols seq -->

# 今日のサーボで回す1周

### **Core2 とサーボ**

- 加速度と角速度を100ミリ秒ごとに送る
- 届いたコマンドどおりにサーボを回す

### **ブラウザーの1ページ**

- 値を集計してラベルを付ける（JavaScript）
- 状態と言葉の指示を判断する（Prompt API）
- 角度を検証してコマンドを送る（Web Serial API）
- 判断と応答を記録する（OPFS）

サーバーは置かない。止めるのも直すのも、このページの中で済む

---

<!-- _class: compare late-note -->

# Web は少しずつ、機器に手を伸ばしてきた

| 時期 | 届いた先 | API |
| --- | --- | --- |
| 2010年代前半 | 位置、カメラ、マイク | Geolocation API、`getUserMedia()` |
| 2017年 | Bluetooth、USB | Web Bluetooth、WebUSB |
| 2021年 | シリアル、HID | Web Serial API、WebHID |
| 2026年 | Firefox でもシリアル | Web Serial API（Firefox 151） |

> 2017年と2021年は Chrome での対応。どれも、利用者が機器を選んで許可したときだけ届く

---

<!-- _class: cols seq -->

# なぜ USB シリアルなのか

### **開発の現場で一番多い通信路**

- マイコンの開発ボードの多くが、USB シリアル変換チップを載せている
- 書き込みもログの確認も、同じポートで行う
- テキストを1行送るだけなら、手で打って確かめられる

### **WebUSB との違い**

- WebUSB は、OS のドライバーがつかんでいない機器にしか届かない
- Web Serial API は、OS のシリアルドライバーの上で動く
- 既存の機器を、ファームウェアを変えずにつなげることが多い

---

<!-- _class: compare -->

# 保守用アプリを配る代わりに、URL を配る

|  | 専用の保守用アプリ | Web アプリ |
| --- | --- | --- |
| 配布 | OS ごとのインストーラー | URL |
| 更新 | 再配布して入れ直す | 再読み込みで最新版 |
| 対応 OS | OS ごとに作り、検証する | 同じコードが動く |
| 管理者権限 | インストールに必要なことがある | USB シリアルのドライバーだけ |

機器の設定、ログの回収、出荷前の動作確認の画面を、ブラウザーに移せる

---

<!-- _class: compare late-note -->

# 同じコードが、Chrome でも Firefox でも

| ブラウザー | 対応 | 補足 |
| --- | --- | --- |
| Chrome、Edge | デスクトップ版 89 以降 | 追加の設定は不要 |
| Firefox | 151 以降（2026年5月） | サイト権限アドオンで許可する |
| Safari | 非対応 | |

```js
const port = await navigator.serial.requestPort(); // クリックの中で呼ぶ
await port.open({ baudRate: 115200 });
```

> 対応ブラウザーが増えると、「Chrome で開いてください」と断る場面が減る

---

<!-- _class: part -->

PART 2

# Core2 をつなぐ

## 配線とブリッジ

---

<!-- _class: split -->

# `ping` で応答を確かめる

```json
{
  "board": "core2",
  "servo": true,
  "channels": 2,
  "imu": true,
  "env": false,
  "type": "ok",
  "command": "ping"
}
```

モニターのサンプルの「コマンドを送る」欄から `ping` を送る

**`"board": "unknown"`**
ブリッジの `BOARD` を指定して書き込み直す

**`"env": false`**
ENV Ⅲ はまだつないでいない。つなぐのは PART 4

---

<!-- _class: proto -->

# ブリッジとの取り決め

コマンドは1行のテキスト、応答は1行の JSON

| コマンド | 動作 |
| --- | --- |
| `ping` | 生存確認。機種、チャンネル数、センサーの有無 |
| `servo 0 90 1 45` | チャンネルごとの角度（0〜180度） |
| `release` | 信号を止めて脱力させる |
| `sensor on` / `off` | センサー値の送信を開始、停止 |
| `sensor 500` | 送信間隔をミリ秒で指定（既定は100） |

```json
{"type": "error", "command": "servo", "message": "angle out of range: 200"}
```

> コマンドは人が手で打って確かめられるようにテキスト、応答は `JSON.parse()` だけで読めるように JSON

---

<!-- _class: part -->

PART 3

# Web Serial API の基礎

## 受け取る、送る

---

<!-- _class: port -->

# ポートは利用者が選ぶ

```js
button.addEventListener("click", async () => {
  const port =
    await navigator.serial.requestPort();
  await port.open({ baudRate: 115200 });
});
```

* 選択画面はクリックなどの操作からしか開けない
* 許可したポートは、次から `getPorts()` で取れる
* `https://` か `http://localhost` のページで使う

1. **接続するシリアルポートを選択**
1. USB Serial (COM3)
1. Bluetooth 接続ポート (COM5)
1. `接続`

---

<!-- _class: wire punch -->

# 届くのは「断片」であって「行」ではない

- {"type":"sensor","acc
- el":[0.01,-0.02,0.99]}**\n**{"type":"but
- ton","name":"A"}**\n**

```js
buffer += decoder.decode(value, { stream: true });
const lines = buffer.split("\n");
buffer = lines.pop(); // 改行がまだ届いていない残り
for (const line of lines) handleLine(line);
```

改行までためてから、1行として扱う

---

<!-- _class: servo punch -->

# 送るときは、改行まで

```js
await writer.write(new TextEncoder().encode("servo 0 90\n"));
```

**servo 0 90**\n

チャンネル0のサーボを90度に

改行がないと、Core2 はコマンドの続きを待ち続ける

---

<!-- _class: part -->

PART 4

# センサー値を読む

## モニターと Prompt API

---

# 加速度の3軸

![w:1040 M5Stack Core2 の加速度センサーの3軸。X+ は右の側面、Y+ は画面の上端、Z+ は画面の表の向き](assets/diagrams/core2-axes.svg)

---

<!-- _class: seq -->

# 静止時と揺れたときの値

![w:1120 机に置いたときと傾けたときの X、Y、Z 軸の値（イメージ）](assets/diagrams/sensor-bars.svg)

`sensor 500` でグラフの伸びが遅くなる

---

# ENV Ⅲ をつなぐ

![w:1040 ENV Ⅲ と Core2 の Port A を付属の Grove ケーブルでつなぐ配線。黒 GND、赤 5V、黄 G32（SDA）、白 G33（SCL）](assets/diagrams/wiring-env.svg)

> Port A（赤）へ。息を吹きかけると、モニターの湿度が数秒で上がる

---

<!-- _class: aggregate -->

# 何を集計してから渡すか

直近30件（100ミリ秒ごと、約3秒）から計算し、ラベルを付ける

| 項目 | 計算 | ラベル |
| --- | --- | --- |
| 傾き | 加速度の平均と画面の法線のなす角 | ほぼ水平、裏返し など |
| 揺れ | 加速度の大きさの標準偏差 | 静止、小さな揺れ、大きな揺れ |
| 回転 | 角速度の大きさの最大値 | 数値のみ |
| 落下 | 大きさが 0.3G を下回った瞬間 | あり、なし |
| 温湿度 | ENV Ⅲ の最新の値 | 乾燥、ふつう、多湿（湿度） |

揺れの境目（0.02G と 0.1G）は目安。モニターで見た静止時と揺れの値で決め直す

> Core2 のボタン A でも判断が始まる。モデルの準備は、初回だけ画面のボタンから

---

<!-- _class: part -->
<!-- _backgroundImage: url('assets/avatar-think.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

PART 5

# サーボを動かす

## サーボと音声

---

# サーボを配線する

![w:1040 Core2 の配線の全体。左の ENV Ⅲ は Port A に Grove ケーブルで、右のマイクロサーボは Port B に変換ケーブルで直接つなぐ](assets/diagrams/wiring.svg)

> サーボは Port B（黒）へ直結。抵抗やコンデンサーは外付けしない（マイクロサーボが内蔵）

---

<!-- _class: seq -->

# 電源を入れる前の3点

![w:1120 電源を入れる前の3点：茶色の線の位置、挿す端子の色、ホーンの周り](assets/diagrams/check-cards.svg)

---

<!-- _class: punch -->

# サーボの可動範囲を記録する

1. サーボの電源を入れてから接続する。サーボが90度に動く
1. スライダーを少しずつ動かし、止まる角度を探す
1. 値を大きくしたときの向きも記録する（例：左を向く）
1. 記録したら「脱力させる」を押す

文字や声で指示しても、記録した範囲の外へはコードが動かさない

「ジー」と鳴ったら、そこから5〜10度戻した値を記録する

---

<!-- _class: late -->

# 言葉の指示がサーボに届くまで

![w:1120 声から、Speech Recognition API、Prompt API、コードでの計算、Web Serial API を経て、サーボに届くまでの流れ](assets/diagrams/pipeline.svg)

モデルが返す JSON の `actions` の1要素

```json
{ "change": "add", "value": -15 }
```

---

<!-- _class: cols seq late -->

# 言葉はモデルに、計算はコードに

### **モデル**：言葉を解釈する

「もう少し右に」→ 右に15度
「正面に戻して」→ 90度にする

### **コード**：角度を計算する

現在90度 − 15 = 75度
現在の角度はコードが持ち、毎回プロンプトに書き込む

「75度」と直接答えさせると、小型モデルは*引き算を間違える*ことがある。

---

<!-- _class: layers punch -->

# 機器に送る前に、もう一度確かめる

![w:1120 モデルの誤った出力 grip を set 180 が、スキーマは通り、JavaScript の可動範囲の確認で止まり、Core2 側まで届かない図](assets/diagrams/layers.svg)

どれか1か所に誤りがあっても、ほかの制限がサーボを守る

---

<!-- _class: hint -->

# `hint` と例を、自分のサーボに合わせる

```js
const SERVO = {
  channel: 0, min: 0, max: 180, home: 90,
  hint: "値を大きくすると左、小さくすると右を向く。90度が正面",
};
```

* `min`／`max`：記録した可動範囲
* `hint`：値を大きくしたときの動きを、モデルが読む文で書く
* 向きが逆なら、例の `add` の符号をすべて逆にし、現在の角度 `120` を `60` に

> Core2 につなぐ前に、文字の入力でモデルの出力を確かめる

---

<!-- _class: speech -->

# 声を認識する場所

| 設定 | 認識する場所 | 必要なもの |
| --- | --- | --- |
| 既定 | Google のサーバー | ネットワーク接続 |
| `processLocally: true` | PC 内 | 日本語の言語パック |

```js
await SpeechRecognition.available(
  { langs: ["ja-JP"], processLocally: true });
// "available" なら PC 内で認識できる
```

マイクが使えないときは、同じ指示を文字で入力する

> 言語パックは、基礎のサンプルで「端末内で処理する」を選ぶと取得できる
>
> 声でサーボを動かすサンプルは、言語パックを取得済みのときだけ PC 内で認識する

---

<!-- _class: where late -->

# どこまでが PC の中で動くか

| 処理 | どこで動くか |
| --- | --- |
| 音声の認識 | 日本語の言語パックがあれば PC 内、なければサーバー |
| 指示の解釈 | PC 内（Gemini Nano） |
| 検証と計算 | PC 内（JavaScript） |
| Core2 との通信 | PC 内（USB シリアル） |

文字入力と PC 内で認識した声なら、指示を *AI プロバイダーに渡さずに* サーボを動かせる

---


<!-- _class: part -->
<!-- _backgroundImage: url('assets/avatar-point-left.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

PART 6

# センサーと音声をつなぐ

## 連携例とグループワーク

---

# 連携例を起動する

* LiveCodes：https://livecodes.io/?config=https://kou029w.github.io/intro-to-web-dev/examples/sensor-assistant/livecodes.json
* 新しいタブ：https://kou029w.github.io/intro-to-web-dev/examples/sensor-assistant/

* 「モデルを準備」を押してから「Core2 に接続」
* 動かすのはチャンネル0のサーボ
* 「戻す角度」と「警告の角度」を、記録した可動範囲に合わせる

> LiveCodes が初回に動かないときは、新しいタブのリンクを開く

---

<!-- _class: flow alarm -->

# 揺れと湿度への警告

1. Core2
   - 100ミリ秒ごとの値
1. コードで集計
   - 2秒以上の集計で揺れ 0.1G 以上<br>または湿度 70% 以上
1. Prompt API
   - `level`: alert
1. **コードが送る**
   - `servo 0 120`

* 角度はモデルに作らせない。設定した角度をコードが検証して送る
* 推論中は次の判断を始めない。間隔は5秒以上、警告は解除まで1回
* サーボは机に固定して試す

> ここでの「異常」は演習で決めた条件とモデルの判定。故障の診断ではない

---

<!-- _class: interval punch -->

# 計測間隔を声で変える

| 段階 | 中身 |
| --- | --- |
| 指示 | 「計測間隔を500ミリ秒にして」 |
| モデルの出力 | `"kind": "set_interval", "intervalMs": 500` |
| コードの検証 | 100〜1000ミリ秒の整数か → `sensor 500` |
| Core2 の応答 | `"command": "sensor", "interval": 500` |

`intervalMs` が500、3秒分が約6件なら完了。「10ミリ秒」は拒否される

モデルの値ではなく、Core2 の応答で確かめる

---

<!-- _class: cols qa -->

# 状態への質問と記録の保存

### **状態への質問**

- 「今、揺れていますか」「湿度は何パーセントですか」と送る
- `kind` は `query`。機器へは送らない
- 「気圧は何hPaですか」：集計にない気圧を補っていないか

### **記録の保存**

- 判断、指示、送ったコマンド、Core2 の応答を JSON ファイルへ
- OPFS に保存し、再読み込みして表示
- `sent` は送った記録。動きは目で見る

モデルの返事、コードが送ったコマンド、Core2 の応答を照合して終える

---

<!-- _class: cols -->
<!-- _backgroundImage: url('assets/avatar-idea.jxl') -->
<!-- _backgroundSize: 220px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

# グループワーク

### **基本の課題（15分）**

- 首を振る
- 緊急停止（すぐ `release`）
- 返事を読み上げる
- `warning` でも小さく警告

### **制約カード（25分）**

- 動いたら、カードを引く
- 条件を1つ満たしたら、次を引く
- モデルに任せる部分と、コードで確かめる部分を先に分ける

2〜3人で1つ選び、サンプルを改造する

> 最後の5分は、成果の共有の準備にあてる

---

<!-- _class: cols -->

<style scoped>
section.cols { grid-template-columns: repeat(3, 1fr); column-gap: 40px; }
section.cols > h3:nth-of-type(3), section.cols > h3:nth-of-type(3) + * { grid-column: 3; }
section.cols li { font-size: 24px; }
</style>

# 制約カードは、作り手の想定を1つずつ外す

### **使う人**

- 画面を見られない人
- 耳が聞こえない人
- 声を出しにくい人
- 手が震える人
- 日本語を母語としない人

### **使う場面**

- 騒がしい工場
- 両手がふさがっている
- 音を出せない場所
- 3m離れた場所から見る
- 誤作動が許されない設備

### **追加の条件**

- 理由を添える
- 元に戻せる
- 警告は1分に1回まで
- 覚える操作は3つまで
- 説明なしで使える

> カードを引く：[kou029w.github.io/intro-to-web-dev/examples/constraint-cards/](https://kou029w.github.io/intro-to-web-dev/examples/constraint-cards/)

---

<!-- _class: trouble -->

# 困ったときは

| 症状 | 確かめること |
| --- | --- |
| 選択画面に Core2 が出ない | ドライバー、抜き差しで消えるポート |
| 「接続できませんでした」 | UIFlow2 や別のタブがポートを開いたまま |
| 温湿度が「未接続」のまま | ENV Ⅲ を Port A（赤）に挿したか |
| サーボが動かない | Port B に挿したか、黒が茶の側か |
| 動いた瞬間に Core2 が再起動 | ホーンが当たっていないか、USB をつないだか |

> ほかの症状：[kou029w.github.io/intro-to-web-dev/web-ai/troubleshooting.html](https://kou029w.github.io/intro-to-web-dev/web-ai/troubleshooting.html)

---

<!-- _class: compare late-note -->

# 2日間で使った API を、現場に置き換える

| 段階 | 使った API | 現場での置き換え例 |
| --- | --- | --- |
| 測る | Web Serial API | 計測機器、検査治具からの値の取得 |
| 判断する | Prompt API、JavaScript | 異常の一次判定、記録への所見の下書き |
| 動かす | Web Serial API | 設定値の書き込み、試験の手順の実行 |
| 残す | File System Access API、OPFS | 試験記録、ログの保存 |

> どの段階も、サーバーを置かずに、URL を開いた PC の中で動く

---

<!-- _class: seq -->
<!-- _backgroundImage: url('assets/avatar-think.jxl') -->
<!-- _backgroundSize: 200px -->
<!-- _backgroundPosition: right 60px bottom 36px -->
<!-- _backgroundRepeat: no-repeat -->

<style scoped>
section li { font-size: 26px; margin: 2px 0; }
</style>

# 質疑とディスカッション

1. モデルを通さず、コードで処理すべき指示は何か
1. 測る、判断する、動かす、残す。最初にブラウザーへ移すならどれか
1. PC の中で完結することの利点と不安
1. 制約カードで、自分の業務のシステムに思い当たることはあったか
1. 試作を社内の現場に届けるまでの障壁
1. 出力を見極める経験を、若手はどこで積むのか

> 1つか2つを選んで全員で話し、持ち帰って試すことを1つ決めて終える

---

<!-- _class: cover end seq -->
<!-- _paginate: false -->
<!-- _backgroundImage: url('assets/avatar-wave.jxl') -->
<!-- _backgroundSize: 180px -->
<!-- _backgroundPosition: right 60px bottom 30px -->
<!-- _backgroundRepeat: no-repeat -->

![WebDINO Japan](assets/webdino-logo-stacked.svg)

モデルの出力が正しいかを見極める基準は

# 現場を見てきた人だけが持っている

> 教材：kou029w.github.io/intro-to-web-dev

---

## フィードバック

[このスライドを編集する](https://github.com/kou029w/intro-to-web-dev/edit/main/src/web-ai/_day2.md) / [問題を報告する](https://github.com/kou029w/intro-to-web-dev/issues/new)

<script type="module">
document.querySelectorAll("a").forEach(function (a) {
  Object.assign(a, {
    target: "_blank",
    rel: "noreferrer",
  });
});
</script>
