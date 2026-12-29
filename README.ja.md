# JLPT Trainer フロントエンド

[English](README.md) | **日本語** | [Tiếng Việt](README.vi.md)

Vue 3（Composition API）、TypeScript、Vite で構築した JLPT Trainer の学習画面です。別リポジトリの [ASP.NET Core バックエンド](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.ja.md)に接続します。

| 語彙一覧 | 語彙バトル | 着せ替え |
| :---: | :---: | :---: |
| [![語彙一覧](docs/screenshots/vocabulary.jpg)](docs/screenshots/vocabulary.jpg) | [![語彙バトル](docs/screenshots/battle.jpg)](docs/screenshots/battle.jpg) | [![着せ替え](docs/screenshots/wardrobe.jpg)](docs/screenshots/wardrobe.jpg) |
| **さるの木登り** | **ランタン祭り** | **単語の庭** |
| [![さるの木登り](docs/screenshots/climb.jpg)](docs/screenshots/climb.jpg) | [![ランタン祭り](docs/screenshots/lanterns.jpg)](docs/screenshots/lanterns.jpg) | [![単語の庭](docs/screenshots/garden.jpg)](docs/screenshots/garden.jpg) |
| **あやかし屋台** | **N5 コース** | **N3 コース** |
| [![あやかし屋台](docs/screenshots/yatai.jpg)](docs/screenshots/yatai.jpg) | [![N5 コース](docs/screenshots/path-n5.jpg)](docs/screenshots/path-n5.jpg) | [![N3 コース](docs/screenshots/path-n3.jpg)](docs/screenshots/path-n3.jpg) |
| **単語レース** | | |
| [![単語レース](docs/screenshots/race.jpg)](docs/screenshots/race.jpg) | | |

## 言語設定

ログイン画面やヘッダーの地球のアイコンから、表示言語をベトナム語または英語に切り替えられます。初回はブラウザーの言語設定に従い、変更後は同じブラウザーに選択を保存します。カードの意味は画面と同じ言語、ベトナム語、英語、両言語の併記から選べます。

付属の辞書は N5・N4 の語彙、漢字、文法の一部に対応しています。翻訳がない場合や例文は原文を表示します。選択肢に未翻訳の項目や翻訳の重複がある場合、その問題ではすべての選択肢を原文で表示します。検索と編集には元の教材を使用します。以下の操作説明はベトナム語の画面に合わせています。

## N5 から N2 までの学習コース

メニューの **Path** では N5（`/n5`）、N4（`/n4`）、N3（`/n3`）を学べます。N5 は 52 回で、かなから始まり、『みんなの日本語』第 1～25 課の順に沿った 7 ステージ、JLPT 形式の模擬テストへと進みます。N4 は 44 回で、第 26～50 課に沿った 8 ステージと模擬テストがあります。N3 は 59 回で、文法を「原因」「仮定」など意味ごとにまとめた 9 ステージと模擬テストがあります。各レッスンには新しい単語、書き取り枠付きの漢字、例文付きの文法と、10～20 問ほどの練習（意味選び、聞き取り、助詞の穴埋め、並べ替え、短い文章の読解）があります。N5〜N3 の教材にある漢字と文法をすべて扱い、単語は合わせて約 1,500 語です。例文は独自に作成しています。

N2（`/n2`）の最初のステージは「本の交換会」です。独自に作成した 6 回のレッスンと、新しい読解問題を含む復習が 1 回あります。解説はベトナム語と英語で読めます。すぐに学習を始められますが、新しい教材をすべて復習カードに追加するには、管理者が N2 用の Excel ファイル 3 件を取り込む必要があります。録音がない場合は端末の日本語音声を使います。

どの回からでも始められます。間違えた問題はやり直せて、レッスンの最後にもう一度表示されます。進み具合はアカウントに保存されるため、別の端末でも同じレッスンから再開できます。オフラインでも学習を続けられ、接続が戻るとブラウザーが進み具合を送信します。カードは、1 枚ずつまたはレッスン全体の追加ボタンを押したときだけ復習に入ります。

レッスンの一覧は [outline.ts](src/features/path/outline.ts)、ベトナム語と英語の内容は [content](src/features/path/content)、画面の文言は [path.en.json](src/shared/i18n/path.en.json) にあります。練習問題は正解を先頭に書きます。選択肢の順番は [questions.ts](src/features/path/questions.ts) が入れ替えます。読み方、翻訳、重複した選択肢は `npm test` で確認できます。

