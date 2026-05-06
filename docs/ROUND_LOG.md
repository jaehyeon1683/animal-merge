# 동물합치기 — 강화 루프 진행 로그

> 매 라운드 시작 전 이 문서를 읽고 이전 변경사항을 파악할 것.
> 8라운드 1사이클: 물리(3) → 콘텐츠(2) → 폴리시(2) → 안정성(1)

---

## 사이클 1 (Phase 0~2 + R1~R8) — 2026-05-06

### Phase 0~2 베이스라인
- Vite 5.4 + Phaser 3.80 + Matter.js (내장)
- 모바일 세로 390×844, FIT 스케일
- 컨테이너 350×600 (중앙), 게임오버 라인 = 컨테이너 상단 +100px
- 동물 11 티어 (햄스터 → … → 전설), 드롭은 Tier 1~5
- 시스템: Physics/Drop/Merge/Score/GameOver/Effect/Collection
- 씬: Boot/Title/Game/GameOver/Result/Collection

### R1 🔧 물리 튜닝
- `gravity.y`: 1.0 → 0.9 (모바일 위치 컨트롤 여유)
- `mergeForce`: 0.02 → 0.025 (합체 폭발감 보강)
- `dropCooldown`: 500 → 420 ms (더 액티브)
- 변경 폭 10~16% (스펙 20% 이내 준수)

### R2 📦 콘텐츠
- 특별 동물 4 → 7 (+ fire_bear 30초 10합체, angel_rabbit 5분 무게임오버, ghost_hamster 햄스터 20합체)
- speed_merge / no_gameover 신규 조건 타입 + CollectionSystem 핸들러

### R3 🔧 물리 재튜닝
- tier10/11 density 0.0028/0.0030 → 0.0032/0.0036 (3.6배 비율, 무게감 강화)
- tier10/11 friction 0.70/0.75 → 0.72/0.78 (큰 동물 안정성)

### R4 ✨ 폴리시
- 드롭 가이드라인 (점선) — 현재 동물 위치 → 바닥
- 미리보기 좌우 이동 시 가이드라인도 따라옴
- (R5 물리 영향 X — 시각만)

### R5 🔧 물리 재튜닝
- 모든 티어 `frictionAir`: 0.02 → 0.025 (튀는 시간 약간 줄임 → 정착 빨라짐)

### R6 🐛 안정성
- DropSystem 에 `physics.getCount() >= maxBodies` 가드 — 물리체 35개 초과 시 드롭 거부
- 합체 중복 방지 플래그는 R0(Phase 1) 부터 유지
- 게임오버 유예 2초 타이머 R0 부터 유지

### R7 📦 콘텐츠
- 특별 동물 7 → 9 (+ demon_cat 고양이 10합체, crowned_lion 30,000점)
- 도감 텍스트 3종 보강 (여우/곰/사자)

### R8 ✨ 폴리시 마무리
- ResultScene fadeIn 400ms (슬라이드 인 효과)

---

## 사이클 1 결과
- 빌드: 35 modules, **index 33 KB / gzip 11 KB**, 2.20s
- 콘텐츠: 동물 11 + 특별 9 = 20종
- 물리 핵심 파라미터 1차 튜닝 완료

---

## 사이클 2 R9 🐛 안정성/물리 통합 — 사용자 버그 리포트 대응

### 발견 버그 (5종)
1. **🔴 Critical**: 합체 직후 새 동물이 자기 mergeForce 에 휘말려 위로 튀어 부당 게임오버 (mergeForce 가 newAnimal 생성 *후* 호출됨)
2. **🔴 Critical**: 새 동물 무적 시간 X — 합체로 라인 근처 등장 시 즉시 grace 카운트
3. **🟡**: 화면 밖 물리체 자동 제거 X
4. **🟡**: vy 임계값 0.5 너무 엄격 — 살짝 떨려도 안정 인식 X
5. **🟡**: `goA === goB` 자기 자신 합체 가드 X

### 수정
- `MergeSystem._performMerge` — `_applyMergeForce` 호출을 newAnimal 생성 *전*으로 이동 → 자기 자신 force 적용 차단
- `Animal.constructor` 에 `spawnTime = performance.now()` 추가 (drop/합체 양쪽 다 자동 적용)
- `GameOverSystem.update`:
  - SPAWN_GRACE_MS = 400 → 새 동물 400ms 동안 게임오버 체크 제외
  - STABLE_VY_THRESHOLD: 0.5 → 1.0 (살짝 떨림 허용)
  - 화면 밖 (y > SCREEN.HEIGHT + 100) 자동 제거 + 동물 인스턴스 정리
