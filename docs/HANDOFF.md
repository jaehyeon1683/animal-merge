# 동물합치기 — 개발자 인수 문서 (HANDOFF)

다음 개발자가 GitHub 에서 이어받아 기능 브랜치 → main 머지 워크플로로 진행하기 위한 문서.

---

## 1. 프로젝트 구조

```
animal-merge/
├── README.md
├── package.json          # vite + phaser
├── vite.config.js        # phaser 청크 분리, port 5175
├── index.html
├── data/                 # 게임 수치 JSON (단일 출처, 핫스왑 가능)
│   ├── animals.json
│   ├── physics-config.json   ⭐ 물리 파라미터 — 재미의 90%
│   ├── combo-multipliers.json
│   ├── special-animals.json  # 12종 + 8가지 조건 타입
│   └── collection.json
├── public/assets/
│   ├── animals/   # 11 PNG
│   ├── specials/  # 12 PNG
│   ├── bg/        # 3 PNG
│   ├── ui/        # 5 PNG
│   └── effects/   # 3 PNG (선택)
└── src/
    ├── main.js
    ├── config/
    │   ├── constants.js       # SCREEN/CONTAINER/COLORS/TIER_COLORS/SCENE_KEYS/STORAGE_KEY
    │   └── game-config.js     # Phaser config + Matter physics
    ├── scenes/                # Phaser.Scene 6개
    ├── entities/              # Animal (Matter circle body + sprite)
    ├── systems/               # 7개 (Physics/Drop/Merge/Score/GameOver/Effect/Collection)
    ├── ui/                    # ScoreHUD/NextPreview/GameOverLine
    └── managers/              # EventBus/SaveManager/AudioManager/DataRegistry
```

### 1.1 모듈 결합 원칙
- `systems/` 끼리 직접 import 금지. 시스템 간 통신은 **EventBus** (`managers/EventBus.js`).
- `data/*.json` 만 게임 수치(데미지/사이즈/물리 파라미터)의 단일 출처.
- **물리 게임의 90% 가치는 `physics-config.json`** — 코드 변경보다 JSON 튜닝이 우선.
- Animal 인스턴스의 Matter body 참조는 `body.animalRef` (gameObject 키는 Phaser 가 emit 자동 호출하니 절대 사용 X — R9.5 버그 참고).

---

## 2. 핵심 게임 루프

```
BootScene → 모든 PNG 프리로드 + placeholder 폴백
TitleScene → 게임 시작 / 도감 / 사운드 토글
GameScene → 메인 루프
   ├ DropSystem      : 탭/드래그 위치 → 드롭, 다음 동물 큐
   ├ PhysicsSystem   : Matter 환경 + 동물 인스턴스 추적, syncSprite 매 프레임
   ├ MergeSystem     : 같은 티어 충돌 감지 → mergeDelay 50ms 후 합체
   ├ ScoreSystem     : 합체 점수 + 연쇄 배수 (1.5초 안)
   ├ GameOverSystem  : 라인 위 + 안정 상태 → 2초 grace → fire
   ├ EffectSystem    : 합체 파티클/화면 흔들림/ring 펄스
   └ CollectionSystem: 특별 동물 8가지 조건 검사
GameOverScene → 1.5초 페이드
ResultScene → 점수/최고기록/도감 진행도 + 재시작/타이틀/도감
CollectionScene → 그리드 (기본 11 + 특별 12)
```

### 2.1 흐름 검증 포인트
- 마을 → 게임 시작 → 동물 드롭 → 같은 티어 합체 → 다음 티어 등장 → 점수
- 연쇄 합체 (1.5초 안 다음 합체) → 콤보 배수
- 게임오버 라인 위 → 빨간 점선 깜빡 → 2초 유예 → 게임오버
- 결과 → 다시 / 타이틀 / 도감
- 도감에서 발견한 동물 색칠, 미발견 검은 실루엣
- 특별 조건 달성 시 NEW! 큰 카드 팝업

### 2.2 이벤트 버스 규약 (EventBus)
| 이벤트 | 페이로드 | 발행 | 구독 |
|--------|----------|------|------|
| `animal:dropped` | `{tier, x, y}` | DropSystem | (분석) |
| `drop:queue-updated` | `{current, next}` | DropSystem | NextPreview |
| `merge:resolved` | `{fromTier, toTier, x, y}` | MergeSystem | Score/Effect/Collection/GameScene |
| `merge:max` | `{tier}` | MergeSystem | ScoreSystem |
| `score:updated` | `{score, gained, chain, multiplier, label, x, y}` | ScoreSystem | ScoreHUD/Effect/Collection/GameScene |
| `gameover:warning-start` | `{}` | GameOverSystem | GameOverLine, CollectionSystem |
| `gameover:warning-end` | `{}` | GameOverSystem | GameOverLine |
| `gameover:fire` | `{}` | GameOverSystem | GameScene |
| `collection:unlocked` | `{tierId, tier}` | GameScene | (분석) |
| `special:unlocked` | `{special}` | CollectionSystem | GameScene |

