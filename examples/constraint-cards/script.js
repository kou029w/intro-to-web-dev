// 制約カード：3つの山から1枚ずつ引き、グループワークの課題に条件を足す。
// 引いた結果は URL のハッシュ（例：#3-1-4）に残し、再読み込みしても同じカードを表示する。

const decks = [
  {
    name: "使う人",
    cards: [
      {
        title: "画面を見られない人",
        body: "スクリーンリーダーで操作する。警告、モデルの返事、いまの角度を、画面を見ずに知れるようにする。",
        hint: "speechSynthesis.speak()、表示が変わる要素の aria-live",
      },
      {
        title: "耳が聞こえない人",
        body: "読み上げや警告音に頼らない。normal、warning、alert の違いを、サーボの動き方と画面の表示で区別できるようにする。",
        hint: "状態ごとに、サーボを振る回数や幅を変える",
      },
      {
        title: "声を出しにくい人",
        body: "音声入力を使わずに、すべての指示を出せるようにする。文字を打つのも負担なので、よく使う指示はボタン1つで送る。",
        hint: "定型の指示のボタンを、声や文字と同じ入り口の関数につなぐ",
      },
      {
        title: "手が震える人",
        body: "小さなボタンを押し間違えやすい。押し間違えても、サーボが大きく動かないようにする。",
        hint: "ボタンを大きくする、1回で変える角度の上限、大きく動かす前の確認",
      },
      {
        title: "色の区別がつきにくい人",
        body: "赤と緑の区別が難しい。状態を色だけで示さず、文字や形でも区別できるようにする。",
        hint: "Chrome DevTools の「レンダリング」で色覚のエミュレーションを試す",
      },
      {
        title: "日本語を母語としない人",
        body: "英語で指示しても、日本語のときと同じ動きにする。返事も、指示と同じ言語で返す。",
        hint: "Prompt API の expectedInputs と expectedOutputs の languages、音声認識の lang",
      },
      {
        title: "専門用語に不慣れな人",
        body: "「湿度82%」と数値を示すだけでなく、いま何をすればよいかを、やさしい言葉で伝える。",
        hint: "システムプロンプトと、入力と出力の例",
      },
    ],
  },
  {
    name: "使う場面",
    cards: [
      {
        title: "騒がしい工場",
        body: "聞き間違いが起きやすい。指示を復唱し、利用者が「はい」と答えてから機器を動かす。",
        hint: "確認を待つ状態を1つ足し、そのあいだはコマンドを送らない",
      },
      {
        title: "両手がふさがっている",
        body: "手袋をして作業している。接続したあとは、キーボードとマウスに触らず、すべての操作を声で済ませる。",
        hint: "認識が終わったら自動で再開する（end イベント）",
      },
      {
        title: "音を出せない場所",
        body: "夜間の病室や会議中。音を一切出さずに、警告に気付けるようにする。",
        hint: "読み上げと警告音を止め、サーボと画面だけで伝える",
      },
      {
        title: "3m離れた場所から見る",
        body: "画面の文字は読めない。サーボの位置だけで、いまの状態が分かるようにする。",
        hint: "状態と角度の対応を決め、紙に書いて Core2 の横に置く",
      },
      {
        title: "誤作動が許されない設備",
        body: "機器に送るコマンドは、人が内容を見て承認してから送る。",
        hint: "送る前のコマンドを表示し、承認のボタンを押したときだけ送る",
      },
      {
        title: "Prompt API が使えない PC",
        body: "モデルを使えない PC でも、揺れと湿度への警告だけは動き続けるようにする。",
        hint: "LanguageModel.availability() を確かめ、コードの判定だけで警告する経路を残す",
      },
    ],
  },
  {
    name: "追加の条件",
    cards: [
      {
        title: "理由を添える",
        body: "警告したときは、なぜ警告したかを利用者に1文で示す。",
        hint: "理由の文に、集計にない数値が混ざっていないかもコードで確かめる",
      },
      {
        title: "元に戻せる",
        body: "「元に戻して」で、直前の動作の前の角度に戻せるようにする。",
        hint: "送った角度を順に記録しておく",
      },
      {
        title: "警告は1分に1回まで",
        body: "同じ警告が続くと、利用者は警告を無視するようになる。同じ理由の警告は1分に1回までにする。",
        hint: "最後に警告した時刻と理由を覚えておく",
      },
      {
        title: "指示の手段を残す",
        body: "記録に、指示が声、文字、ボタンのどれから来たかを残す。",
        hint: "保存する JSON に項目を1つ足す",
      },
      {
        title: "覚える操作は3つまで",
        body: "利用者が覚えなければならない操作を3つ以内にする。",
        hint: "いまの画面にある操作を書き出し、減らせるものを探す",
      },
      {
        title: "説明なしで使える",
        body: "初めて使う人が、説明を受けずに使えるようにする。次に何をすればよいかを、常に画面に表示する。",
        hint: "未接続、接続済み、警告中など、状態ごとに表示する文を決める",
      },
    ],
  },
];

const cardsEl = document.getElementById("cards");

/** 0 以上 n 未満の整数を、偏りなく選ぶ */
function randomIndex(n) {
  const [value] = crypto.getRandomValues(new Uint32Array(1));
  return value % n;
}

/** ハッシュ（#3-1-4）から、各山のカードの番号を読む。読めなければ null */
function readHash() {
  const parts = location.hash.slice(1).split("-").map(Number);
  const valid =
    parts.length === decks.length &&
    parts.every((i, d) => Number.isInteger(i) && i >= 0 && i < decks[d].cards.length);
  return valid ? parts : null;
}

function render(picks) {
  cardsEl.replaceChildren(
    ...picks.map((index, d) => {
      const deck = decks[d];
      const card = deck.cards[index];
      const article = document.createElement("article");
      article.className = "card";
      article.dataset.deck = String(d);

      const label = document.createElement("p");
      label.className = "deck";
      label.textContent = deck.name;

      const title = document.createElement("h2");
      title.textContent = card.title;

      const body = document.createElement("p");
      body.textContent = card.body;

      const hint = document.createElement("p");
      hint.className = "hint";
      hint.textContent = `ヒント：${card.hint}`;

      const redraw = document.createElement("button");
      redraw.type = "button";
      redraw.textContent = `「${deck.name}」を引き直す`;
      redraw.addEventListener("click", () => {
        const next = [...picks];
        // 同じカードを続けて引かないよう、いまのカードを除いて選ぶ
        next[d] = (index + 1 + randomIndex(deck.cards.length - 1)) % deck.cards.length;
        show(next);
      });

      article.append(label, title, body, hint, redraw);
      return article;
    }),
  );
}

function show(picks) {
  history.replaceState(null, "", `#${picks.join("-")}`);
  render(picks);
}

function drawAll() {
  show(decks.map((deck) => randomIndex(deck.cards.length)));
}

document.getElementById("draw").addEventListener("click", drawAll);

document.getElementById("copy").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(location.href);
    button.textContent = "コピーしました";
  } catch {
    button.textContent = "コピーできませんでした";
  }
  setTimeout(() => {
    button.textContent = "このカードの URL をコピー";
  }, 2000);
});

window.addEventListener("hashchange", () => {
  const picks = readHash();
  if (picks) render(picks);
});

const initial = readHash();
if (initial) render(initial);
else drawAll();
