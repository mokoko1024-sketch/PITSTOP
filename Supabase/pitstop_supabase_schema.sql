-- ============================================================================
-- PITSTOP (F1 Web & Android Hybrid App) - Supabase Database Schema & Seed Example
-- Repository: https://github.com/mokoko1024-sketch/RAPI_OSS
-- Description:
--   1. 회원 프로필 및 선호 F1 컨스트럭터 테마 관리 (profiles)
--   2. 그랑프리 레이스 포디움(1~3위) 승부 예측 및 적중 점수 집계 (predictions)
--   3. Row Level Security (RLS) 보안 정책 및 트리거 설정
--   4. GitHub 데모용 샘플 데이터 (Seed Data) 및 주요 조회 쿼리 예시
-- ============================================================================

-- 1. 확장 기능 활성화 (UUID 생성용)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. 회원 프로필 테이블 (profiles)
--    settings.html 및 common.js의 팀 리버리 테마, 닉네임, 드라이버 정보 저장
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nickname VARCHAR(30) NOT NULL DEFAULT 'GUEST',
    email VARCHAR(255),
    favorite_team VARCHAR(30) NOT NULL DEFAULT 'f1_default',
    favorite_driver VARCHAR(50),
    bio VARCHAR(150),
    notify_kst BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'PITSTOP 회원 프로필 및 선호 F1 팀 테마 설정';
COMMENT ON COLUMN public.profiles.favorite_team IS 'f1_default, ferrari, mercedes, red_bull, mclaren, aston_martin, rb, audi, haas, williams, alpine, cadillac';

-- ============================================================================
-- 3. 그랑프리 포디움 승부 예측 테이블 (predictions)
--    predict.html의 라운드별 P1, P2, P3 예측 제출 및 결과 채점
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    season_year INTEGER NOT NULL DEFAULT 2026,
    round INTEGER NOT NULL CHECK (round BETWEEN 1 AND 24),
    grand_prix_name VARCHAR(100) NOT NULL,
    p1_driver VARCHAR(50) NOT NULL,
    p2_driver VARCHAR(50) NOT NULL,
    p3_driver VARCHAR(50) NOT NULL,
    points_earned INTEGER NOT NULL DEFAULT 0,
    is_graded BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- 한 유저당 동일 시즌·라운드에 1회만 예측 가능 (Upsert 기준 키)
    CONSTRAINT unique_user_round_prediction UNIQUE (user_id, season_year, round),
    -- P1, P2, P3에 동일 드라이버 중복 선택 방지
    CONSTRAINT distinct_podium_drivers CHECK (
        p1_driver <> p2_driver AND
        p2_driver <> p3_driver AND
        p1_driver <> p3_driver
    )
);

COMMENT ON TABLE public.predictions IS 'F1 그랑프리 라운드별 포디움(1~3위) 승부 예측 기록';

-- 조회 성능 향상을 위한 인덱스
CREATE INDEX IF NOT EXISTS idx_predictions_user_id ON public.predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_predictions_season_round ON public.predictions(season_year, round);

-- ============================================================================
-- 4. 자동 갱신 트리거 (updated_at 자동 업데이트)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_predictions_updated_at ON public.predictions;
CREATE TRIGGER trg_predictions_updated_at
    BEFORE UPDATE ON public.predictions
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 5. Row Level Security (RLS) 보안 정책
--    본인 데이터만 수정/삭제 가능하며, 리더보드 집계를 위해 조회는 허용
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

-- profiles 정책
CREATE POLICY "프로필 전체 조회 허용"
    ON public.profiles FOR SELECT
    USING (TRUE);

CREATE POLICY "본인 프로필 생성 허용"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "본인 프로필 수정 허용"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

-- predictions 정책
CREATE POLICY "예측 기록 전체 조회 허용"
    ON public.predictions FOR SELECT
    USING (TRUE);

CREATE POLICY "본인 예측 등록 허용"
    ON public.predictions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "본인 예측 수정 허용"
    ON public.predictions FOR UPDATE
    USING (auth.uid() = user_id);

-- ============================================================================
-- 6. GitHub 데모용 샘플 쿼리 (실제 프로젝트 연동 예시)
-- ============================================================================

-- [예시 A] 회원가입 직후 프로필 초기화 또는 설정 페이지 저장 (Upsert)
-- INSERT INTO public.profiles (id, nickname, email, favorite_team, favorite_driver, bio)
-- VALUES (
--     '00000000-0000-0000-0000-000000000001',
--     '모코코',
--     'mokoko1024@dongyang.ac.kr',
--     'mclaren',
--     'Lando Norris',
--     '맥라렌 컨스트럭터 챔피언 기원!'
-- )
-- ON CONFLICT (id) DO UPDATE SET
--     nickname = EXCLUDED.nickname,
--     favorite_team = EXCLUDED.favorite_team,
--     favorite_driver = EXCLUDED.favorite_driver,
--     bio = EXCLUDED.bio;

-- [예시 B] 유저별 예측 참여 횟수 및 누적 획득 포인트 리더보드 조회
SELECT
    p.nickname,
    p.favorite_team,
    COUNT(pr.id) AS total_predictions,
    COALESCE(SUM(pr.points_earned), 0) AS total_points
FROM public.profiles p
LEFT JOIN public.predictions pr ON p.id = pr.user_id
GROUP BY p.id, p.nickname, p.favorite_team
ORDER BY total_points DESC, total_predictions DESC
LIMIT 10;

-- [예시 C] 특정 라운드(예: 2026 시즌 1라운드) 드라이버별 1위(P1) 예측 투표 분포 집계
SELECT
    p1_driver AS predicted_winner,
    COUNT(*) AS vote_count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS vote_percentage
FROM public.predictions
WHERE season_year = 2026 AND round = 1
GROUP BY p1_driver
ORDER BY vote_count DESC;
