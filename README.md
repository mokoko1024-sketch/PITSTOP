ㅁㅁ# PITSTOP — F1 시즌 트래커 & 팬 커뮤니티 앱 (Web · Android)

동양미래대학교 오픈소스소프트웨어 프로젝트 (Team RAPI)
>공동 깃허브 개설중 원인 불명의 문제가 발생해서 계정 공유를 통해 작업 한 점 양해 부탁드립니다

> 🌐 **웹에서 바로 실행하기 (별도 설치·환경 세팅 불필요):**
> 👉 **https://mokoko1024-sketch.github.io/PITSTOP/**
> PC 및 모바일 브라우저에서 위 링크를 열면 서버 실행이나 패키지 설치 없이 즉시 모든 기능을 이용할 수 있습니다.
>
> 📱 **안드로이드 앱(APK) 다운로드 및 저장소:**
> * **APK 다운로드:** [GitHub Releases](https://github.com/mokoko1024-sketch/PITSTOP/tree/main/apk) (최신 버전 `PITSTOP.apk` 내려받기 후 설치)
> * **GitHub 저장소:** https://github.com/mokoko1024-sketch/RAPI_OSS
> * **DB 스키마 예시:** [`pitstop_supabase_schema.sql`](./pitstop_supabase_schema.sql)

---

## 팀원

| 학번 | 이름 | GitHub | 담당 역할 |
| :--- | :--- | :--- | :--- |
| `20261309` | 이준영 | [@mokoko1024-sketch](https://github.com/mokoko1024-sketch) | 기획 및 프론트엔드 개발, 아키텍처 설계, Android 패키징 |
| `20261279` | 최재형 | [@gdboy60-lab](https://github.com/gdboy60-lab) | 백엔드 개발 및 유저 피드백, API·Supabase 연동 |

---

## 목차

1. [프로젝트 소개](#프로젝트-소개)
2. [시스템 아키텍처](#시스템-아키텍처)
3. [주요 기능 및 빠른 시연 가이드](#주요-기능-및-빠른-시연-가이드)
4. [개발 환경 및 기술 스택](#개발-환경-및-기술-스택)
5. [프로젝트 구조](#프로젝트-구조)
6. [외부 API 및 Supabase DB 상세 설계](#외부-api-및-supabase-db-상세-설계)
7. [개발 과정에서 겪은 어려움 및 해결 (Troubleshooting & 회고)](#개발-과정에서-겪은-어려움-및-해결-troubleshooting--회고)
8. [로컬 개발 및 APK 빌드 방법 (개발자용)](#로컬-개발-및-apk-빌드-방법-개발자용)
9. [협업 및 변경 작업 규칙](#협업-및-변경-작업-규칙)

---

## 프로젝트 소개

**PITSTOP**은 포뮬러 1(F1) 시즌 경기 일정, 실시간 레이스·퀄리파잉 결과, 드라이버 및 컨스트럭터 정보, 라운드별 포디움 승부 예측 투표 기능을 제공하는 **웹 및 안드로이드 하이브리드 애플리케이션**입니다.

* **무설치 웹 배포 (GitHub Pages):** 별도의 백엔드 서버 구축 없이 정적 호스팅만으로 즉시 접근 및 시연이 가능합니다.
* **크로스 플랫폼 하이브리드 패키징 (Capacitor):** 단일 웹 코드베이스(`www/`)를 Capacitor로 래핑하여 안드로이드 네이티브 설치 파일(`APK`)로 동시 배포하며, 모바일 기기의 상단 상태바 및 하단 내비게이션 바 겹침을 방지하는 안전 영역(Safe Area) UI와 전용 헬멧 앱 아이콘이 적용되어 있습니다.
* **실시간 데이터 및 BaaS 백엔드 연동:** `Jolpica F1 REST API`로 공식 시즌 기록을 비동기 조회하고, **Supabase(Auth · PostgreSQL)**를 연동해 회원 인증, 12종 F1 팀 리버리 테마 실시간 전환, 그랑프리 승부 예측 집계를 처리합니다.

---

## 시스템 아키텍처

```mermaid
flowchart LR
    subgraph Client ["Client (Web & Android WebView)"]
        UI["HTML5 / CSS3 / Vanilla JS\n(www/*.html, common.js, common.css)"]
        LS["LocalStorage\n(테마·닉네임 즉시 캐싱)"]
        CAP["Capacitor Android Bridge\n(StatusBar · Safe Area)"]
    end

    subgraph External ["External Open API"]
        F1API["Jolpica F1 REST API\n(api.jolpi.ca/ergast/f1)"]
    end

    subgraph Backend ["Supabase (BaaS)"]
        AUTH["Supabase Auth\n(이메일/비밀번호 인증)"]
        DB[("PostgreSQL DB\nprofiles / predictions\n+ RLS 보안 정책")]
    end

    UI <--> LS
    UI --- CAP
    UI -- "비동기 fetch / Promise.all" --> F1API
    UI <-- "@supabase/supabase-js" --> AUTH
    UI <-- "Select / Upsert / 집계" --> DB
```

---

## 주요 기능 및 빠른 시연 가이드

### 1. 메뉴별 핵심 기능

| 메뉴 | 파일명 | 주요 기능 설명 |
| :--- | :--- | :--- |
| **홈 / 대시보드** | `index.html` | 다음 그랑프리(Next GP) 실시간 카운트다운(KST), 최신 레이스 하이라이트, 드라이버/팀 순위 요약 |
| **일정 및 결과** | `calendar.html` | 시즌 전체 라운드 일정(UTC→KST 변환), 본 레이스 및 퀄리파잉 순위표 조회, 퀄리파잉 API 미등록 시 본 레이스 출발 그리드(`grid`) 기반 자동 복원(Fallback) |
| **드라이버** | `driver.html` | 컨스트럭터별 소속 드라이버 프로필, 시즌 성적 및 커리어 스탯 조회 |
| **개러지 (팀 소개)** | `garage.html` | F1 컨스트럭터별 머신 스펙, 팀 히스토리 및 로스터 안내 |
| **서킷 & 히스토리** | `circuit.html`, `history.html` | 각 그랑프리 서킷 레이아웃 제원 및 F1 역대 시즌 기록 조회 |
| **승부 예측** | `predict.html` | 라운드별 포디움(P1·P2·P3) 우승 드라이버 예측 투표(중복 방지 Upsert) 및 전체 유저 득표율(%) 실시간 집계 |
| **로그인 / 설정** | `login.html`, `settings.html` | Supabase 이메일/ID 기반 로그인, 게스트/회원 상태 자동 분기, 12개 F1 공식 팀 리버리 테마 실시간 전환 및 APK 다운로드 연결 |

### 2. 빠른 시연 시나리오 (평가자용)
1. **게스트 모드 즉시 체험:** 별도 가입 없이 사이트 접속 시 기본 `GUEST` 상태로 모든 경기 일정·결과·드라이버 정보를 조회하고, `SETTINGS`에서 12가지 F1 팀 테마(페라리, 맥라렌, 레드불, 메르세데스, 캐딜락 등)를 즉시 미리보기할 수 있습니다.
2. **회원가입 및 데이터 동기화:** `SETTINGS` 우측 상단 **로그인** 버튼을 통해 계정을 생성·로그인하면 프로필 정보와 선택한 팀 컬러가 Supabase `profiles` 테이블에 영구 저장되며, 상단 헤더와 모든 페이지에 즉시 반영됩니다.
3. **승부 예측 투표:** `PREDICT` 메뉴에서 다가오는 그랑프리의 1~3위 드라이버를 선택해 제출하면 중복 없이 최신 예측으로 갱신되며 전체 참여자 투표 비율을 확인할 수 있습니다.

---

## 개발 환경 및 기술 스택

| 구분 | 기술 / 도구 | 상세 내용 |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) | Pretendard 웹폰트, CSS 변수 기반 동적 테마 엔진, 반응형 모바일 드로어 UI |
| **Web Hosting** | GitHub Pages | `main` 브랜치 기반 정적 웹 배포 (`mokoko1024-sketch.github.io/RAPI_OSS`) |
| **App Packaging** | Capacitor (`@capacitor/core`, `@capacitor/android`) | WebView 기반 안드로이드 네이티브 하이브리드 앱 (`com.rapi.pitstop`) |
| **Backend / DB** | Supabase (Auth, PostgreSQL) | 회원 인증, 프로필·테마 저장, 승부 예측 데이터 관리 및 RLS 접근 제어 |
| **External API** | Jolpica F1 API (Ergast 호환 REST API) | F1 공식 시즌 일정, 레이스 및 퀄리파잉 기록 JSON 비동기 연동 |
| **IDE & Build** | VS Code, Android Studio, Node.js (npm) | Windows 10/11 환경, Gradle 기반 APK 빌드 (`PITSTOP.apk`) |

---

## 프로젝트 구조

```text
RAPI_OSS/ (pitstop-app/)
├── www/                           # 웹 애플리케이션 소스 루트 (GitHub Pages 및 Capacitor webDir)
│   ├── index.html                 # 메인 대시보드 (Next GP 카운트다운, 순위 요약)
│   ├── calendar.html              # 그랑프리 일정 및 결과 (API 병렬 호출 + 그리드 폴백)
│   ├── driver.html                # 드라이버 프로필 및 스탯
│   ├── garage.html                # 컨스트럭터(팀) 개러지
│   ├── circuit.html               # 서킷 레이아웃 및 정보
│   ├── history.html               # F1 역대 히스토리
│   ├── predict.html               # 그랑프리 포디움 승부 예측 및 투표율 집계
│   ├── login.html                 # Supabase 기반 로그인 / 회원가입
│   ├── settings.html              # 회원 프로필 수정, 12종 F1 팀 테마 설정, APK 다운로드 링크
│   ├── common.css                 # 공통 디자인 시스템, 팀 컬러 변수, 모바일 Safe Area 스타일
│   ├── common.js                  # Supabase 초기화, 12종 팀 테마 엔진, 공통 헤더/모바일 드로어 렌더링
│   └── images/                    # 브랜드 로고, 드라이버/팀 리소스, 앱 아이콘용 favicon.png
├── apk/                           # 배포용 안드로이드 설치 파일 (PITSTOP.apk)
├── android/                       # Capacitor로 생성된 안드로이드 네이티브 프로젝트
├── pitstop_supabase_schema.sql    # Supabase PostgreSQL 테이블, RLS 정책, 트리거, 예시 쿼리
├── capacitor.config.json          # Capacitor 앱 ID, webDir, StatusBar 플러그인 설정
├── package.json                   # Node.js 및 Capacitor 의존성 명세
└── README.md                      # 프로젝트 안내 문서
```

---

## 외부 API 및 Supabase DB 상세 설계

### 1. 외부 F1 데이터 API (`Jolpica F1 API`)
기존 Ergast F1 API의 공식 후속 오픈 API인 **Jolpica F1 REST API**(`https://api.jolpi.ca/ergast/f1`)를 활용하여 별도 API 키 발급 없이 실시간 시즌 데이터를 JSON 형식으로 비동기(`fetch`) 호출합니다.

| 연동 페이지 | 호출 엔드포인트 | 활용 데이터 및 처리 방식 |
| :--- | :--- | :--- |
| `calendar.html` | `/{season}/{round}/results.json` | 본 레이스 최종 순위, 드라이버, 컨스트럭터, 완주 기록 및 출발 그리드(`grid`) 조회 |
| `calendar.html` | `/{season}/{round}/qualifying.json` | 퀄리파잉 Q1·Q2·Q3 랩타임 및 순위 조회 (`Promise.all`로 레이스 결과와 병렬 호출) |
| `index.html` | `/{season}.json` | 시즌 전체 라운드 일정 및 UTC 경기 시간을 한국 표준시(KST)로 변환해 다음 그랑프리 카운트다운 표시 |

* **데이터 폴백(Fallback) 로직:** API 서버에 퀄리파잉 데이터가 아직 업데이트되지 않아 빈 배열(`[]`)이 반환될 경우, 본 레이스 결과 JSON에 포함된 출발 그리드(`item.grid`) 값을 오름차순 정렬하여 퀄리파잉 순위표를 자동으로 복원합니다.

### 2. Supabase (BaaS: Auth & PostgreSQL DB)
전체 SQL 스키마와 RLS 보안 정책은 [`pitstop_supabase_schema.sql`](./pitstop_supabase_schema.sql)에서 확인할 수 있습니다.

| 테이블명 | 주요 컬럼 | 제약조건 및 핵심 연동 로직 |
| :--- | :--- | :--- |
| `profiles` | `id (UUID)`, `nickname`, `email`, `favorite_team`, `favorite_driver`, `bio`, `notify_kst` | `auth.users` 외래키 연동. `settings.html` 및 `common.js`에서 12종 팀 테마(`--team-primary`, `--team-secondary`, `--team-header-bg`)를 실시간 동기화 (`select` / `upsert`) |
| `predictions` | `id`, `user_id`, `season_year`, `round`, `grand_prix_name`, `p1_driver`, `p2_driver`, `p3_driver`, `points_earned` | `(user_id, season_year, round)` 복합 유니크(`UNIQUE`) 제약으로 1인 1라운드 중복 투표 방지 및 `CHECK` 제약으로 P1~P3 동일 드라이버 중복 선택 차단 |

> 🔒 **보안 설계 (RLS):** 클라이언트 코드(`common.js`)에는 **Anon(Public) Key**만 노출되며, 데이터베이스 레벨에서 **Row Level Security(RLS)** 정책을 활성화하여 로그인한 사용자 본인(`auth.uid() = id / user_id`)만 자신의 프로필과 예측 기록을 생성·수정할 수 있도록 제한했습니다.

---

## 개발 과정에서 겪은 어려움 및 해결 (Troubleshooting & 회고)

PITSTOP을 웹 사이트로 구현한 뒤 Capacitor를 통해 안드로이드 APK 앱으로 패키징하면서 겪은 주요 기술적 난관과 해결 과정입니다.

### 1. Android 15 Edge-to-Edge 정책으로 인한 상단 상태바·하단 내비게이션 바 겹침
* **문제 상황:** 웹 브라우저에서는 정상적으로 보이던 상단 헤더(PITSTOP 로고 및 햄버거 메뉴)가 안드로이드 APK로 빌드해 실행하자 스마트폰 상단 상태바(시계·배터리 아이콘)와 겹쳐 클릭이 불가능하고, 하단 여백이 시스템 내비게이션 바에 가려지는 문제가 발생했습니다.
* **해결 방법:**
  1. `www/common.css`의 모바일 미디어 쿼리(`@media (max-width: 768px)`)에 `env(safe-area-inset-top)`과 `env(safe-area-inset-bottom)` 안전 영역 패딩을 적용하고 모바일 상단 헤더를 `position: fixed`로 고정했습니다.
  2. `capacitor.config.json`에 `StatusBar` 플러그인 옵션(`"overlaysWebView": false`, `"style": "DARK"`, `"backgroundColor": "#15151E"`)을 명시하여 웹뷰가 상태바 영역을 침범하지 않도록 분리했습니다.

### 2. 외부 F1 API의 퀄리파잉 데이터 누락 및 비동기 렌더링 지연
* **문제 상황:** 그랑프리 직후 또는 특정 라운드 조회 시 `qualifying.json` 엔드포인트에서 데이터가 비어 있어 퀄리파잉 탭이 빈 화면으로 출력되거나, 레이스 결과와 퀄리파잉 결과를 순차 호출할 때 로딩 속도가 느려지는 현상이 있었습니다.
* **해결 방법:** `Promise.all`을 도입해 두 API를 병렬로 동시 요청하도록 개선하고, 퀄리파잉 응답이 비어 있을 때는 본 레이스 데이터의 `grid`(출발 순위) 값을 파싱해 퀄리파잉 순위표로 자동 대체하는 폴백(Fallback) 로직을 구현했습니다.

### 3. 팀 리버리 테마별 배지 가독성 및 레이아웃 깨짐 현상
* **문제 상황:** 맥라렌(주황), 레이싱 불스(하늘), 하스(은색) 등 밝은 팀 컬러를 선택했을 때 프로필 카드 내 팀 뱃지의 흰색 텍스트 가독성이 떨어지고, 긴 영문 팀명이 함께 출력되며 카드 레이아웃이 줄바꿈되는 문제가 발생했습니다.
* **해결 방법:** `settings.html` 프로필 요약 배지에서는 한국어 팀명만 간결하게 표시하도록 분리하고, 텍스트 색상을 고대비 다크 컬러(`#15151E`)와 `white-space: nowrap`으로 고정해 모든 12개 팀 테마에서 일관된 시인성과 레이아웃을 확보했습니다.

### 4. OneDrive 동기화 경로 내 Android Studio Gradle 빌드 파일 잠금 오류
* **문제 상황:** Windows 바탕화면(`OneDrive\Desktop`) 경로에서 프로젝트를 빌드하던 중, 아이콘 리소스를 교체하고 재빌드할 때 `Unable to delete directory ... android\app\build` 및 폴더 액세스 거부 오류가 발생하며 APK 생성이 중단되었습니다.
* **원인 및 해결:** OneDrive 실시간 백그라운드 동기화 프로세스가 Gradle 빌드 임시 폴더(`build/`)를 점유하면서 발생한 충돌임을 파악하고, 프로젝트 폴더를 동기화 간섭이 없는 일반 로컬 드라이브(`C:\pitstop-app`)로 이전한 뒤 `android` 플랫폼을 재구성하여 빌드 안정성과 속도를 확보했습니다.

### 5. 웹 파비콘(헬멧 아이콘)의 안드로이드 적응형 아이콘(Adaptive Icon) 잘림 현상
* **문제 상황:** 기존 웹사이트용 정사각형 `favicon.png`를 그대로 안드로이드 앱 아이콘으로 등록하자, 기기 런처의 원형(Circle)·둥근 사각형(Squircle) 마스크에 의해 헬멧 외곽선이 잘려 보이는 문제가 있었습니다.
* **해결 방법:** Android Studio의 **Image Asset Studio**에서 `Foreground Layer`의 `Resize` 비율을 `65%`로 조정하여 안전 영역(Safe Zone) 내부에 헬멧을 배치하고, `Background Layer`에 브랜드 테마 컬러(`#15151E`)를 적용해 모든 안드로이드 기기에서 깔끔하게 표시되도록 개선했습니다.

### 6. Windows PowerShell 스크립트 실행 정책(`PSSecurityException`) 오류
* **문제 상황:** VS Code 터미널에서 `npx cap sync android` 등 Capacitor CLI 명령어를 실행할 때 Windows 기본 보안 정책(`Restricted`)으로 인해 스크립트 실행이 차단되는 문제가 발생했습니다.
* **해결 방법:** PowerShell에서 `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` 명령어를 적용해 로컬 개발 환경의 CLI 실행 권한을 확보했습니다.

---

## 로컬 개발 및 APK 빌드 방법 (개발자용)

> 일반 사용자는 상단의 **웹 사이트 링크** 또는 **APK 다운로드 링크**를 이용하면 별도 세팅이 필요하지 않습니다. 아래 내용은 코드를 수정하고 APK를 직접 다시 빌드할 때만 진행합니다.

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
2. `Foreground Layer` 탭의 `Path`에서 `www/images/favicon.png`를 불러온 뒤, `Resize` 슬라이더를 약 60% ~ 70%로 조절하고 `Background Layer` 배경색(`#15151E`)을 설정한 뒤 **Next > Finish**를 누릅니다.
3. 상단 메뉴 **Build > Build Bundle(s) / APK(s) > Build APK(s)**를 클릭해 `android\app\build\outputs\apk\debug\app-debug.apk`를 생성합니다.

---

## 협업 및 변경 작업 규칙

* UI 및 사용자 안내 문구는 한국어를 기본으로 작성합니다.
* 웹 소스(`www/`) 수정 후 APK를 빌드하기 전에는 항상 `npx cap sync android`를 먼저 실행합니다.
* 모바일 레이아웃 및 Safe Area 여백 수정 시 `www/common.css`를 기준으로 통합 관리합니다.
* Supabase `service_role` 비밀키나 개인 로컬 환경 설정 파일은 저장소에 커밋하지 않습니다.
