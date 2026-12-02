# もくじ

自作のアプリを1か所から開く入口。開いた順に上へ並ぶ。

- 公開ページ：https://slothfront.github.io/mokuji/
- 新しいアプリを作ったら、`index.html` の `APPS` に1行足す（`{ id: 'リポジトリ名', title: '一覧での名前', sub: '何のアプリか1行' }`）。名前・アイコン・色は各アプリの `manifest.webmanifest` から読む
- 開いた順はブラウザの中（localStorage）だけに残す