## Kotoba Battle

ログインして画面上部の **Games**（ゲーム）を開きます。上の画像はサンプルデータを使った画面です。クリックすると拡大できます。

- **ひとりで練習** — `/battle` で **Sample** を選ぶとサンプルで遊べます。N5・N4・N3 の語彙や復習期限を迎えたカードでも練習できます。3問連続で正解するたびに攻撃が強くなり、終了後に間違えた単語を復習リストに追加できます。
- **友達と対戦** — それぞれのアカウントで `/battle/friends` を開き、6文字のルームコードを共有します。二人とも **I’m ready** を押すと、自分のペースで回答できます。
- **さるの木登りとランタン祭り** — `/battle/climb` では正解するたびに Saru が枝を 1 本登ります。`/battle/lanterns` では正しい意味のランタンまで走ります。
- **制限時間** — 初期設定では、どちらかが倒れるまで続きます。時間を競いたいときは、開始前に **Time** で 1・2・3・5 分から選びます。友達との対戦では、ルームを作った人の設定が両方に適用されます。
- **単語レース** — `/battle/race` では、4 本の車線に 4 つの意味が並びます。ゲートの手前で正しい車線に入ると加速し、間違えるとスリップします。車線を選ぶまではレース全体が待ってくれます。コースは 4 種類、ライバルは 3 人で、運転席からの視点にも切り替えられます。
- **単語の庭** — `/battle/garden` では時間制限なしで 6 本の花を育てます。復習期限のカードが先に出て、間違えた単語は 2 語あとに再登場します。花に触れると読み方・意味・例文を確認できます。復習スケジュールは変わりません。
- **あやかし屋台** — `/battle/yatai` では、日本の昔話に出てくる 8 人の客が日本語で注文します。聞き取った料理を正しい数だけ並べます。間違えると客が日本語で教えてくれ、2 回目の間違いで読み方と訳が出ます。注文には N5・N4・N3 の文型を使います。録音も端末の日本語音声もない場合は、注文が文字で表示されます。
- **結果の画像** — 終了後に **Create result image** を押すと、キャラクター・得点・覚えた単語の入った画像をブラウザー内で作成し、保存や共有ができます。
- **サウンド** — ゲームごとに専用の BGM と効果音があり、画面上部の 2 つのボタンで切り替えられます。曲はこのプロジェクトのために作ったもので、音はすべてブラウザー内で合成しています。リポジトリに音声ファイルは含まれません。曲は [tunes.ts](src/features/battle/audio/tunes.ts)、効果音は [cues.ts](src/features/battle/audio/cues.ts) にあります。
- **全画面** — 右上のボタンでステージを拡大し、ブラウザーのバーを隠します。ゲームを切り替えても全画面のままです。iPhone ではブラウザーのバーが残ります。
- **着せ替え** — 12人のキャラクターから選び、衣装や攻撃を試せます。Saru にも専用の衣装が 4 種類あります。設定はブラウザーに保存され、得点ルールは共通です。

## 音声

