# 🌐 Web Scraper with AI Summary

ウェブページをスクレイピングして、AIが自動的に内容を要約するWebアプリケーションです。

## 📋 機能

- **ウェブスクレイピング**: 任意のURLからコンテンツを抽出
- **AI要約**: Claude 3.5 Sonnetを使用して内容を日本語で要約
- **リアルタイム処理**: スクレイピングから要約まで一連の処理を実行
- **美しいUI**: モダンで使いやすいReactベースのインターフェース
- **詳細な情報表示**: タイトル、メタディスクリプション、トークン使用量などを表示

## 🛠 技術スタック

### バックエンド
- **Node.js** + **Express**: RESTful API
- **Cheerio**: HTMLパーサー・スクレイピング
- **Axios**: HTTPクライアント
- **Anthropic SDK**: Claude APIクライアント

### フロントエンド
- **React**: UIライブラリ
- **Vite**: ビルドツール
- **CSS**: カスタムスタイリング

## 📦 セットアップ

### 前提条件

- Node.js 18以上
- Anthropic APIキー（[https://console.anthropic.com/](https://console.anthropic.com/)で取得）

### インストール

1. リポジトリをクローン:
```bash
git clone <repository-url>
cd Claude-web-2
```

2. 依存関係をインストール:
```bash
npm run install:all
```

3. 環境変数を設定:
```bash
cd backend
cp .env.example .env
```

`.env`ファイルを編集してAPIキーを設定:
```
ANTHROPIC_API_KEY=your_api_key_here
PORT=3001
```

## 🚀 起動方法

### 開発モード（推奨）

フロントエンドとバックエンドを同時に起動:
```bash
npm run dev
```

- フロントエンド: http://localhost:3000
- バックエンド: http://localhost:3001

### 個別に起動

バックエンドのみ:
```bash
npm run dev:backend
```

フロントエンドのみ:
```bash
npm run dev:frontend
```

## 📖 使い方

1. ブラウザで http://localhost:3000 を開く
2. スクレイピングしたいURLを入力（例: https://www.example.com）
3. 「要約する」ボタンをクリック
4. AIによる要約結果が表示されるまで待つ

## 🔧 API仕様

### POST /api/scrape

ウェブページをスクレイピングしてAI要約を生成します。

**リクエスト:**
```json
{
  "url": "https://example.com"
}
```

**レスポンス:**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com",
    "title": "ページタイトル",
    "metaDescription": "メタディスクリプション",
    "summary": "AI要約テキスト",
    "contentLength": 5000,
    "tokensUsed": {
      "input_tokens": 1000,
      "output_tokens": 500
    },
    "model": "claude-3-5-sonnet-20241022"
  }
}
```

### GET /health

ヘルスチェックエンドポイント

**レスポンス:**
```json
{
  "status": "OK",
  "message": "Web Scraper API is running"
}
```

## 🎨 スクリーンショット

### メイン画面
- URLを入力するシンプルなフォーム
- グラデーションの美しい背景

### 要約結果
- ページタイトルとURL
- AI生成の要約（概要、主要ポイント、結論）
- メタデータ（文字数、トークン使用量、モデル情報）

## ⚙️ 設定

### ポート変更

**バックエンド** (`backend/.env`):
```
PORT=3001
```

**フロントエンド** (`frontend/vite.config.js`):
```javascript
server: {
  port: 3000,
  // ...
}
```

### プロキシ設定

フロントエンドは自動的にバックエンドAPIにプロキシされます（`vite.config.js`で設定済み）。

## 🔐 セキュリティ

- APIキーは`.env`ファイルで管理（`.gitignore`に追加済み）
- CORS設定済み
- URL検証を実装
- タイムアウト設定（10秒）

## 🐛 トラブルシューティング

### APIキーエラー
```
Error: Anthropic APIキーが設定されていません
```
→ `backend/.env`ファイルに`ANTHROPIC_API_KEY`を設定してください

### 接続エラー
```
Error: 接続が拒否されました
```
→ バックエンドサーバーが起動しているか確認してください

### スクレイピングエラー
- 一部のサイトはrobots.txtやセキュリティ設定でスクレイピングをブロックしている場合があります
- JavaScriptで動的に生成されるコンテンツは取得できない場合があります

## 📄 ライセンス

MIT License

## 🤝 貢献

プルリクエストを歓迎します！

## 📞 サポート

問題が発生した場合は、GitHubのIssuesで報告してください。

---

Powered by **Claude AI** & **Cheerio**
