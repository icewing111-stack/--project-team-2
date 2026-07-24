import { GoogleGenAI } from '@google/genai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { location, targetStore, age } = req.body;

    if (!location || !targetStore) {
      return res.status(400).json({ error: '현재 위치와 편의점 정보를 모두 입력해주세요.' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `
      사용자 나이: ${age || '정보 없음'}
      사용자 현재 위치: ${location}
      사용자가 언급한 가장 가까운 편의점: ${targetStore}
      
      위 정보를 바탕으로 다음 내용을 반드시 유효한 JSON 형식으로 추천 및 안내해 주세요:
      1. routeGuide: 추천하는 최적의 경로 및 도보 이동 팁
      2. brandInfo: 해당 편의점 브랜드(CU, GS25, 세븐일레븐, 이마트24 등) 확인 및 특징
      3. stockInfo: 실시간 재고 조회를 위한 안내 및 공식 재고 조회/배달 앱 활용 팁
      4. inventoryUrl: 해당 편의점 브랜드의 공식 재고 확인 또는 상품 검색 페이지 직링 (예: CU 재고조회 링크, 우리동네GS 링크, 세븐일레븐 재고/상품 링크, 이마트24 링크 등 안전한 공식 웹 URL)
      5. lotteryInfo: 로또(복권) 판매 여부 및 동행복권 판매점 확인 팁
      6. eventInfo: 현재 진행 중인 1+1, 2+1 행사 또는 대표적인 콜라보 행사 여부 및 할인 정보
      7. deliveryInfo: 해당 매장 또는 브랜드의 배달 서비스(요기요, 쿠팡이츠, 자체앱 배달 등) 지원 여부
      8. mapInfo: 이마트24 또는 해당 브랜드의 공식 매장 찾기 지도 안내 (이마트24인 경우 공식 지도 서비스 안내 포함)
      9. customMessage: 사용자 연령대(${age}세)를 고려한 맞춤형 안내 사항
      
      응답은 마크다운 코드블록이나 다른 텍스트 없이 오직 순수 JSON 형식({ ... })으로만 반환해 주세요.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const resultText = response.text;
    const data = JSON.parse(resultText);

    return res.status(200).json(data);
  } catch (error) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({ error: 'AI 처리 중 오류가 발생했습니다.' });
  }
}
