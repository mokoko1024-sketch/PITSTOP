# PITSTOP — F1 시즌 트래커 & 팬 커뮤니티 앱 (Web · Android)

동양미래대학교 오픈소프트웨어 프로젝트

> 🌐 **웹에서 바로 실행하기 (별도 설치·세팅 불필요):**
> 👉 **https://mokoko1024-sketch.github.io/RAPI_OSS/**
> PC 및 모바일 브라우저에서 위 링크를 열면 별도의 환경 설정 없이 즉시 모든 기능을 이용할 수 있습니다.
>
> 📱 **안드로이드 앱(APK) 다운로드 및 저장소:**
> - **APK 다운로드:** [GitHub Releases](https://github.com/mokoko1024-sketch/RAPI_OSS/releases) (최신 버전 `app-debug.apk` 내려받기 후 설치)
> - **GitHub 저장소:** https://github.com/mokoko1024-sketch/RAPI_OSS

## 팀원

| 학번 | 이름 | 역할 |
|---|---|---|
| `[학번 입력]` | `[이름 입력]` | `[역할 입력, 예: 기획 / 프론트엔드 / 백엔드]` |

## 목차

1. [프로젝트 소개](#프로젝트-소개)
2. [주요 기능](#주요-기능)
3. [개발 환경 및 기술 스택](#개발-환경-및-기술-스택)
4. [프로젝트 구조](#프로젝트-구조)
5. [API 및 Supabase 연동 구조](#api-및-supabase-연동-구조)
6. [로컬 개발 및 APK 빌드 방법 (개발자용)](#로컬-개발-및-apk-빌드-방법-개발자용)
7. [문제 해결 (Troubleshooting)](#문제-해결-troubleshooting)
8. [변경 작업 규칙](#변경-작업-규칙)

---

## 프로젝트 소개

**PITSTOP**은 포뮬러 1(F1) 시즌 경기 일정, 실시간 레이스·퀄리파잉 결과, 드라이버 및 컨스트럭터 정보, 승부 예측 투표 기능을 제공하는 웹 및 안드로이드 하이브리드 애플리케이션입니다.

- **무설치 웹 배포 (GitHub Pages):** 별도의 서버 구축이나 로컬 세팅 없이 웹 브라우저 링크 접속만으로 즉시 실행됩니다.
- **안드로이드 네이티브 패키징 (Capacitor):** 웹 애플리케이션(`www/`)을 Capacitor로 래핑하여 안드로이드 설치 파일(`APK`)로 배포하며, 기기 상단 상태바 및 하단 내비게이션 바 겹침을 방지하는 안전 영역(Safe Area) UI와 전용 헬멧 앱 아이콘이 적용되어 있습니다.
- **실시간 데이터 및 백엔드:** 외부 F1 데이터 API(`Jolpica / Ergast F1 API`)로 공식 시즌 기록을 비동기 조회하며, **Supabase**를 연동해 회원 인증, 응원 팀 컬러 테마 실시간 반영, 그랑프리 승부 예측 투표를 처리합니다.

---

## 주요 기능

| 메뉴 | 파일명 | 주요 기능 설명 |
|---|---|---|
| **홈 / 대시보드** | `index.html` | 다음 그랑프리(Next GP) 카운트다운, 최신 레이스 하이라이트, 드라이버/팀 순위 요약 |
| **일정 및 결과** | `calendar.html` | 시즌 전체 라운드 일정(KST 변환), 본 레이스 및 퀄리파잉 순위표 조회, 퀄리파잉 API 미등록 시 본 레이스 출발 그리드(`grid`) 기반 자동 복원(Fallback) |
| **드라이버** | `driver.html` | 팀별 소속 드라이버 프로필, 시즌 성적 및 커리어 스탯 조회 |
| **개러지 (팀 소개)** | `garage.html` | F1 컨스트럭터(팀)별 머신 스펙, 역사 및 로스터 안내 |
| **서킷 & 히스토리** | `circuit.html`, `history.html` | 각 그랑프리 서킷 레이아웃 정보 및 F1 역대 시즌 기록 조회 |
| **승부 예측** | `predict.html` | 라운드별 우승 드라이버 예측 투표(중복 방지 Upsert) 및 전체 유저 득표율(%) 실시간 집계 |
| **로그인 / 설정** | `login.html`, `settings.html` | Supabase 이메일/ID 기반 로그인, 닉네임·응원 팀 설정 및 앱 전체 UI 팀 컬러 테마 실시간 동기화 |

---

## 개발 환경 및 기술 스택

| 구분 | 기술 / 도구 | 비고 |
|---|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) | Pretendard 웹폰트, 반응형 모바일 드로어 UI |
| **Web Hosting** | GitHub Pages | 별도 설치 없이 웹에서 즉시 실행 (`mokoko1024-sketch.github.io/RAPI_OSS`) |
| **App Packaging** | Capacitor (`@capacitor/core`, `@capacitor/android`) | WebView 기반 안드로이드 네이티브 앱 (`com.rapi.pitstop`) |
| **Backend / DB** | Supabase (Auth, PostgreSQL) | 사용자 프로필, 팀 테마, 승부 예측 투표 저장 |
| **External API** | Jolpica F1 API (Ergast 호환 REST API) | 시즌 일정, 레이스 및 퀄리파잉 결과 JSON 조회 |
| **IDE & Build** | VS Code, Android Studio, Node.js (npm) | Windows 10/11 환경, Gradle APK 빌드 |

---

## 프로젝트 구조

```text
RAPI_OSS/ (pitstop-app/)
├── www/                        # 웹 애플리케이션 소스 루트 (GitHub Pages 및 Capacitor webDir)
│   ├── index.html              # 메인 대시보드
│   ├── calendar.html           # 그랑프리 일정 및 결과 (API + 그리드 폴백 로직)
│   ├── driver.html             # 드라이버 정보
│   ├── garage.html             # 컨스트럭터(팀) 개러지
│   ├── circuit.html            # 서킷 정보
│   ├── history.html            # F1 히스토리
│   ├── predict.html            # 그랑프리 승부 예측 및 투표 집계
│   ├── login.html              # 로그인 / 회원가입
│   ├── settings.html           # 회원 프로필 및 응원 팀 테마 설정
│   ├── common.css              # 공통 스타일, 팀 컬러 변수, 모바일/APK 안전 영역(Safe Area)
│   ├── common.js               # Supabase 연동, 공통 헤더/모바일 햄버거 메뉴 제어
│   └── images/                 # 로고, 드라이버/팀 이미지, 앱 아이콘용 favicon.png
├── android/                    # Capacitor로 생성된 안드로이드 네이티브 프로젝트
├── capacitor.config.json       # Capacitor 앱 ID, webDir, StatusBar 설정
├── package.json                # Node.js 및 Capacitor 패키지 의존성
└── README.md                   # 프로젝트 안내 문서
```

---

## API 및 Supabase 연동 구조

### 1. Supabase 데이터베이스 테이블 구조

| 테이블명 | 주요 컬럼 | 기능 설명 |
|---|---|---|
| `profiles` | `id`, `nickname`, `favorite_team`, `favorite_driver`, `bio` | 사용자 프로필 및 응원 팀 테마 정보 저장 (`upsert`) |
| `predictions` | `user_id`, `season`, `round`, `driver_id` | 라운드별 우승 드라이버 승부 예측 투표 (유저당 라운드별 1표 제한) |

> 🔒 **보안 주의:** 클라이언트 코드(`common.js`)에는 Supabase의 **Anon(Public) Key**만 사용하며, `service_role` 비밀키는 절대 포함하지 않습니다.

### 2. F1 API 데이터 연동 및 폴백(Fallback) 처리
- `calendar.html`에서 `Promise.all`을 사용해 본 레이스(`results.json`)와 퀄리파잉(`qualifying.json`) 엔드포인트를 동시에 호출합니다.
- 퀄리파잉 데이터가 API에 아직 등록되지 않아 빈 배열이 반환될 경우, 본 레이스 결과의 출발 그리드(`grid`) 순위를 오름차순 정렬하여 퀄리파잉 순위표를 자동 복원합니다.

---

## 로컬 개발 및 APK 빌드 방법 (개발자용)

> 일반 사용자는 상단의 **웹 사이트 링크** 또는 **Releases의 APK 파일**을 이용하면 별도 세팅이 필요하지 않습니다. 아래 내용은 코드를 수정하고 APK를 직접 다시 빌드할 때만 진행합니다.
>
> ⚠️ **경로 주의:** Windows 환경에서 OneDrive 동기화 폴더(`Desktop` 등) 내부에 프로젝트를 두면 Android Studio 빌드 시 파일 잠금(`Unable to delete directory`) 오류가 발생할 수 있습니다. 반드시 **`C:\pitstop-app`과 같이 동기화되지 않는 일반 로컬 경로**에서 진행하세요.

### ① 저장소 클론 및 패키지 설치

```powershell
git clone https://github.com/mokoko1024-sketch/RAPI_OSS.git
cd RAPI_OSS
npm install
```

### ② 안드로이드 플랫폼 생성 및 동기화

```powershell
npx cap add android
npx cap sync android
npx cap open android
```

### ③ 헬멧 앱 아이콘 적용 및 APK 빌드

1. Android Studio 좌측 프로젝트 탐색기에서 **`app`** 폴더 마우스 우클릭 → **New > Image Asset**을 선택합니다.
2. `Foreground Layer` 탭의 `Path`에서 `www/images/favicon.png`를 불러온 뒤, `Resize` 슬라이더를 **약 60% ~ 70%**로 조절하고 `Background Layer` 배경색을 설정한 뒤 **Next > Finish**를 누릅니다.
3. 상단 메뉴 **Build > Build Bundle(s) / APK(s) > Build APK(s)**를 클릭해 `android\app\build\outputs\apk\debug\app-debug.apk`를 생성합니다.

---

## 문제 해결 (Troubleshooting)

<details>
<summary><strong>1. APK 실행 시 상단 상태바(시계·배터리)와 앱 헤더가 겹치는 현상</strong></summary>

안드로이드 15(API 35) 이상 기기의 Edge-to-Edge 기본 정책으로 인해 웹뷰가 상단 상태바 영역까지 확장될 때 발생합니다.
- `www/common.css`의 모바일 미디어 쿼리(`@media (max-width: 768px)`)에 `env(safe-area-inset-top)` 상단 여백을 적용하고, `capacitor.config.json`의 `StatusBar` 플러그인 옵션(`"overlaysWebView": false`, `"backgroundColor": "#15151E"`)을 설정하여 해결했습니다.

</details>

<details>
<summary><strong>2. Android Studio 빌드 시 <code>Unable to delete directory ... build</code> 오류</strong></summary>

프로젝트 폴더가 **OneDrive 동기화 경로**(`OneDrive\Desktop` 등) 안에 있을 때 백그라운드 동기화 프로세스가 `android\app\build` 폴더를 잠가서 발생합니다.
- Android Studio를 종료한 뒤 프로젝트 폴더를 **`C:\pitstop-app`**과 같은 일반 로컬 드라이브 경로로 이동하고, 기존 `android\app\build` 폴더를 삭제한 후 다시 빌드하면 해결됩니다.

</details>

<details>
<summary><strong>3. Windows PowerShell에서 <code>npx</code> 실행 시 보안 오류(PSSecurityException) 발생</strong></summary>

Windows 기본 스크립트 실행 정책이 `Restricted`로 설정되어 있을 때 발생합니다. PowerShell에서 아래 명령어를 한 번 실행해 현재 사용자 권한을 허용해 주세요.

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

</details>

---

## 변경 작업 규칙

- UI 및 사용자 안내 문구는 한국어를 기본으로 작성합니다.
- 웹 소스(`www/`) 수정 후 APK를 빌드하기 전에는 항상 `npx cap sync android`를 먼저 실행합니다.
- 모바일 레이아웃 및 Safe Area 여백 수정 시 `www/common.css`를 기준으로 통합 관리합니다.
- API 비밀키나 개인 로컬 환경 설정 파일은 저장소에 커밋하지 않습니다.