# 開発日誌

## 2026-12-30 追記（Claude Code）

### 実施内容（オーナーの指摘の修正）
- `chat.html`：発音の行の「お手本を聞く」（2か所）が、いつも端末の合成音声で鳴っていたのを直した。`playModelVoice()` を足し、陸の録音があれば録音を鳴らす。録音のない文だけ合成音声。
- `assets/audio/`：語尾が急に切れていた9本を、同じ声の別の録りに差し替え（電話の一声目「喂？……是我。」ほか）。ファイル名・manifest は変更なし。
- `fukusho/`：マイクが開き損ねた時・途中で切れた時のつなぎ直し、思い出す間を待つ時間を 2.2→3.2 秒に、同じ字は暗い窓を優先、背景右端の白い線を除いた背景（`fukusho/bg.jpg`）。`?log` を付けると聞き取りの記録が画面の下に出る。
- `fukusho/`：「ゆっくり聴く」を、引き伸ばした音ではなく単語ごとに録った声（`audio/w00.mp3`〜`w09.mp3`）に替え、鳴っている単語の窓を示す。`main_slow.mp3` は外した。窓の中に拼音と声調の線（「早」は続く三声のため二声の形）を入れた。
- `fukusho/`：iPhone で「灯っていないところを言う」が押せないという報告への対応。マイクのボタンは指を離した時（`touchend`）にも受け取り、二度押しの拡大を止めた。`?log` の記録はボタンにかぶらない画面の上へ移し、押した記録も出す。言ったのに別の字に聞こえた所は「抜けた」と言わず、「听」が「定」に聞こえた、のように見せる（陸の一言 `audio/miss_heard.mp3` を追加）。
- `fukusho/`：iPhone で二回目の聞き取りが空で返る問題への対応。iOS 27 の Safari で二回目からの聞き取りが止まる不具合の報告がある（WebKit bug 321436、未解決）。聞き取りを一回で閉じず、暗い窓の残る段の字を見せて、そのまま言い足せるようにした。何も聞こえない時は12秒で閉じ、iPhone の二回目以降なら待つ・開き直すの案内を出す。雨の問いは iPhone では押して答える。ボタンの字は「暗い窓のある段を言う」（一字だけでは聞き取りが返らないため）。
- `fukusho/`：iPhone で、聞き取りの後に陸の声が小さくなることへの対応（`navigator.audioSession` を、聞き取りの後は `playback`、聞き取る前は `auto` にする）。途中の灯りをその日のうちは残し（`localStorage` の `lu_fukusho_shisaku_tochu`）、Safari を開き直しても続きから言えるようにした。
- `fukusho/?mimi`（試し）：Safari の聞き取りの代わりに、ページの中で動く聞き取りを使う。`fukusho/mimi.js`（SpeechRecognition と同じ呼び方の口）と `fukusho/mimi-worker.js`（別の糸で特徴の計算とモデル）。モデルは sherpa-onnx の streaming zipformer small ctc zh int8（26MB、Apache-2.0、Hugging Face）、動かす部品は onnxruntime-web 1.31.1（15MB、MIT、jsDelivr）。どちらも照合値を確かめ、二回目からは端末に残した物を使う。サーバーは使わず、声は外へ送らない。使えない時はいつもの聞き取りに戻る。`?mimi` を付けない時の動きは変えていない。
- `hskk.html`：外から読み込む部品に照合の印（SRI）を付け、配布元の原本 `dist/index.js` に替えた。

## 2026-12-30（Claude Code）

### 実施内容（復唱の試作を別ページとして追加）
- `fukusho/index.html`・`fukusho/audio/`（22本）を追加。陸の一文を聴いてまねて言い、言えた字の「窓」に灯りがつく一問だけの試作。
- 既存のページ・データ・画像は変更なし。どのページからもリンクしない（オーナーが iPhone で試すため。`noindex` つき）。
- 保存は `localStorage` の `lu_fukusho_shisaku` だけを使い、`luca_data` には触れない。

### 実装メモ
- 照合は文字と、声調を除いた読みで行う（声調・発音の正しさは判定しない）。
- 陸の声は一つの Audio 要素を使い回す（iOS Safari の自動再生の制限のため）。

## 2026-11-05（Claude Code）

### 実施内容（PR #10 の画像の変更を元に戻す）
- `assets/images/img_waitan_night.png`・`img_pingan_apple.png` を PR #10 の前（`c225e41`）の状態に戻し、JPG 2枚を削除。`assets/images/` は PR #10 の前と完全に同じ。
- `chat.html`：`resolveImagePath()` の `IMAGE_EXT` 表を外し、元どおり `.png` で解決する形に戻した。
- `CLAUDE.md`：「作業の前に `AGENTS.md` の『禁止事項』を読む」を作業ルールに足した。

