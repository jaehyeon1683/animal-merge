# 동물합치기 (Animal Merge)

물리 드롭 합치기 퍼즐 + 동물 수집. 수박게임 + 네코아츠메.
앱인토스(토스) WebView 환경 배포 전제, 둥글둥글 chibi 도트 픽셀아트.

## 장르
- 물리 퍼즐 / 합치기 / 수집

## 사용 스택
- **Vite 5.4** — 개발/빌드
- **Phaser 3.80** — 2D 게임 엔진
- **Matter.js** — Phaser 내장 물리 엔진 (원형 콜라이더 + 충돌 이벤트)
- **WebAudio API** — 절차적 효과음
- **localStorage** — 영구 저장
- React/Next.js/백엔드 미사용

## 기준 환경
- 모바일 세로 390 × 844 (FIT 스케일)
- 터치 우선, pointer1 만 사용
- 60fps 목표 (턴제 아니라 물리 시뮬 부드러움 중요)

## 실행 방법
```bash
cd animal-merge
npm install
npm run dev          # http://localhost:5175
npm run build        # dist/
npm run preview      # 빌드 결과 미리보기
```

## 핵심 메카닉

### 합체 규칙
- 화면 위에서 동물 떨어뜨림 (탭/드래그로 위치 결정)
- 같은 티어 동물 2마리 닿으면 → 다음 티어로 합체
- 합체 시 약간 위로 튀어오름 + 주변 동물 살짝 밀어냄 (mergeForce)
- 게임오버 라인 위로 동물이 2초 이상 머무르면 → 게임오버

### 동물 11 티어
| Tier | 동물 | 점수 | 드롭 가능 |
|---:|---|---:|:---:|
| 1 | 햄스터 | 10 | ✓ |
| 2 | 아기토끼 | 30 | ✓ |
| 3 | 아기고양이 | 60 | ✓ |
| 4 | 아기강아지 | 100 | ✓ |
| 5 | 토끼 | 150 | ✓ |
| 6 | 고양이 | 210 | |
| 7 | 강아지 | 280 | |
| 8 | 여우 | 360 | |
| 9 | 곰 | 450 | |
| 10 | 사자 | 550 | |
| 11 | 전설 | 1000 | |

### 연쇄 (콤보)
| 체인 | 배수 | 라벨 |
|---:|---:|---|
| 2 | ×1.5 | x2! |
| 3 | ×2 | x3! |
| 4 | ×3 | x4!! |
| 5 | ×4 | x5!!! |
| 6 | ×5.5 | x6 GREAT! |
| 7 | ×7 | x7 INSANE! |

## 주요 기능
- **물리 합체**: Matter.js 원형 콜라이더, 같은 티어 충돌 → 합체 (중복 방지 플래그 + 50ms delay)
- **드롭 미리보기**: 좌우 이동 가능, 점선 가이드라인
- **콤보**: 1.5초 안에 다음 합체 → 배수 증가, 7체인까지
- **도감**: 기본 11종 + 특별 12종 (조건부 해금) — 미발견은 검은 실루엣
- **특별 동물 12종**:
  - 황금 햄스터 (5연쇄), 무지개 토끼 (토끼 100합체), 별빛 고양이 (10000점)
  - 전설 드래곤 (Tier 11 도달), 불꽃 곰 (30초 10합체), 천사 토끼 (5분 무게임오버)
  - 유령 햄스터 (햄스터 20합체/판), 악마 고양이 (고양이 10합체/판), 왕관 사자 (30000점)
  - 눈꽃 여우 (겨울 12~2월), 벚꽃 강아지 (봄 3~5월), 사자 3총사 (사자 3마리 동시)
- **메타 강화**: 누적 합체 / 최고 점수 / 도감 진행도 영속화
- **사운드 On/Off**: 타이틀 우상단 토글, localStorage 영속
- **백그라운드 자동 일시정지**: 탭 전환/홈 시 입력 차단 + 물리 정지
- **신규 해금 연출**: NEW! 큰 카드 팝업 (어두운 오버레이 + 동물 120px + 별 6개 방사)
- **점수 카운트업**: 200ms 트윈 + 펄스
- **합체 이펙트**: 화면 흔들림 + 원형 파티클 8~12개 + 흰빛 ring 펄스
- **AdManager 미통합** (필요 시 카드 크롤러즈 패턴 차용)

## 폴더 구조
```
animal-merge/
├── index.html
├── package.json
├── vite.config.js
├── data/                 # 게임 수치 JSON (단일 출처)
│   ├── animals.json          # 11 티어 + 점수/사이즈/설명
│   ├── physics-config.json   # gravity/mergeForce/drop/engine/티어별 물리
│   ├── combo-multipliers.json
│   ├── special-animals.json  # 특별 동물 12종 + 조건
│   └── collection.json
├── public/assets/        # PNG (동물 23 + 배경 3 + UI 5 + fx 3 = 34장)
│   ├── animals/  specials/  bg/  ui/  effects/
├── src/
│   ├── main.js
│   ├── config/                # constants, game-config (Matter)
│   ├── scenes/                # Boot/Title/Game/GameOver/Result/Collection
│   ├── entities/              # Animal (Matter circle + sprite)
│   ├── systems/               # Physics/Drop/Merge/Score/GameOver/Effect/Collection
│   ├── ui/                    # ScoreHUD/NextPreview/GameOverLine
│   └── managers/              # EventBus/SaveManager/AudioManager/DataRegistry
└── docs/
    ├── HANDOFF.md
    ├── PLAYTEST.md
    ├── ROUND_LOG.md
    ├── ASSET_SPEC.md
    └── GPT_PROMPTS.md
```

## 강화 루프 (08_ANIMAL_MERGE_ENHANCE_LOOP)
8라운드 1사이클 — 물리(3) → 콘텐츠(2) → 폴리시(2) → 안정성(1).
**물리 비율 37%** (이 게임의 재미 = 물리 느낌).

### 진행 기록
- **사이클 1 (Phase 0~2 + R1~R8)**: gravity/mergeForce/cooldown 1차 튜닝 + 특별 동물 +5 + 도감 텍스트
- **R9 안정성**: 합체 직후 자기 폭발 차단 + 새 동물 400ms 무적 + 화면 밖 자동 제거
- **R9.5 긴급**: TypeError 'body.gameObject.emit' 수정 (gameObject → animalRef)
- **사이클 2 (R10~R16)**: 시즌/동시 보유 조건 + 합체 바운스 + NEW! 큰 팝업 + tier1~3 미세 + EventBus.clear + 콤보 7장 + 점수 카운트업

자세한 내역: [docs/ROUND_LOG.md](docs/ROUND_LOG.md)

## 더 자세히
- 인수인계: [docs/HANDOFF.md](docs/HANDOFF.md)
- 테스트: [docs/PLAYTEST.md](docs/PLAYTEST.md)
- 에셋: [docs/ASSET_SPEC.md](docs/ASSET_SPEC.md), [docs/GPT_PROMPTS.md](docs/GPT_PROMPTS.md)
- 강화 루프: [../08_ANIMAL_MERGE_ENHANCE_LOOP.md](../08_ANIMAL_MERGE_ENHANCE_LOOP.md)
