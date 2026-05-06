# 동물합치기 — 플레이테스트 가이드 (PLAYTEST)

QA 와 개발자가 출시 전 점검할 항목 모음.

---

## 1. 테스트 방법

### 1.1 로컬 (개발 모드)
```bash
npm install
npm run dev
# http://localhost:5175
```
- 콘솔 에러 0 이 정상
- DEV 모드는 화면 상단 빨간 박스로 에러 즉시 표시

### 1.2 로컬 (빌드 미리보기)
```bash
npm run build
npm run preview
# http://localhost:4175
```

### 1.3 모바일 시뮬레이션
- Chrome DevTools → Device Toolbar (Ctrl+Shift+M)
- iPhone 14 (390×844), iPhone SE (375×667), Galaxy S20 (360×800)

---

## 2. 정상 동작 체크리스트 (게임플레이)

### 2.1 진입 / 타이틀
- [ ] BootScene "Loading 0~100%" 진행 바 (PNG 34장 로드)
- [ ] PNG 누락 시 `[BootScene] load fail` 콘솔 warn (게임은 계속)
- [ ] TitleScene 배경 (bg_title) 깔림
- [ ] 사운드 토글 🔊 ↔ 🔇, 새로고침 후에도 유지
- [ ] "게임 시작" / "도감" 버튼 정상

### 2.2 플레이 (Game)
- [ ] GameScene 배경 (bg_game) 깔림 + 컨테이너(350×600) 가운데
- [ ] 점수 HUD (좌상단 점수, 우상단 최고기록, 가운데 다음 동물)
- [ ] 드롭 미리보기가 터치/드래그 따라 좌우 이동
- [ ] 미리보기 아래 점선 가이드라인 따라옴
- [ ] 손 떼면 동물 떨어짐 (cooldown 420ms)
- [ ] 같은 티어 두 마리 닿으면 합체 → 다음 티어 등장
- [ ] 합체 시 화면 살짝 흔들림 + 원형 파티클 8~12개 + 흰빛 ring
- [ ] 합체 결과가 살짝 위로 튀어오름 (자기 폭발 X)
- [ ] 1.5초 안에 다음 합체 → 콤보 배수 ("x2!" / "x3!" / ... / "x7 INSANE!")
- [ ] 콤보 시 점수 카운트업 + 펄스
- [ ] 7체인 도달 가능

### 2.3 게임오버
- [ ] 동물이 게임오버 라인(상단 100px) 위로 쌓이면 빨간 점선 깜빡
- [ ] 2초 유예 후 게임오버 → 페이드 → ResultScene
- [ ] 합체 직후 새 동물이 라인 근처에 등장해도 400ms 무적 (즉시 게임오버 X)
- [ ] 화면 밖으로 떨어진 동물 자동 제거 (성능)

### 2.4 결과 / 재시작
- [ ] ResultScene fadeIn 슬라이드
- [ ] 점수 / 신기록 표시 / 누적 소울 / 도감 진행도
- [ ] "다시 시작" → GameScene fresh
- [ ] "타이틀로" → TitleScene
- [ ] "도감" → CollectionScene

### 2.5 도감 (Collection)
- [ ] CollectionScene 배경 (bg_collection)
- [ ] 기본 동물 11종 그리드 (4 열)
- [ ] 발견한 동물 PNG 색칠 + 이름
- [ ] 미발견 동물 검은 실루엣 + "???"
- [ ] 특별 동물 12종 별도 섹션 (황금 ring 강조)
- [ ] "발견한 카드 X/11", "특별 동물 X/12" 카운트

### 2.6 특별 동물 해금 (8가지 조건)
- [ ] **chain_combo**: 1판에서 5연쇄 → 황금 햄스터
- [ ] **total_merge**: 토끼 100회 → 무지개 토끼 (누적)
- [ ] **high_score**: 10000점 돌파 → 별빛 고양이
- [ ] **tier_reach**: Tier 11 도달 → 전설 드래곤
- [ ] **speed_merge**: 30초 내 10합체 → 불꽃 곰
- [ ] **no_gameover**: 5분 라인 안 넘김 → 천사 토끼
- [ ] **simultaneous**: 사자 3마리 동시 → 사자 3총사
- [ ] **season**: 12~2월 → 눈꽃 여우, 3~5월 → 벚꽃 강아지
- [ ] 해금 시 NEW! 큰 카드 팝업 (어두운 오버레이 + 동물 120px + 별 6개 방사 + Back.easeOut 펄스)

### 2.7 저장
- [ ] 결과화면 후 localStorage `animal-merge:save:v1` 갱신
- [ ] 새로고침 후 최고 점수 / 도감 / 특별 해금 / 누적 합체 유지
- [ ] 사운드 토글 영속화

---

## 3. 모바일 테스트 체크리스트

