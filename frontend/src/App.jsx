import { useState } from 'react';

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'スクレイピングに失敗しました');
      }

      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatSummary = (text) => {
    return text.split('\n').map((line, index) => {
      if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
        return (
          <h3 key={index} className="summary-heading">
            {line.replace(/\*\*/g, '')}
          </h3>
        );
      } else if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
        return (
          <li key={index} className="summary-item">
            {line.replace(/^[-•]\s*/, '')}
          </li>
        );
      } else if (line.trim()) {
        return (
          <p key={index} className="summary-text">
            {line}
          </p>
        );
      }
      return null;
    });
  };

  return (
    <div className="container">
      <header className="header">
        <h1>🌐 Web Scraper with AI Summary</h1>
        <p>ウェブページをスクレイピングしてAIが要約します</p>
      </header>

      <form onSubmit={handleSubmit} className="form">
        <div className="input-group">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
            disabled={loading}
            className="url-input"
          />
          <button type="submit" disabled={loading} className="submit-button">
            {loading ? '処理中...' : '要約する'}
          </button>
        </div>
      </form>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>ウェブページをスクレイピングしています...</p>
          <p className="loading-subtext">AIが内容を要約するまでしばらくお待ちください</p>
        </div>
      )}

      {error && (
        <div className="error">
          <h3>❌ エラー</h3>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="result">
          <div className="result-header">
            <h2>📄 {result.title}</h2>
            <a href={result.url} target="_blank" rel="noopener noreferrer" className="url-link">
              {result.url}
            </a>
            {result.metaDescription && (
              <p className="meta-description">{result.metaDescription}</p>
            )}
          </div>

          <div className="summary-section">
            <h3 className="section-title">🤖 AI要約</h3>
            <div className="summary-content">
              {formatSummary(result.summary)}
            </div>
          </div>

          <div className="metadata">
            <div className="metadata-item">
              <span className="metadata-label">コンテンツ長:</span>
              <span className="metadata-value">{result.contentLength.toLocaleString()} 文字</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">使用トークン:</span>
              <span className="metadata-value">
                入力: {result.tokensUsed.input_tokens} / 出力: {result.tokensUsed.output_tokens}
              </span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">AIモデル:</span>
              <span className="metadata-value">{result.model}</span>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <p>Powered by Claude AI & Cheerio</p>
      </footer>
    </div>
  );
}

export default App;