---

## 3. 주요 파일 가이드

### 3.1 진입 / 설정
- `src/main.js` — Phaser.Game 부팅 + DEV 에러 오버레이
- `src/config/game-config.js` — Phaser config + Matter (gravity/positionIterations/velocityIterations)
- `src/config/constants.js` — SCREEN(390×844), CONTAINER(350×600), GAMEOVER, COLORS

### 3.2 씬 (`src/scenes/`)
- `BootScene.js` — placeholder 텍스처(11 티어 색깔 원) + PNG 일괄 프리로드 + 로딩 진행 바 + loaderror graceful
- `TitleScene.js` — 진입 + 사운드 토글 + bg_title
- `GameScene.js` — 메인 루프, EventBus.clear() 진입 시 + bg_game
- `GameOverScene.js` — 페이드 후 ResultScene
- `ResultScene.js` — 점수/최고/누적 + 재시작/타이틀/도감
- `CollectionScene.js` — 그리드 (기본 + 특별)

### 3.3 엔티티 (`src/entities/`)
- `Animal.js` — Matter circle body + sprite + spawnTime (게임오버 grace) + dead 플래그. **body.animalRef 사용** (gameObject X)

### 3.4 시스템 (`src/systems/`)
- `PhysicsSystem.js` — Matter world 설정 적용 + animals Set + syncAll
- `DropSystem.js` — 입력 → 드롭, 다음 동물 큐, 가이드라인 점선, 35개 가드
- `MergeSystem.js` — collisionstart 구독, 같은 티어 + 미합체 → mergeDelay 50ms 후 _performMerge. **mergeForce 는 newAnimal 생성 *전*에 적용** (자기 폭발 방지)
- `ScoreSystem.js` — 합체 이벤트 → 점수 + 연쇄 배수 (chainResetMs 1500ms)
- `GameOverSystem.js` — 라인 위 + 안정 + spawn grace 400ms 통과 + 2초 grace → fire. **화면 밖 자동 제거**
- `EffectSystem.js` — 합체 파티클 8~12개 + 화면 흔들림 + ring 펄스 + 콤보 흔들림
- `CollectionSystem.js` — 8가지 조건 검사 (chain_combo/total_merge/high_score/single_game_score/tier_reach/simultaneous/speed_merge/no_gameover/season)

### 3.5 매니저 (`src/managers/`)
- `EventBus.js` — Phaser 의존 없는 lightweight 이벤트 버스 (clear() 보유)
- `SaveManager.js` — localStorage `animal-merge:save:v1` (highScore/totalMerges/totalRuns/collected/specialUnlocked/bestChain/totalMergesByTier/soundOn)
- `AudioManager.js` — WebAudio 절차적 SFX (drop/bounce/merge[티어별 음높이]/combo/unlockNew/gameOver/uiClick)
- `DataRegistry.js` — 5개 JSON import + helper (getAnimalByTier/getMaxTier/getPhysicsConfig/getComboMultiplier/getAllSpecials)

### 3.6 UI (`src/ui/`)
- `ScoreHUD.js` — 점수 + 최고 기록 + 카운트업 트윈 + 펄스
- `NextPreview.js` — 상단 가운데 다음 동물 미리보기
- `GameOverLine.js` — 점선 + 경고 시 깜빡

---

## 4. 저장 데이터 구조

**localStorage Key**: `animal-merge:save:v1`

```json
{
  "version": 1,
  "highScore": 0,
  "totalMerges": 0,
  "totalRuns": 0,
  "collected": { "tier1": true, ... },
  "specialUnlocked": { "golden_hamster": true, ... },
  "bestChain": 1,
  "totalMergesByTier": { "1": 12, "5": 100, ... },
  "soundOn": true
}
```

- 단일 JSON, 정의는 `src/managers/SaveManager.js` 의 `DEFAULT_STATE`.
- 마이그레이션: `version` 증가 + load 측에서 분기.
- 초기화: `Save.reset()`.

---

## 5. 알려진 버그 / 제한

