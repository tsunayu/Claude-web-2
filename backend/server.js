import express from 'express';
import cors from 'cors';
import axios from 'axios';
import * as cheerio from 'cheerio';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Anthropic APIクライアントの初期化
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

app.use(cors());
app.use(express.json());

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Web Scraper API is running' });
});

// ウェブスクレイピング関数
async function scrapeWebsite(url) {
  try {
    // URLの検証
    const urlObj = new URL(url);

    // ウェブページを取得
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      timeout: 10000, // 10秒のタイムアウト
    });

    // Cheerioでパース
    const $ = cheerio.load(response.data);

    // 不要な要素を削除
    $('script').remove();
    $('style').remove();
    $('noscript').remove();
    $('iframe').remove();

    // メタ情報を取得
    const title = $('title').text().trim() || $('h1').first().text().trim() || 'タイトルなし';
    const metaDescription = $('meta[name="description"]').attr('content') || '';

    // 本文テキストを取得
    let mainContent = '';

    // main, article, またはbodyタグから本文を取得
    if ($('main').length > 0) {
      mainContent = $('main').text();
    } else if ($('article').length > 0) {
      mainContent = $('article').text();
    } else {
      mainContent = $('body').text();
    }

    // 余分な空白を削除
    mainContent = mainContent.replace(/\s+/g, ' ').trim();

    // テキストを制限（Claude APIの入力制限を考慮）
    const maxLength = 15000;
    if (mainContent.length > maxLength) {
      mainContent = mainContent.substring(0, maxLength) + '...';
    }

    return {
      url,
      title,
      metaDescription,
      content: mainContent,
      contentLength: mainContent.length,
    };
  } catch (error) {
    if (error.code === 'ENOTFOUND') {
      throw new Error('URLが見つかりません');
    } else if (error.code === 'ECONNREFUSED') {
      throw new Error('接続が拒否されました');
    } else if (error.code === 'ETIMEDOUT') {
      throw new Error('リクエストがタイムアウトしました');
    }
    throw error;
  }
}

// Claude APIで要約を生成
async function generateSummary(scrapedData) {
  try {
    const prompt = `以下のウェブページの内容を日本語で要約してください。

タイトル: ${scrapedData.title}
${scrapedData.metaDescription ? `説明: ${scrapedData.metaDescription}` : ''}
URL: ${scrapedData.url}

本文:
${scrapedData.content}

以下の形式で要約してください：
1. **概要**（2-3文で全体像を説明）
2. **主要なポイント**（箇条書きで3-5個）
3. **結論・まとめ**（1-2文）`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const summary = message.content[0].text;

    return {
      summary,
      tokensUsed: message.usage,
      model: 'claude-3-5-sonnet-20241022',
    };
  } catch (error) {
    console.error('Claude API Error:', error);
    throw new Error('AI要約の生成に失敗しました: ' + error.message);
  }
}

// スクレイピング + 要約のエンドポイント
app.post('/api/scrape', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        error: 'URLが指定されていません',
      });
    }

    // APIキーの確認
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({
        error: 'Anthropic APIキーが設定されていません',
      });
    }

    console.log(`Scraping URL: ${url}`);

    // ウェブページをスクレイピング
    const scrapedData = await scrapeWebsite(url);
    console.log(`Scraped ${scrapedData.contentLength} characters from ${scrapedData.title}`);

    // Claude APIで要約を生成
    console.log('Generating AI summary...');
    const summaryData = await generateSummary(scrapedData);
    console.log('Summary generated successfully');

    // 結果を返す
    res.json({
      success: true,
      data: {
        url: scrapedData.url,
        title: scrapedData.title,
        metaDescription: scrapedData.metaDescription,
        summary: summaryData.summary,
        contentLength: scrapedData.contentLength,
        tokensUsed: summaryData.tokensUsed,
        model: summaryData.model,
      },
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: error.message || 'スクレイピングに失敗しました',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API Key configured: ${process.env.ANTHROPIC_API_KEY ? 'Yes' : 'No'}`);
});