### 3.1 화면
- [ ] 가로 모드에서도 세로 강제 (FIT 스케일)
- [ ] 노치/세이프에어리어 침범 없음
- [ ] 컨테이너 / 점수 HUD / 다음 동물 미리보기 모두 화면 안

### 3.2 터치
- [ ] 미리보기가 손가락 위치 따라 좌우 이동
- [ ] 컨테이너 좌우 벽 바깥으론 미리보기 이동 X (clamp)
- [ ] 탭 → 떼면 드롭 (누른 채 이동만 미리보기)
- [ ] 멀티터치 무시 (pointer1만)

### 3.3 성능
- [ ] 첫 로딩 5초 이내 (LAN 기준, PNG 34장)
- [ ] 동물 30개+ 동시 존재 시 60fps 유지
- [ ] 5분 플레이 후 사망 → 재시작 5회 반복, 메모리 안정

### 3.4 호환성
- [ ] iOS Safari 정상 동작
- [ ] Android Chrome 정상 동작
- [ ] WebAudio 첫 탭 후 사운드 정상
- [ ] 백그라운드/탭 전환 → 자동 일시정지 (matter.world.enabled = false + 입력 차단)
- [ ] 복귀 시 자동 재개

---

## 4. 앱인토스 적용 전 확인 항목

- [ ] `npm run build` 성공 + `dist/` 산출물 정상
- [ ] `vite.config.js` `base: './'` — 절대경로 의존 없음
- [ ] 외부 CDN 미사용
- [ ] PNG 에셋 라이선스/출처 (`docs/ASSET_SPEC.md`)
- [ ] WebView `localStorage` 접근 가능
- [ ] 자동 재생 정책 — 첫 탭 후 사운드
- [ ] 백키/홈키 → 백그라운드 가드 (visibilitychange)
- [ ] 광고 SDK (카드 크롤러즈 패턴) 통합 후 — 결과화면 interstitial / 게임오버 rewarded
- [ ] 앱 아이콘 `public/assets/icon/` 배치
- [ ] 콘솔 에러 0
- [ ] 1사이클 (시작 → 게임 → 게임오버 → 결과 → 재시작) 5회 반복 시 크래시 없음

---

## 5. 회귀 테스트 (수정 후 재확인)

자주 깨지는 영역:
1. **합체 중복 (Critical)** — `body.merging` 플래그 + `mergeDelay` 50ms 정상 동작 확인. 동시 충돌 시 한 번만 합체
2. **새 동물 자기 폭발 (R9 Critical)** — `_applyMergeForce` 가 newAnimal 생성 *전* 호출되는지 확인 (코드 순서)
3. **새 동물 즉시 게임오버 (R9 Critical)** — `Animal.spawnTime` 400ms grace 적용 확인
4. **TypeError emit (R9.5)** — `body.animalRef` 사용 확인 (`body.gameObject` X)
5. **EventBus 잔재 (R14)** — GameScene.create 진입 시 `EventBus.clear()` 호출 확인
6. **물리 파라미터 단조증가** — `data/physics-config.json` 의 density 가 tier1 → tier11 단조증가 확인
7. **iOS Safari 자동 재생** — `AudioManager._ensure()` 가 사용자 입력 후에만 호출
8. **백그라운드 일시정지 복귀** — visibilitychange 핸들러가 matter.world.enabled 토글

---

## 6. 물리 튜닝 가이드 (강화 루프 R1/R3/R5/R11/R13 참고)

### 좋은 물리의 기준
- 동물이 쌓였을 때 1~2초 내 자연스럽게 정착
- 합체 시 약간의 폭발감 (주변 살짝 밀려남)
- 큰 동물이 작은 동물을 밀어내는 무게감
- 게임오버 직전 아슬아슬한 긴장감
- 예측 가능하지만 완벽 컨트롤 X 인 적당한 혼란

### 파라미터 범위 (스펙 강제)
| 파라미터 | 범위 | 비고 |
|---|---|---|
| restitution | 0.1~0.4 | 낮으면 찰흙, 높으면 공 |
| friction | 0.3~0.8 | 낮으면 빙판, 높으면 사포 |
| density | 0.0008~0.003+ | 티어 단조증가 (1.0 ~ 3.6배) |
| frictionAir | 0.01~0.05 | 낙하 속도 제어 |
| gravity.y | 0.5~2.0 | 낮으면 달, 높으면 목성 |
| mergeForce | 0.005~0.1 | 합체 폭발감 |
| dropCooldown | 300~800ms | 액티브 vs 답답 |

### 한 라운드 변경 폭
- 한 번에 파라미터 **20% 이상 변경 금지**
- 변경 전후 값 반드시 ROUND_LOG.md 에 기록

---

## 7. 버그 리포트 양식

```
**환경**: iOS 17.4 / iPhone 14 Pro / Safari 17 (또는 빌드 0.x.x)
**재현 절차**:
  1. ...
  2. ...
**기대**: ...
**실제**: ...
**스크린샷/영상**:
**콘솔 로그**:
```