### 修正理由
- `AGENTS.md`「禁止事項」の「画像ファイル（`assets/images/`）を変更・生成しない」に PR #10 が触れていた（Codex のレビュー P1、https://github.com/xiaoling117-dot/luca-chinese-chat/pull/10#discussion_r4466103077 ）。オーナーの判断で、Codex の基準どおり元に戻す。
- 画像の容量（2枚で約4.4MB）の問題は残る。軽くするなら、規則を変えるかどうかをオーナーが決めてから。

## 2026-11-04（Claude Code）

### 実施内容（初めての人向けの入口・表示の整理）
- `data/rooms.json`：v1「陸との練習部屋」を `is_active:false` にしてルーム一覧から非表示に（データは残す）。
- `chat.html`：入力欄の開発中文言「自由入力＝2回目（AI）で実装予定…」を「選択肢から返事してね」に変更。
- `index.html`：「開発中」の落款（`.dev-seal`）を削除。案内文を「タップでルーム一覧へ。物語はあの夜の朗読ルームから」に変更。スタートボタンの `href` も実際の遷移先 `chat.html` に揃えた。
- `hskk.html`：押せない「中級」「自由練習」に「近日公開」を添えた。
- `liveroom.html`：viewport の `maximum-scale=1.0, user-scalable=no` を削除（拡大可能に）。
- `index.html` / `liveroom.html`：`assets/images/favicon.svg` を favicon として指定（404 解消）。
- `img_waitan_night.png`（2.4MB）→ `.jpg`（約410KB）、`img_pingan_apple.png`（1.9MB）→ `.jpg`（約300KB）。解像度はそのまま、JPEG 品質90・色間引きなし。

### 修正理由
- v1 はルーム一覧を開いた時点で自動セーブが作られプロローグが飛ばされるうえ、第3話のあと行き止まりになるため、初めての人が迷わないよう入口から外した。
- 開発中の文言・印が、遊ぶ人に「未完成」の印象を与えていたため。

### 実装メモ
- 台本データ（`data/episodes/*.json`）は画像を ID（例：`img_waitan_night`）で参照しているだけなので書き換えていない。`chat.html` の `resolveImagePath()` に `IMAGE_EXT` 表を足し、この2枚だけ `.jpg` で解決するようにした。今後 JPG 化する画像はこの表に足す。
- v1 の自動セーブ（`bootstrap()` → `load('luca')` → `save()`）自体は残っている。v1 を再公開するときは要修正。

## 2026-06-24（Codex）

### 実施内容
- `hskk.html` の Chrome 組み込み AI `LanguageModel` 呼び出しで、出力言語指定を `ja` に固定した。
- HSKK 部屋を v1.5 仕様に更新し、自由回答から提案文の読み上げへつなぐ往復練習ループを追加した。
- 褒め・提案前・再促しの文言を、陸の声に合わせたテンプレートからランダム表示するようにした。
- 提案文には `pinyin-pro` を使って声調記号付きピンインを表示するようにした。
- Nano rephrase 経路を残し、先に `question.model` を表示してから、短いタイムアウト内に有効な中文1文が返った場合のみ提案文を差し替える方式にした。
- HSKK の回答録音時間を `ANSWER_WINDOW_MS = 10000` で明示管理し、1回目回答と2回目「言ってみる」の両方に残り時間バーを表示するようにした。
- 1回目の回答で聞き取り結果が空の場合は、褒めや提案カードを出さず、やさしく再促しして録音し直せるようにした。
- HSKK ヘッダーの陸アイコンを `chat.html` と同じ疑似要素拡大表示に揃え、画像由来の白縁が円内に出ないようにした。

### 修正理由
- Chrome の `LanguageModel` は `zh` を出力言語として指定できず、公開版で `Unsupported LanguageModel API languages...aborted` が出ていたため。
- AI にフィードバック全文を作らせると語り口が崩れるため、陸の声はテンプレートで固定し、AI は自然な中文への言い換えだけに役割を絞るため。
- Nano が無応答・未準備でも練習体験が止まらないように、常に既存のお手本文へ即時フォールバックする必要があったため。

