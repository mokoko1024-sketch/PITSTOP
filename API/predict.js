// 1. 그랑프리 승부 예측 제출 및 수정 (UPSERT: 유저당 라운드별 1표 중복 방지)
async function submitRacePrediction(userId, raceRound, selectedDriverId) {
    const { data, error } = await supabaseClient
    .from('[여기에 예측 테이블명 입력, 예: predictions]')
    .upsert(
        {
        user_id: userId,
        season: 2026,
        round: raceRound,
        driver_id: selectedDriverId,
        created_at: new Date().toISOString()
        },
      { onConflict: 'user_id, season, round' } // 동일 라운드 재투표 시 기존 예측 덮어쓰기
    );

    if (error) {
    console.error('예측 저장 실패:', error.message);
    throw error;
    }
    return data;
}

// 2. 특정 라운드 전체 유저 예측 현황 조회 및 드라이버별 득표율(%) 집계
async function fetchPredictionStats(season, raceRound) {
    const { data: votes, error } = await supabaseClient
    .from('[여기에 예측 테이블명 입력, 예: predictions]')
    .select('driver_id')
    .eq('season', season)
    .eq('round', raceRound);

    if (error) {
    console.error('집계 데이터 조회 실패:', error.message);
    return { totalVotes: 0, ranking: [] };
    }

    const totalVotes = votes.length;
    const countMap = {};

  // 드라이버별 득표수 카운트
    votes.forEach(({ driver_id }) => {
    countMap[driver_id] = (countMap[driver_id] || 0) + 1;
    });

  // 득표수 내림차순 정렬 및 백분율(%) 계산
    const ranking = Object.entries(countMap)
    .map(([driverId, count]) => ({
        driverId,
        count,
      percentage: totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0
    }))
    .sort((a, b) => b.count - a.count);

    return { totalVotes, ranking };
}