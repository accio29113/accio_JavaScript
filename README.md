# ACCIO JavaScript辞書（GitHub Pages版）

公開中の辞書から取得した171項目・21カテゴリーを収録しています（2026年12月12日）。検索、絞り込み、お気に入り、コードの行別解説を利用できます。ChatGPTアカウント・Node.js・ビルド・専用サーバーは不要です。

## 1. VS Codeで確認

1. ZIPをすべて展開します。
2. VS Codeの「ファイル」→「フォルダーを開く」で、このREADMEとindex.htmlが入ったフォルダーを開きます。
3. 拡張機能「Live Server」（Ritwick Dey）をインストールします。
4. index.htmlを右クリック→「Open with Live Server」を選びます。右下の「Go Live」からも開けます。
5. 検索、お気に入り、コードを読み解く画面を確認します。

index.htmlのダブルクリックでは、ブラウザのモジュール制限で動きません。必ずLive Serverで開いてください。

## 2. GitHub Pagesで公開

1. GitHubで新しいリポジトリ（例：accio-javascript-dictionary）を作成します。公開リポジトリにすれば、ソースも誰でも閲覧できます。
2. このフォルダーの「中身」をリポジトリ直下へアップロードします。フォルダーごと一段下に入れず、最上位にindex.htmlが見える状態にします。
3. 「Settings」→「Pages」→「Build and deployment」で「Deploy from a branch」を選びます。
4. Branchを「main」、フォルダーを「/(root)」にして「Save」を押します。
5. Pagesに表示されるURLを開きます。反映には数分かかる場合があります。

公開URLの形：https://GitHubユーザー名.github.io/リポジトリ名/

すべて相対パスなので、リポジトリ名付きのURLでも利用できます。GitHubの画面表記は更新で変わる場合があります。

## 3. 利用者ごとのデータ

- 検索語・絞り込み・入力コードはページ内のメモリのみで扱います。サーバーへ送信せず、検索履歴も保存しません。
- お気に入りはlocalStorageで、利用者の同じ端末・ブラウザ・公開元ごとに保存します。他の人の端末へ同期されません。
- 同じ端末の同じブラウザプロファイルを複数人で使う場合、お気に入りを共有します。教室ではブラウザプロファイルを分けるか、ページ下部の「お気に入りを全削除」を使ってください。
- ブラウザのデータ削除でお気に入りは消えます。旧サイトやVS Codeで付けたお気に入りはGitHub Pagesへ自動移行しません。
- コードはAcornで端末内解析し、実行しません。解析機能は構文の説明であり、すべての実行結果や実行時エラーを判定する機能ではありません。
- アクセス解析、外部CDN、ChatGPT認証、共有データベースは使いません。ページを配信するGitHub側のアクセス記録と、参考資料の外部リンク先の記録は別です。

## 4. 辞書の編集

公開辞書の実データはentries.jsです。VS Codeで説明やコードを編集して保存し、GitHubの同名ファイルを更新すると全利用者へ反映されます。entries.jsonは取得時のバックアップです。entries.jsonだけを編集しても画面は変わりません。

旧サイトの管理画面・サーバー保存機能は含みません。閲覧者が画面から共通辞書を書き換える機能もありません。非公開の下書き・管理者認証情報・利用者の履歴は含めていません。

## ファイル

- index.html：画面
- style.css：デザイン
- app.js：検索・お気に入り・画面切り替え
- entries.js：辞書の実データ
- entries.json：公開データのバックアップ
- code-reader.js：コード解説
- acorn.js／ACORN-LICENSE.txt：構文解析ライブラリとライセンス
- accio-favicon.png：アイコン
- .nojekyll：GitHub Pages用（空ファイル）

元サイトの公開設定や内容は変更していません。このZIPをGitHubへアップロードするまで、新しい公開URLは作成されません。

公開設定の公式手順：https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

検証：171項目の構造とサンプル構文、検索・絞り込み・詳細表示、ブラウザ別のお気に入り分離、コード解析の正常・構文エラー、相対パスを自動チェック済み。実際のVS Code画面・GitHub Pagesへのデプロイでの確認は未実施です。