### 実装メモ
- `expectedOutputs:[{type:'text',languages:['ja']}]` を維持し、中国語文はプロンプト内の文字列として扱う。
- `availability()` は 2.5 秒、`create()` と `prompt()` は 3 秒でタイムアウトし、失敗時は `question.model` を使う。
- 2回目の音声認識は既存の `SpeechRecognition` フローを再利用し、厳密一致ではなく緩い一致または発話ありで成功扱いにする。
- `voiceLogs` には `phase:'answer'` / `phase:'practice'` を保存して、自由回答と提案文練習を区別できるようにした。
- 録音中は `recognition.continuous = true` を使い、`no-speech` は即失敗にせず、10秒ウィンドウ内で再待機する。10秒経過時にアプリ側から `stop()` して結果処理へ進める。
- 2回目の「言ってみる」は従来どおり発話があれば緩く成功扱いにするが、1回目回答は実質的な認識テキストがある場合だけ往復練習へ進める。
- 陸アイコンは `.avatar::before { inset:-10%; background:... center 15%/cover; }` で本体チャットの表示方式と合わせる。

### 確認方法
- `node` で `hskk.html` 内の JavaScript を構文チェックし、`JS parse OK` を確認した。
- ローカル HTTP サーバー経由で `hskk.html` を開き、`data/hskk.json` の読み込みと1問目の描画を headless Chrome で確認した。

## 2026-06-18（夕方・Claude Code）

### 実施内容
- `v2.html` を新規作成：JSONステップエンジン搭載の新エントリポイント
- `data/prologue.json`, `data/episode1.json`, `data/episode2.json` を追加

### v2エンジンの仕様
**対応stepタイプ：**
| type | 内容 |
|---|---|
| `scene` | location(liveroom/dm)切替。liveroomモードは電話がダーク化しヘッダーに🔴LIVE表示 |
| `narration` | 地の文カード（インライン表示）。タップで次へ |
| `line` | 陸/主人公/NPCのチャットバブル。lang=zh はタップで拼音＋日本語訳 |
| `voice` | ボイスバブル。▶で再生。transcript:true で転文字ボタン付 |
| `pause` | 指定ms待機 |
| `effect` | hesitation（「…」出て消えてを2回）/ blackout（暗転フェード）/ datestamp（日付チップ） |
| `choice` | send.zh/pinyin/ja 形式の選択肢。reply[]をサブステップとして再生後に合流 |
| `end` | next でdata/{id}.jsonをfetch→チャットリセット→次エピソードへ自動遷移 |

**その他：**
- `hint` フィールド対応：`showOnce:true` で localStorage に記録し初回のみ表示（フローティングトースト）
- v1の全機能（TTS・通話・プレゼント・単語帳・プロフィール・ステータス）を継続搭載
- エピソード間で `allVocab` が蓄積され、単語帳パネルが動的に更新される

### 設計の注意点
- 現在の起動は常にidx=0からリスタート（再開機能は今後）。loveやawardedは引き継ぐ
- `end.next === 'main'` のとき v1（index.html）へのリンクを表示して誘導
- ライブルームシーンは背景と演出変化のみ。システム化はしない（仕様通り）

## 2026-06-16

### 修正内容
- `idx` を `luca_save` に含め、会話位置を localStorage に保存・復元するようにした。
- メッセージ、音声、選択肢、ロック解除、Day終了で会話位置が進んだタイミングに保存するようにした。
- `restartAll()` を「最初から」ボタンとして扱い、`dayIdx`、`idx`、`love`、`awarded` を初期化して保存状態と画面上の親密度表示をリセットするようにした。
- Day開始処理で常に `idx` を 0 に戻さず、リロード時は保存済みの会話位置から再開できるようにした。

### 修正理由
- 会話途中でリロードすると Day は復元できても会話位置が先頭へ戻る可能性があったため。
- 「最初から」ボタンが読み返しに近い挙動で、親密度や報酬履歴が残る状態になっていたため。
- 選択肢報酬の取得済み履歴は維持しながら、会話位置だけを追加保存して二重取りを防ぐため。

### 確認方法
- `node --check /tmp/luca-script.js` で `index.html` 内の JavaScript 構文を確認する。
- ブラウザで会話途中まで進めてリロードし、同じ Day の保存済み会話位置から再開することを確認する。
- 選択肢を選んだあとにリロードしても、同じ選択肢報酬が再加算されないことを確認する。
- 「最初から」を押して Day1 先頭に戻り、親密度表示が Lv.1 / 0% 相当に戻ることを確認する。

### 残課題
- 会話復帰時に過去の吹き出し履歴を再構築するか、現在位置から表示するかの体験設計は今後見直す余地がある。
- 選択肢の返信文そのものは保存していないため、必要に応じて選択ログ保存を検討する。

