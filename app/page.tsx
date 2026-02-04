'use client';

import { useState, useEffect } from 'react';
import { client } from './libs/client'; // さっき作った接続プログラム

// GAS API URL
const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbw1eriQvc9sk-jRBhILqlpxgr4CydKE6xSakmEu8u2TYFLfolO5dYHxB9ybalkZo9-nDw/exec';

export default function Home() {
  const [birthday, setBirthday] = useState('1990-01-01');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [news, setNews] = useState<any[]>([]); // ニュースを入れる箱

  // 画面が表示されたら、自動でニュースを取りに行く
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const data = await client.get({ endpoint: 'news' }); // 'news'はMicroCMSで作ったAPI名
        setNews(data.contents);
      } catch (e) {
        console.error("ニュースの取得に失敗:", e);
      }
    };
    fetchNews();
  }, []);

  // 鑑定ボタン処理
  const handleDiagnose = async (e: any) => {
    e.preventDefault(); 
    setLoading(true);

    const dateObj = new Date(birthday);
    const y = dateObj.getFullYear();
    const m = dateObj.getMonth() + 1;
    const d = dateObj.getDate();

    try {
      const response = await fetch(`${GAS_API_URL}?year=${y}&month=${m}&day=${d}`);
      const res = await response.json();

      if (res.data) {
        setResult(res.data);
      } else {
        alert("鑑定エラー: " + res.error);
      }
    } catch {
      alert("通信エラーが発生しました。");
    } finally {
      setLoading(false);
    }
  };

  // SNSシェア処理
  const handleShare = (platform: string) => {
    if (!result) return;
    const title = "【精密運命鑑定】";
    const shareText = `${title}\n魂の性質は「${result.basic.soul}」、タイプは「${result.basic.type}」でした！\n${result.reading.catchcopy}\n`;
    const shareUrl = window.location.href;
    const fullText = shareText + shareUrl;

    if (platform === 'x') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(fullText)}`, '_blank');
    } else if (platform === 'threads') {
      window.open(`https://www.threads.net/intent/post?text=${encodeURIComponent(fullText)}`, '_blank');
    } else if (platform === 'line') {
      window.open(`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
    } else if (platform === 'instagram') {
        navigator.clipboard.writeText(fullText).then(() => {
            alert("鑑定結果をコピーしました！Instagramを開きます。");
            window.location.href = "instagram://camera";
        }).catch(() => { window.location.href = "https://www.instagram.com/"; });
    }
  };

  return (
    <>
      <header>
        <h1>個性分析システム</h1>
        <p>生年月日の統計データから<br/>あなたの生まれ持った本質と運命を分析</p>
      </header>
      
      <main>
        {/* === 新着ニュースエリア（ここを追加しました） === */}
        {!result && news.length > 0 && (
          <section className="card" style={{ borderLeft: '5px solid #4a148c' }}>
            <h3>🔔 新着情報</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {news.map((article) => (
                <li key={article.id} style={{ borderBottom: '1px dashed #eee', padding: '10px 0' }}>
                  <div style={{ fontSize: '0.8rem', color: '#888' }}>
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </div>
                  <div style={{ fontWeight: 'bold' }}>{article.title}</div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 既存の入力フォーム */}
        {!result && (
          <section id="input-section" className="card">
            <h2>生年月日を選択</h2>
            <form onSubmit={handleDiagnose}>
              <div className="date-inputs">
                <input 
                  type="date" 
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  required
                />
              </div>
              <button type="submit" id="submit-btn" disabled={loading}>
                {loading ? '分析中...' : '鑑定を開始する'}
              </button>
            </form>
          </section>
        )}

        {/* 既存の結果表示エリア */}
        {result && (
          <section id="result-section" style={{ animation: 'fadeIn 0.5s ease-in' }}>
            
            {result.basic.result_image && result.basic.result_image.startsWith('http') && (
              <div className="card" style={{ textAlign: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={result.basic.result_image} 
                  alt="鑑定結果イメージ" 
                  style={{ width: '100%', maxWidth: '400px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}
                />
              </div>
            )}

            <div className="card">
              <h3>基本特性</h3>
              <div className="info-row"><span className="label">グループ：</span><span className="val">{result.basic.group}</span></div>
              <div className="info-row"><span className="label">タイプ：</span><span className="val highlight-val">{result.basic.type}</span></div>
              <div className="info-row"><span className="label">魂の性質：</span><span className="val big-val">{result.basic.soul}</span></div>
              <div className="info-row"><span className="label">与えられた使命：</span><span className="val">{result.basic.mission}</span></div>
              <div className="info-row"><span className="label">生まれ持ったアビリティ：</span><span className="val">{result.basic.ability}</span></div>
            </div>

            <div className="card">
              <h3>あなたの持つ能力傾向</h3>
              <div className="skill-list">
                <SkillItem label="瞬発力・リスク対応力" value={result.skills.shunpatsu} />
                <SkillItem label="堅実性・安定力" value={result.skills.kenjitsu} />
                <SkillItem label="計画性・構造化力" value={result.skills.keikaku} />
                <SkillItem label="協調・他者との連携" value={result.skills.kyōchō} />
                <SkillItem label="周囲との関係性や柔軟性" value={result.skills.flex} />
                <SkillItem label="目的に応じた推進力" value={result.skills.suishin} />
                <SkillItem label="環境に合わせたバランス力" value={result.skills.balance} />
              </div>
            </div>

            <div className="card">
              <h3>総合能力値</h3>
              <div className="total-power-grid">
                <div className="power-item"><span>総合突破力(カリスマ)</span><strong>{result.total_power.charisma}</strong></div>
                <div className="power-item"><span>総合推進力(分析力)</span><strong>{result.total_power.analysis}</strong></div>
                <div className="power-item"><span>総合協調力(コミュ力)</span><strong>{result.total_power.communication}</strong></div>
              </div>
            </div>

            <div className="card reading-card">
              <h2 className="catchcopy">{result.reading.catchcopy}</h2>
              <div className="text-block">
                <h3>あなたの本質的な性格</h3>
                <p>{result.reading.essence}</p>
              </div>
              <div className="text-block">
                <h3>生きていく上で見えてくる性格</h3>
                <p>{result.reading.life_character}</p>
              </div>
            </div>

            <div className="actions">
              <div className="share-area">
                <p>＼ 鑑定結果をシェアする ／</p>
                <div className="share-btns">
                  <button className="share-btn x-btn" onClick={() => handleShare('x')}>X</button>
                  <button className="share-btn threads-btn" onClick={() => handleShare('threads')}>Threads</button>
                  <button className="share-btn line-btn-sns" onClick={() => handleShare('line')}>LINE</button>
                  <button className="share-btn inst-btn" onClick={() => handleShare('instagram')}>Instagram</button>
                </div>
              </div>
              
              <button id="retry-btn" onClick={() => setResult(null)}>もう一度占う</button>
              
              <button 
                className="line-official-btn" 
                onClick={() => window.open('https://line.me/R/ti/p/@あなたのID', '_blank')}
                style={{ width: '100%', padding: '16px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}
              >
                公式LINEで詳しく相談する
              </button>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function SkillItem({ label, value }: { label: string, value: number }) {
  return (
    <div className="skill-item">
      <span className="label">{label}</span>
      <span className="val">{value}</span>
    </div>
  );
}