スピーカーボタンと屋台の客の声には、[VOICEVOX](https://voicevox.hiroshiba.jp/) で作成した録音を使います。レッスンでは VOICEVOX Nemo の女声 2 種類と男声 1 種類を使い分け、客は一人ずつ別の声です。録音がない文は、端末の日本語音声で読み上げます。

録音はこのリポジトリに含まれません。`voice/` フォルダーに置くと、開発中は Vite がそのまま配信します。サーバーでは、このフォルダーを `/voice` で公開してください。作成手順は次のとおりです。

1. [VOICEVOX CORE](https://github.com/VOICEVOX/voicevox_core) から ONNX Runtime、Open JTalk の辞書、[record.py](scripts/voice/record.py) に書かれた音声モデルを一つのフォルダーにダウンロードし、付属の利用規約を確認します。VOICEVOX CORE の Python パッケージと `lameenc` もインストールします。
2. 読み上げる文を書き出してから録音します。`library.json` は省略でき、教材の単語と例文を追加するときに使います。途中で止めても、次回は続きから録音します。約 17,500 件の録音に、ノート PC で 5 時間ほどかかります。

   ```powershell
   node scripts/voice/lines.mjs lines.json library.json
   python scripts/voice/record.py lines.json C:\voicevox voice
   ```

## クレジットとライセンス

JLPT Trainer は多くの方の成果に支えられています。音声、学習データ、筆順、フォント、画像、ライブラリ、ツールの出典とライセンスは[クレジット](public/THIRD-PARTY-NOTICES.md)にまとめ、アプリの `/credits` にも表示しています。データ、音声、画像、ライブラリを追加するときは、ライセンスで許可された使い方か確認し、クレジットに追記してください。

公開時には `dist/` の `THIRD-PARTY-NOTICES.md`、`dependency-licenses.md`、`tatoeba-sentences.tsv` も配布してください。

## ローカルでの実行

フロントエンドには Node.js 20.19 以降、または 22.12 以降が必要です。API にはバックエンドの README に記載されている .NET SDK が必要です。

1. API 用のターミナルを別に開きます。PostgreSQL と JWT を設定し、マイグレーションを適用した後、HTTPS プロファイルで API をポート `7017` に起動します。以下の `cd` コマンドは、バックエンドが `Project3/backend`、このリポジトリが `Project3/frontend/jlpt-trainer-fe-vue` にある構成を前提としています。[バックエンドの実行手順](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.ja.md#ローカルでの実行)

   ```powershell
   cd ..\..\backend
   dotnet run --project src\JlptTrainer.Api --launch-profile https
   ```

2. フロントエンドのディレクトリで、依存パッケージをインストールして Vite を起動します。

   ```powershell
   npm ci
   npm run dev
   ```

`http://localhost:5173` を開きます。Vite が `/api` へのリクエストを `https://localhost:7017` に転送するため、ローカル開発では API の既存の CORS 設定を使えます。

## コマンド

- `npm run dev` は開発サーバーを起動します。
- `npm run typecheck` は TypeScript と Vue の単一ファイルコンポーネントを型チェックします。
- `npm test` はロジックと HTTP クライアントの回帰テストを実行します。
- `npm run lint` は ESLint を実行します。
- `npm run api:types` は起動中のバックエンドから `src/shared/api/schema.ts` を生成し直します。API を変更した後に実行し、`npm run typecheck` で修正箇所を確認します。
- `npm run test:e2e` は Microsoft Edge とモック API で主要な操作を確認します。
- `npm run build` は型チェックを実行し、本番用の成果物を `dist/` に出力します。
- `npm run preview` はビルド結果をローカルでプレビューします。

## ソース構成

```text
src/
  app/              アプリとルーター
  features/
    auth/            認証 API、セッション状態、アカウント関連画面
    vocab/           語彙 API、型定義、語彙一覧画面
    catalog/         漢字・文法の一覧、共通の Excel インポート
    review/          復習カード API、復習予定のカードを表示する画面
    dashboard/       学習進捗、復習履歴、クイズの成績
    mock-test/       時間制限付きの語彙・漢字・文法クイズ、履歴、解答の確認
  shared/
    api/             HTTP クライアントとエラー処理
    types/           共通の型とバックエンドの列挙型
  styles/            アプリ全体の CSS
```

新しい機能は `features/<機能名>` に配置し、必要に応じて `api/`、`pages/`、`types.ts` を追加します。

## カードの復習

ログイン後、語彙・漢字・文法の項目で **Add to review**（復習に追加）を選び、**Practice**（練習）を開きます。**Show answer**（答えを表示）またはスペースキーでカードをめくり、画面上のボタンまたは 1〜4 のキーで覚え具合を評価できます。Z キーまたは **Undo rating**（評価を取り消す）で直近の評価を取り消せます。1 回につき復習時期を迎えたカードを最大 20 枚表示します。進捗バーと、評価別に保存した枚数やスキップした枚数を確認できる結果画面があります。次の復習時刻はサーバーが計算します。

語彙一覧は `GET /api/auth/me` で教材管理権限を取得します。**Add vocabulary**（語彙を追加）と **Delete**（削除）は教材管理者に表示されます。[教材管理権限の設定](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.ja.md#教材の管理)

語彙・漢字・文法の一覧の **Select multiple**（複数選択）で、ページをまたいで同じ種類の教材を最大 20 件選べます。復習に追加すると、新たに追加した件数、登録済みの件数、見つからなかった件数が表示されます。**Per page**（1ページの件数）で、3つの一覧と **My flashcards**（マイカード）の表示件数を5・10・15・20 件から選べます。選択はブラウザーに保存されます。

**Practice**（練習）でカードの種類や JLPT レベルを選び、**Load due cards**（復習予定のカードを読み込む）を押すと、条件に合うカードで復習を始められます。どちらの条件も初期値は **All**（すべて）です。

語彙の画像は答えを表示したときに出ます。読み込みに失敗した場合は **Reload image**（画像を再読み込み）を選ぶか、そのまま評価できます。教材管理者は語彙の編集画面で画像を登録・解除できます。

教材ナビゲーションの **Video lessons**（動画レッスン）で、JLPT レベル別に動画を探して再生できます。教材管理者は同じ画面で MP4 の公開と公開取り消しを行えます。

**Audio lessons**（音声で学ぶ）では、日本語の歌詞が再生位置に合わせて表示されます。行を選ぶとその箇所に移動し、再生後に語彙を復習へ追加できます。

**Kanji → Draw kanji**（手書き検索）を開き、マウスやタッチ操作で漢字を一字書きます。筆を止めると候補が表示され、選んだ漢字の教材を開けます。ブラウザー内で N5〜N3 と N2 の最初のステージを合わせた 658 字の筆画データと照合します。 [KanjiVG のクレジット](src/features/kanji-drawing/data/NOTICE.md)

**Practice → My flashcards**（練習 → マイカード）から保存したカードを検索し、次の復習日時を確認できます。カードの種類、JLPT レベル、復習期限で絞り込めます。**Remove card**（カードを削除）でカードを外しても、復習履歴は残ります。サーバーがメールを送信できる場合は、**Email review reminders**（メールでリマインド）で時刻を選ぶと、復習予定のカードがある日に通知が届きます。

漢字カードの **Practice writing**（書き取り練習）を選びます。緑の点から始め、強調された線をなぞります。筆を離すたびにブラウザー内で判定します。同じ画を書き直したり、一画戻ったり、最初から練習し直したりできます。

**Practice**（練習）で **Write from memory**（思い出して書く）を選ぶと、意味を見て空欄に漢字を書けます。**Show hint**（ヒントを表示）で筆画の見本を確認できます。閉じるまでは、その回の次の漢字カードにも適用されます。カードをめくると、見本をなぞったり、覚え具合を自分で評価したりできます。

## Excel から教材をインポート

教材管理者は語彙・漢字・文法ページの **Import Excel**（Excel インポート）を利用できます。教材別のテンプレートをダウンロードし、先頭のシートに入力して、5 MB 以下の `.xlsx` ファイルを選択します。**Preview**（プレビュー）で取り込み可能な行数、重複行数、エラーの Excel 行番号を確認できます。**Confirm import**（インポートを確定）を選ぶと、有効な新規行が保存され、実際の取り込み件数が表示されます。学習者は各教材を閲覧し、自分の復習リストに追加できます。

## パスワードの変更・再設定

アカウントメニューで **Change password**（パスワードを変更）を選びます。現在のパスワード、新しいパスワード、確認用のパスワードを入力し、保存後は新しいパスワードでログインします。既存のセッションは、次に認証が必要な API を呼び出したときに無効になります。

ログインできない場合は、ログイン画面で **Forgot password?**（パスワードをお忘れですか？）を選びます。Gmail SMTP の設定が済んでいれば、登録済みのメールアドレスに再設定リンクが送信されます。[Gmail の設定とマイグレーション](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.ja.md#gmail-でパスワードを再設定)

## API の設定

**Practice → Quizzes**（練習 → クイズ）から語彙・漢字・文法のいずれかと JLPT レベルを選び、15 分のクイズに挑戦できます。誤答・未回答の問題を確認し、結果を PDF でダウンロードできます。最新のマイグレーションを適用すると、新しく作成したクイズで **Add to review**（復習に追加）を使えます。

画面上部の **Progress**（学習進捗）から、直近 84 日間の復習履歴（ベトナム時間）、カードの種類別の習熟度、最近のクイズの成績を確認できます。バックエンドで `AddReviewEvents` を先に適用してください。

`VITE_API_BASE_URL` の既定値は `/api` です。デプロイ時は `/api` 用のリバースプロキシを設定するか、ビルド前にこの変数へ API の URL を指定してください。設定例は `.env.example` にあります。トークンやシークレットは Vite の環境変数に入れないでください。

セッション情報は localStorage の `jlpt_token` と `jlpt_user` に保存します。認証が必要なリクエストで `401` が返ると、アプリはセッションを消去してログイン画面を表示します。