## 2026-06-17（午前・Codex）

### 試行内容
- Base64 で埋め込んでいた画像を `assets/images` へ外部化する変更を試行した。

### 発生した問題
- 参照先として指定した画像ファイルの実体が存在しなかったため、画像が読み込めず表示崩れが発生した。

### 対応
- PR #8 で、画像参照を復旧して表示崩れを解消した。

### 学び
- Codex Web で画像バイナリ資産を移行する場合は、参照の書き換えだけでなく、実ファイルの配置状況を慎重に確認する。
- 今後は画像ファイルを先に配置し、存在を確認してから参照を書き換える。

## 2026-06-18（Claude Code）

### 実施内容
- プロフィール顔画像（`.profile-face`）の白縁問題を修正した。
- ヘッダーアバター・吹き出し横アバター・通話画面・レベルアップ演出の4箇所も同様の白縁問題を統一修正した。

### 問題の原因
- 各顔画像ファイル（PNG）の端に薄い白い余白が含まれていた。
- `object-fit: cover` / `background-size: cover` では画像をそのまま円に収めるため、白い縁がそのまま円の中に見えていた。
- 前回コミット（`object-fit: contain`）は白縁を隠すために試みたが、逆に白背景全体が見える状態になっていた。

### 修正方法

**プロフィール画像（`<img>` タグ）：**
- ラッパー `<div class="profile-face-wrap">` を追加し `overflow:hidden` で円クリップを担当させた。
- `<img>` 側に `transform:scale(1.1)` を適用し、白縁を円の外へ押し出した。

**CSS背景画像を使う4要素（`.avatar` / `.row .mini` / `.callface` / `#lvlupImg`）：**
- 各要素に `overflow:hidden; position:relative; background:#1a1530` を設定。
- `::before` 疑似要素に `inset:-10%` で親より10%大きい領域を確保し、そこへ背景画像を配置。
- `overflow:hidden` が円形にクリップするため、白縁は見えなくなる。

### JSの変更
- `showLevelUp()` 内でヘッダーアバターの computed backgroundImage を読んで `#lvlupImg` に設定していた処理を削除。
- `#lvlupImg::before` が `var(--luca-face)` を直接参照するため、JS側の設定は不要になった。

### 確認方法
- プロフィールパネルを開いて顔画像の円に白い隙間がないことを確認する。
- チャット吹き出し横の小アバター・ヘッダーアバターに白縁がないことを確認する。
- 通話画面・レベルアップ演出でも同様に確認する。

---

## 2026-08-14（Codex）

### 実施内容
- `rooms.json` に完全版ルーム `luca_v2` を追加し、`data/episodes/manifest.json` の全エピソードを順序どおり紐づけた。
- `chat.html` で v1 の `luca_data` と完全版の `luca_data_v2` を分離し、ルーム選択時にアクティブルームを切り替えるようにした。
- JSON エピソードの `end.next` を使う軽量の次話遷移 UI を追加し、v1 既存の `ending()` は変更対象から分離した。
- 完全版プロローグ完了後に `episode1_5` から `luca_v2` を開始する導線を追加した。
- JSON エピソードの `bg` 背景差し替えと `image` 添付表示に対応した。
- 追加収録済みの日本語音声 2 本を MP3 化し、`lu_audio_manifest.json` に登録した。

### 確認
- manifest 上の JSON エピソード `next` 鎖が `episode1_5` から `ending` まで途切れないことをスクリプトで確認した。
- `chat.html` / `prologue.html` の `<script>` 抽出に対して `node --check` を実行し、構文エラーがないことを確認した。

## 2026-06-17（Claude Code）

### 実施内容
- `index.html` に Base64 で直接埋め込まれていた画像 9枚を `assets/images/` へ外部ファイルとして書き出した。
- `index.html` 内の `data:image/...;base64,...` 参照をすべて相対パス（`assets/images/ファイル名`）に置換した。

### 外部化した画像ファイル
| ファイル名 | 用途 | サイズ |
|---|---|---|
| `luca-face-default.png` | CSS変数 `--luca-face`（チャット画面アバター） | 176KB |
| `bg.jpg` | 背景画像 | 102KB |
| `luca-face-call.png` | 通話オーバーレイ画面のフェイス | 200KB |
| `luca-face-0.png` ～ `luca-face-5.png` | `LUCA_FACES` 配列（表情差分6種） | 各176〜200KB |

### 結果
- `index.html` のファイルサイズ：**2,148KB → 53KB**（約97%削減）
- 残存する `data:image` 参照：**0件**

