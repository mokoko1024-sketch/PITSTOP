// 1. Supabase 클라이언트 초기화
const SUPABASE_URL = '[여기에 Supabase Project URL 입력]';
const SUPABASE_ANON_KEY = '[여기에 Supabase Anon Key 입력]';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 2. 사용자 세션 조회 및 프로필/팀 테마 데이터 불러오기 (READ)
async function loadUserProfile() {
  const { data: { session }, error: authError } = await supabaseClient.auth.getSession();
  if (authError || !session) return null;

  const { data: profile, error: dbError } = await supabaseClient
    .from('[여기에 프로필 테이블명 입력, 예: profiles]')
    .select('nickname, favorite_team, favorite_driver, bio')
    .eq('id', session.user.id)
    .single();

  if (dbError) {
    console.error('DB 조회 실패:', dbError.message);
    return null;
  }
  return profile;
}

// 3. 사용자 프로필 및 응원 팀 설정 저장·업데이트 (CREATE / UPDATE)
async function saveUserProfile(userId, updatePayload) {
  const { data, error } = await supabaseClient
    .from('[여기에 프로필 테이블명 입력, 예: profiles]')
    .upsert({
      id: userId,
      nickname: updatePayload.nickname,
      favorite_team: updatePayload.team,
      favorite_driver: updatePayload.driver,
      bio: updatePayload.bio,
      updated_at: new Date().toISOString()
    });

  if (error) throw error;
  return data;
}