- `MergeSystem._performMerge` 에 `if (goA === goB) return` 가드 + `?.` 옵셔널 체이닝

### 빌드
- 35 modules (변경 없음, 코드량 +30 LOC)
- 빌드 통과

---

## R9.5 🚨 긴급: TypeError 'body.gameObject.emit' 수정
- **원인**: Phaser MatterPhysics 가 `body.gameObject` 에 자동 emit 호출 시도. Animal 은 EventEmitter 아님 → TypeError
- **수정**: `body.gameObject` → `body.animalRef` (Phaser 가 안 건드는 키)
- MergeSystem 의 `a.gameObject` → `a.animalRef` 일괄 교체

---

## 사이클 2 R10~R16

### R10 📦 콘텐츠 — 특별 동물 +3
- snowflake_fox (겨울 12~2월), cherry_dog (봄 3~5월), triple_lion (사자 3마리 동시)
- 신규 조건 타입: `season` (월), `simultaneous` (동시 보유)
- CollectionSystem 생성자에 physicsSystem 추가

### R11 🔧 물리 — 합체 바운스
- 새 동물 spawn 시 `setVelocity({y:-1.5})` 살짝 위로 (수박게임 합체 쾌감)

### R12 ✨ 폴리시 — NEW! 큰 카드 팝업
- 도감 첫 해금 시 어두운 오버레이 + 황금 ring + 동물 120px + NEW! 뱃지 + 별 6개 방사
- Back.easeOut 등장 펄스, 1.6s 후 페이드

### R13 🔧 물리 — tier1~3 미세 조정
- tier1 restitution 0.30 → 0.32 (햄스터 통통)
- tier1~3 friction/frictionAir 미세 조정

### R14 🐛 안정성
- GameScene.create 진입 시 `EventBus.clear()` — 이전 씬 잔재 정리
- (R9 의 화면 밖 자동 제거 + spawn grace 유지)

### R15 📦 콘텐츠 — 콤보 표 확장
- 5장 → **7장** 까지 (x4, x5.5, x7 추가)
- 6연쇄 "GREAT!", 7연쇄 "INSANE!" 라벨

### R16 ✨ 폴리시 — 점수 카운트업
- ScoreHUD 점수 변화 시 200ms 카운트업 트윈 + 1.15 → 1.0 펄스

### 사이클 2 빌드
- 35 modules / **index 36 KB / gzip 12 KB** / 2.33s
- 동물 11 + 특별 12 = **23종**

---

## 다음 라운드 (사이클 2 R9~R16) 후보

### R9 (물리)
- 합체 직후 새 동물의 초기 속도 0 → 약간의 위쪽 튀어오름 (바운스 효과)
- mergeDelay 50 → 30 ms 축소 시 합체 즉각성

### R10 (콘텐츠)
- 시즌 동물 (눈꽃 여우, 벚꽃 강아지) — 시즌 조건 타입 추가
- 도감 텍스트 시즌 정보 표시

### R11 (물리)
- 박스 폭/높이 비율 조정 (350×600 → 위에서 좁게 시작)
- 게임오버 라인 동물 크기에 따라 다이나믹

### R12 (폴리시)
- NEW! 동물 등장 시 화면 중앙 큰 카드 (현재는 작은 텍스트)
- 점수 카운트업 애니메이션

### R13 (물리)
- 연쇄 발생 시 새 동물의 frictionAir 일시 상승 (정착 빠르게)

### R14 (안정성)
- 화면 밖 물리체 자동 제거 (좌우 벽 떨어진 것)
- console.log 잔존 정리

### R15 (콘텐츠)
- 백업 도감 텍스트 + 특별 동물 12종 목표

### R16 (폴리시)
- BGM 절차적 음악 추가 (AudioManager 확장)
- 통계 화면 (총 합체 수, 누적 점수, 최장 연쇄)

---

## 절대 하지 말 것 (스펙 준수)

- Matter.js positionIterations/velocityIterations 크게 변경 X
- 합체 핵심 로직 (같은 티어 충돌 → 다음 티어) 손대지 마
- 동물 티어 순서/개수 변경 X (세이브 깨짐)
- 동물 ID 변경 X
- 물리 step 가변화 X (60Hz 고정)