### なぜ今回できたか
- Codex Web はバイナリファイルを GitHub API 経由でプッシュできない制約がある。
- Claude Code はローカルクローン上でバイナリファイルを直接書き出して `git push` できるため、同じ作業を問題なく完了できた。

---

## 2026-08-14（Claude Code・追加分）

上記Codexの完全版ルーム実装を、閣主とブラウザで実プレイ確認しながらその場で3点追い修正した。

### 実施内容
1. **`prologue.html`のアバター誤表示を修正。** `.mini`（吹き出し横の丸アイコン）が話者に関係なく常に陸の顔画像を背景にしていたため、プロローグ限定NPC「CV蓝郎」の発言にも陸の顔が表示されていた。`step.speaker==='陸'`の時だけ陸の顔を出し、それ以外は`.mini.generic`（無地の丸）にするよう分岐を追加。
2. **完全版ルームの入口を`prologue.html`から`liveroom.html`に差し替え。** 調査の結果、`liveroom.html`と`prologue.html`（`data/prologue.json`）は同一の朗読ルーム場面を独立に二重実装したものと判明（`liveroom.html`が6/21・実際にv1の初回導線として稼働中、`prologue.html`は6/19・一度もリンクされていない孤立ファイル）。実績のある`liveroom.html`側を両ルーム共通の入口として採用し、`?room=luca_v2`クエリの有無で保存先（`luca_data`/`luca_data_v2`）と終了後の遷移先を分岐する`targetRoomId()`を追加した。`prologue.html`は当面残すが今後未使用。
3. **`index.html`のルーティングを「常にトークルーム一覧へ」に統一。** 従来は`hasSave`の有無で初回のみ`liveroom.html`（プロローグ）へ強制されていたが、これだとHSKK部屋（v1.5）だけが目的の人まで毎回プロローグに巻き込まれる。ルーム一覧を必ず最初に表示し、各ストーリールーム（v1・完全版）のカード側でセーブの有無を見て個別にプロローグへ誘導する形に変更（`chat.html`の`if(room.id==='luca_v2'&&!roomHasSave(...))`を`if(!roomHasSave(room.id))`に一般化し、v1側にも同じ導線を適用）。物語の導入順はアプリ側で強制せず、トレーラー等の外部コンテンツ側で担保する方針。

### 確認
- `index.html` / `chat.html` / `liveroom.html` / `prologue.html`の`<script>`抽出に対して`node --check`を実行、構文エラーなし。
- ローカルサーバー（`python -m http.server`）上でブラウザから実際に確認：トークルーム一覧に3枚のカードが表示され、「陸（完全版）」のエピソード数表示が1/23になっていることを確認。
- v1の`episodes`配列・保存キー・`ending()`には変更なし（`git diff`で確認済み）。

### 残課題
- `prologue.html`は重複実装として残置。削除するかどうかは未決定。

### 追加修正（同日）
- v1側の`liveroom.html`終了処理が`chat.html`（`?start=1`なし）に飛んでいたため、プロローグ完了後に本編へ直接入らずトークルーム一覧に一度戻ってしまう不整合を発見。v2側と同じ`?room=<roomId>&start=1`に統一し、両ルームとも初回プレイでプロローグ→本編へシームレスに接続するよう修正した。実機（ブラウザ）で両ルームの初回導線を通しで確認済み。

---

## 2026-12-30（Claude Code）陸の声を新しい声に入れ替え

### 実施内容
- 陸の音声 237本（`assets/audio/*.mp3`）を、edge-tts の声から、新しく作った陸の声（VoxCPM2、2026-12-29 閣主決定「やんちゃ」）に差し替え。**ファイル名は変えていない**
- 音声が最初から無く、端末の合成音声で鳴っていた陸の台詞13本を追加：第1話「……今天辛苦了。」、第2話の12本（`ep01_lu_10_…`、`ep02_lu_01〜12_…`）。`lu_audio_manifest.json` は 237件 → 250件
- 形式：48kHz モノラル mp3 96kbps、-18 LUFS（前の音声とほぼ同じ大きさ）
- 「……不一样的词啊。那，『おかえり』是哪个？」と「……我记下了。『おかえり』。」は、前の音声では「おかえり」が読まれていなかった。新しい音声では読んでいる
- HTML・JS・台本の JSON・画像は変更なし

### 作り方と原本の場所
- `C:\Users\kanay\作業\tts\output\lu_app_20261230\README.md`（見本の声・全部の録り・選び方）

### 元に戻す時
- 前の音声は git の履歴にある（この変更の一つ前のコミット `fd31fd6`）
