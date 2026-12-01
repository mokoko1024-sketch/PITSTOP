// 1. F1 API 기본 엔드포인트 설정
const F1_API_BASE = '[여기에 F1 API 기본 URL 입력, 예: https://api.jolpi.ca/ergast/f1]';

// 2. 특정 라운드 레이스 및 퀄리파잉 결과 비동기 조회
async function fetchRoundResults(season, round) {
    try {
    const [raceRes, qualiRes] = await Promise.all([
        fetch(`${F1_API_BASE}/${season}/${round}/results.json`),
        fetch(`${F1_API_BASE}/${season}/${round}/qualifying.json`)
    ]);

    const raceJson = await raceRes.json();
    const qualiJson = await qualiRes.json();

    const raceResults = raceJson.MRData.RaceTable.Races[0]?.Results || [];
    let qualiResults = qualiJson.MRData.RaceTable.Races[0]?.QualifyingResults || [];

    // 3. 핵심 폴백(Fallback) 로직: 퀄리파잉 API 미등록 시 본 레이스 grid 순위로 자동 복원
    if (qualiResults.length === 0 && raceResults.length > 0) {
    qualiResults = raceResults
        .filter(item => Number(item.grid) > 0)
        .sort((a, b) => Number(a.grid) - Number(b.grid))
        .map(item => ({
            position: item.grid,
            Driver: item.Driver,
            Constructor: item.Constructor,
            Q1: '-', Q2: '-', Q3: 'Grid Fallback'
        }));
    }

    return { raceResults, qualiResults };
    } catch (error) {
    console.error('F1 API 연동 오류:', error);
    return { raceResults: [], qualiResults: [] };
    }
}