1. **시각 검증은 수동** — CI 는 빌드까지만 보장.
2. **PNG 가 1024×1024 라 커서 첫 로딩 ~5초** — 모바일 LAN 기준. 추후 텍스처 atlas 또는 사이즈 다운 검토.
3. **시즌 동물** — 시스템 시계 의존. iOS Safari 의 `Date()` 가 정상 동작하지만 사용자 시계 변경 시 우회 가능.
4. **WebAudio 자동 재생 정책** — iOS Safari 첫 탭 전엔 무음. 의도된 동작.
5. **AdManager 미통합** — 카드 크롤러즈 패턴 차용해서 추가 가능 (rewarded 부활/리롤, interstitial 결과화면).
6. **앱 아이콘 미준비** — `public/assets/icon/` 후보 파일 추가 필요.
7. **Matter sleep 비활성화** — enableSleeping false 라 100+ 동물 시 성능 저하 가능. 35개 maxBodies 가드 적용됨.

---

## 6. 미완성 / 개선 여지

- **에셋 폴리시** — 동물 PNG 가 원형(공 모양) 으로 fit 되지 않으면 충돌 어색. `docs/GPT_PROMPTS.md` 의 ball-shaped 강조 프롬프트로 재생성 필요시.
- **광고 SDK** — `src/managers/AdManager.js` 신규 작성 + GameOver 부활 / Result interstitial 훅 (카드 크롤러즈 패턴).
- **i18n** — 한국어 고정. `data/i18n/*.json` 도입 가능.
- **밸런싱** — 1만 회 시뮬레이션 도구 (`scripts/sim.js`) 권장. 콤보 7장까지 도달 빈도 통계.
- **백업 동물** — 현재 11종, 12 티어 추가 가능 (legendary 위 — 신화 등급).
- **시즌 이벤트** — 현재는 월 기반만. 주말 한정 / 이벤트 기간 한정 등 확장.
- **챕터/스테이지 모드** — 현재 endless 만. 목표 점수 달성 챌린지 모드 추가 가능.

---

## 7. 다음 개발자 작업 순서 (권장)

1. **GitHub 클론** — `git clone https://github.com/jaehyeon1683/animal-merge.git`
2. **로컬 검증** — `npm install && npm run dev` 후 마을 → 게임 → 합체 → 게임오버 → 결과 → 재시작 1사이클
3. **모바일 검증** — Chrome DevTools 디바이스 모드 (iPhone 14 / iPhone SE / Galaxy S20). [docs/PLAYTEST.md](PLAYTEST.md) 참고
4. **물리 튜닝** — `data/physics-config.json` 의 gravity/mergeForce/density/restitution/friction 미세 조정. [docs/ROUND_LOG.md](ROUND_LOG.md) 의 사이클 1~2 변경 이력 참고
5. **에셋 폴리시** — GPT 가 만든 동물 PNG 가 원형 fit 안 되면 [docs/GPT_PROMPTS.md](GPT_PROMPTS.md) ball-shaped 프롬프트로 재생성
6. **광고 SDK 연동** — 카드 크롤러즈 `src/managers/AdManager.js` 패턴 차용
7. **앱인토스 빌드** — `npm run build` → `dist/` 토스 WebView 패키지 업로드

---

## 8. 코딩 컨벤션 (요약)
- ES Module / 클래스 기반 (Scene/GameObjects)
- 파일당 하나의 `export default`
- camelCase 변수, PascalCase 클래스, UPPER_SNAKE 상수
- 주석 한국어
- 씬 `shutdown()` 에서 EventBus.off + 타이머 정리 + 시스템 destroy
- `update()` 안에서 `new` 키워드 금지 (풀 사용 권장 — 현재는 동물 생성이 합체 시점이라 OK)
- 물리 step 가변화 X (60Hz 고정)
- density 는 반드시 티어 단조증가 (현재 0.0010 → 0.0036)

---

## 9. 빌드 / 배포

```bash
npm run dev        # http://localhost:5175 (HMR)
npm run build      # dist/
npm run preview    # http://localhost:4175
```

빌드 산출물:
- `dist/index.html`
- `dist/assets/index-*.js` ~36 kB / gzip 12 kB (게임 코드)
- `dist/assets/phaser-*.js` ~1.5 MB / gzip 340 kB (라이브러리)

---

## 10. 절대 하지 말 것

- Matter.js positionIterations/velocityIterations 크게 변경 X (현재 8/6, 안정 검증됨)
- 합체 핵심 로직 (같은 티어 충돌 → 다음 티어) 손대지 마
- 동물 티어 순서/개수 변경 X (세이브 깨짐)
- 동물 ID 변경 X
- 물리 step 가변화 X (60Hz 고정)
- `body.gameObject` 키 사용 X (Phaser MatterPhysics 가 emit 자동 호출 → TypeError, R9.5 참고)
