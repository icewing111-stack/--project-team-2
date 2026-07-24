import React, { useState } from 'react';

function App() {
  const [step, setStep] = useState(1); // 1: 나이 입력, 2: 메인 화면
  const [age, setAge] = useState('');
  const [theme, setTheme] = useState('light'); // 'light', 'dark', 'low-light'
  const [location, setLocation] = useState('');
  const [targetStore, setTargetStore] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const numAge = parseInt(age, 10);
  const isLargeFont = !isNaN(numAge) && numAge >= 45;

  // 동적 폰트 스케일
  const baseFontSize = isLargeFont ? '1.4rem' : '1rem';
  const headerFontSize = isLargeFont ? '2.1rem' : '1.4rem';
  const paddingSize = isLargeFont ? '14px' : '10px';

  // 테마별 색상 설정 (라이트, 다크, 저조도 모드)
  const getThemeStyles = () => {
    switch (theme) {
      case 'dark':
        return {
          bg: '#121212',
          cardBg: '#1e1e1e',
          text: '#e0e0e0',
          subText: '#b0b0b0',
          border: '#333333',
          primary: '#bb86fc',
          accentBg: '#2d2d2d'
        };
      case 'low-light':
        return {
          bg: '#0a0a0a',
          cardBg: '#141414',
          text: '#8fbc8f', // 편안한 어두운 초록/회색톤
          subText: '#6b8e23',
          border: '#222222',
          primary: '#556b2f',
          accentBg: '#1a221a'
        };
      case 'light':
      default:
        return {
          bg: '#f8f9fa',
          cardBg: '#ffffff',
          text: '#212529',
          subText: '#6c757d',
          border: '#dee2e6',
          primary: '#0070f3',
          accentBg: '#f1f3f5'
        };
    }
  };

  const t = getThemeStyles();

  const handleAgeSubmit = (e) => {
    e.preventDefault();
    if (!age || isNaN(numAge) || numAge <= 0) {
      setError('올바른 나이를 입력해주세요.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!location.trim() || !targetStore.trim()) {
      setError('현재 위치와 가장 가까운 편의점 정보를 모두 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ location, targetStore, age: numAge }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '요청을 처리하지 못했습니다.');
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: t.bg, color: t.text, transition: 'all 0.3s ease', padding: '20px', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto', fontFamily: 'sans-serif', fontSize: baseFontSize }}>
        
        {/* 상단바: 테마 전환 및 재설정 버튼 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '10px', borderBottom: `1px solid ${t.border}` }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setTheme('light')}
              style={{ padding: '6px 10px', fontSize: '0.85rem', backgroundColor: theme === 'light' ? '#0070f3' : t.cardBg, color: theme === 'light' ? '#fff' : t.text, border: `1px solid ${t.border}`, borderRadius: '4px', cursor: 'pointer' }}
            >
              ☀️ 라이트
            </button>
            <button
              onClick={() => setTheme('dark')}
              style={{ padding: '6px 10px', fontSize: '0.85rem', backgroundColor: theme === 'dark' ? '#bb86fc' : t.cardBg, color: theme === 'dark' ? '#000' : t.text, border: `1px solid ${t.border}`, borderRadius: '4px', cursor: 'pointer' }}
            >
              🌙 다크
            </button>
            <button
              onClick={() => setTheme('low-light')}
              style={{ padding: '6px 10px', fontSize: '0.85rem', backgroundColor: theme === 'low-light' ? '#556b2f' : t.cardBg, color: theme === 'low-light' ? '#fff' : t.text, border: `1px solid ${t.border}`, borderRadius: '4px', cursor: 'pointer' }}
            >
              🌘 저조도
            </button>
          </div>

          {step === 2 && (
            <button
              onClick={() => { setStep(1); setResult(null); }}
              style={{ padding: '6px 12px', fontSize: '0.85rem', backgroundColor: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              나이 재설정
            </button>
          )}
        </div>

        {step === 1 ? (
          <div style={{ textAlign: 'center', marginTop: '40px', padding: '35px', backgroundColor: t.cardBg, borderRadius: '12px', border: `1px solid ${t.border}`, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: headerFontSize, marginBottom: '15px' }}>편의점 스마트 맞춤 도우미</h2>
            <p style={{ marginBottom: '25px', color: t.subText }}>맞춤형 글자 크기와 최적의 서비스를 제공하기 위해 연세를 입력해 주세요.</p>
            <form onSubmit={handleAgeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="나이를 입력하세요 (예: 50)"
                style={{ width: '80%', padding: paddingSize, fontSize: baseFontSize, backgroundColor: t.accentBg, color: t.text, border: `1px solid ${t.border}`, borderRadius: '6px', textAlign: 'center', boxSizing: 'border-box' }}
              />
              <button
                type="submit"
                style={{ width: '80%', padding: paddingSize, fontSize: baseFontSize, backgroundColor: t.primary, color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '6px', fontWeight: 'bold' }}
              >
                시작하기
              </button>
            </form>
            {error && <div style={{ color: '#ff6b6b', marginTop: '15px' }}>{error}</div>}
          </div>
        ) : (
          <div>
            <h2 style={{ fontSize: headerFontSize, marginTop: 0, marginBottom: '10px' }}>편의점 위치, 재고 및 행사 통합 조회</h2>
            
            {isLargeFont && (
              <div style={{ backgroundColor: theme === 'light' ? '#fff3cd' : '#332701', color: theme === 'light' ? '#856404' : '#ffda6a', padding: '12px', borderRadius: '6px', marginBottom: '15px', fontSize: '1.05rem', border: '1px solid #ffeeba' }}>
                💡 가독성을 위해 큰 글자 모드가 적용되었습니다. ({age}세)
              </div>
            )}

            <p style={{ color: t.subText, marginBottom: '20px' }}>현재 위치와 찾고자 하는 편의점을 입력하시면 재고 공식 사이트 연결, 로또, 행사, 배달 및 이마트24 지도를 안내해 드립니다.</p>

            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: t.cardBg, padding: '20px', borderRadius: '10px', border: `1px solid ${t.border}` }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>1. 현재 위치</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="예: 서울시 강남구 역삼동"
                  style={{ width: '100%', padding: paddingSize, fontSize: baseFontSize, backgroundColor: t.accentBg, color: t.text, border: `1px solid ${t.border}`, borderRadius: '6px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>2. 편의점 브랜드 및 지점명</label>
                <input
                  type="text"
                  value={targetStore}
                  onChange={(e) => setTargetStore(e.target.value)}
                  placeholder="예: GS25 역삼점 또는 CU, 이마트24"
                  style={{ width: '100%', padding: paddingSize, fontSize: baseFontSize, backgroundColor: t.accentBg, color: t.text, border: `1px solid ${t.border}`, borderRadius: '6px', boxSizing: 'border-box' }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ padding: paddingSize, fontSize: baseFontSize, backgroundColor: t.primary, color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '6px', fontWeight: 'bold', marginTop: '5px' }}
              >
                {loading ? 'AI가 상세 정보를 분석 중...' : '통합 편의점 정보 조회하기'}
              </button>
            </form>

            {error && <div style={{ color: '#ff6b6b', marginTop: '15px' }}>{error}</div>}

            {result && (
              <div style={{ marginTop: '25px', padding: '20px', backgroundColor: t.cardBg, borderRadius: '10px', border: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3 style={{ fontSize: isLargeFont ? '1.7rem' : '1.25rem', margin: 0, color: t.primary }}>📍 AI 종합 분석 리포트</h3>
                
                <div>
                  <strong>🛣️ 최적 경로 안내:</strong>
                  <p style={{ margin: '5px 0 0 0', color: t.subText }}>{result.routeGuide || '도보 이동 경로를 참고하세요.'}</p>
                </div>

                <div>
                  <strong>🏪 브랜드 확인:</strong>
                  <p style={{ margin: '5px 0 0 0', color: t.subText }}>{result.brandInfo || '해당 브랜드 매장입니다.'}</p>
                </div>

                {/* 재고 확인 공식 사이트 바로가기 버튼 */}
                <div style={{ padding: '12px', backgroundColor: t.accentBg, borderRadius: '8px', border: `1px solid ${t.border}` }}>
                  <strong>📦 실시간 재고 확인:</strong>
                  <p style={{ margin: '5px 0 10px 0', color: t.subText }}>{result.stockInfo || '공식 앱을 통해 실시간 잔여 수량을 확인하실 수 있습니다.'}</p>
                  {result.inventoryUrl && (
                    <a
                      href={result.inventoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-block', padding: '10px 16px', backgroundColor: '#28a745', color: '#fff', textDecoration: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '0.95rem' }}
                    >
                      🔗 공식 재고 확인 화면으로 바로 이동하기
                    </a>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ padding: '10px', backgroundColor: t.accentBg, borderRadius: '6px' }}>
                    <strong>🎟️ 로또 판매 여부:</strong>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: t.subText }}>{result.lotteryInfo || '확인 필요'}</p>
                  </div>
                  <div style={{ padding: '10px', backgroundColor: t.accentBg, borderRadius: '6px' }}>
                    <strong>🛵 배달 서비스 여부:</strong>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: t.subText }}>{result.deliveryInfo || '확인 필요'}</p>
                  </div>
                </div>

                <div>
                  <strong>🏷️ 1+1 / 2+1 및 콜라보 행사 안내:</strong>
                  <p style={{ margin: '5px 0 0 0', color: t.subText }}>{result.eventInfo || '진행 중인 프로모션 및 콜라보 상품 정보를 확인하세요.'}</p>
                </div>

                <div>
                  <strong>🗺️ 이마트24 및 매장 지도 안내:</strong>
                  <p style={{ margin: '5px 0 0 0', color: t.subText }}>{result.mapInfo || '이마트24 공식 지도 및 위치 검색 서비스를 활용해 보세요.'}</p>
                </div>

                {result.customMessage && (
                  <div style={{ padding: '10px', backgroundColor: theme === 'light' ? '#e2f0d9' : '#1b2e1b', borderRadius: '6px' }}>
                    <strong>💡 맞춤 안내:</strong>
                    <p style={{ margin: '5px 0 0 0', color: t.text }}>{result.customMessage}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
