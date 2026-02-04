'use client';

import { useState } from 'react';

// あなたのGAS API URL
const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbw1eriQvc9sk-jRBhILqlpxgr4CydKE6xSakmEu8u2TYFLfolO5dYHxB9ybalkZo9-nDw/exec';

export default function Home() {
  const [birthday, setBirthday] = useState('1990-01-01');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // 鑑定ボタンを押した時の処理
  const handleDiagnose = async (e: React.FormEvent) => {
    e.preventDefault(); // 画面リロードを防ぐ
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
    } catch (err) {
      alert("通信エラーが発生しました。");
    } finally {
      setLoading(false);
    }
  };

  // SNSシェアの処理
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
        {/* 入力セクション（結果が出ていない時だけ表示） */}
        {!result && (
          <section id="input-section" className="card">
            <h2>生年月日を選択</h2>
            <form onSubmit={handleDiagnose}>
              <div className="date-inputs">
                {/* シンプルで使いやすいカレンダー入力を採用 */}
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

        {/* 結果セクション */}
        {result && (
          <section id="result-section" style={{ animation: 'fadeIn 0.5s ease-in' }}>
            
            {/* 結果画像（ある場合のみ表示） */}
            {result.basic.result_image && result.basic.result_image.startsWith('http') && (
              <div className="card" style={{ textAlign: 'center' }}>
                <img 
                  src={result.basic.result_image} 
                  alt="鑑定結果イメージ" 
                  style={{ width: '100%', maxWidth: '400px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}
                />
              </div>
            )}

            {/* 基本特性 */}
            <div className="card">
              <h3>基本特性</h3>
              <div className="info-row"><span className="label">グループ：</span><span className="val">{result.basic.group}</span></div>
              <div className="info-row"><span className="label">タイプ：</span><span className="val highlight-val">{result.basic.type}</span></div>
              <div className="info-row"><span className="label">魂の性質：</span><span className="val big-val">{result.basic.soul}</span></div>
              <div className="info-row"><span className="label">与えられた使命：</span><span className="val">{result.basic.mission}</span></div>
              <div className="info-row"><span className="label">生まれ持ったアビリティ：</span><span className="val">{result.basic.ability}</span></div>
            </div>

            {/* 能力傾向 */}
            <div className="card">
              <h3>あなたを構成するエネルギー</h3>
              <div className="skill-list">
                <SkillItem label="閃きのアドリブ" value={result.skills.shunpatsu}pt />
                <SkillItem label="約束のグラビティ" value={result.skills.kenjitsu}pt />
                <SkillItem label="星空のコンパス" value={result.skills.keikaku}pt />
                <SkillItem label="絆のアンサンブル" value={result.skills.kyōchō}pt />
                <SkillItem label="受容のマシュマロ" value={result.skills.flex}pt />
                <SkillItem label="光速のエンジン" value={result.skills.suishin}pt />
                <SkillItem label="調和するプリズム" value={result.skills.balance}pt />
              </div>
            </div>

            {/* 総合能力値 */}
            <div className="card">
              <h3>総合能力値</h3>
              <div className="total-power-grid">
                <div className="power-item"><span>総合突破力(カリスマ性)</span><strong>{result.total_power.charisma}</strong></div>
                <div className="power-item"><span>総合推進力(分析力)</span><strong>{result.total_power.analysis}</strong></div>
                <div className="power-item"><span>総合協調力(コミュ力)</span><strong>{result.total_power.communication}</strong></div>
              </div>
            </div>

            {/* 鑑定文 */}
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

            {/* アクションボタン */}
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

// 小さな部品（スキルリスト表示用）
function SkillItem({ label, value }: { label: string, value: number }) {
  return (
    <div className="skill-item">
      <span className="label">{label}</span>
      <span className="val">{value}</span>
    </div>
  );
}