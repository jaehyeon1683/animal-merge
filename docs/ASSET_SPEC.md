# 동물합치기 — 에셋 명세 (ASSET_SPEC)

> GPT 가 한 번에 batch 생성할 수 있도록 작성한 단일 출처 명세.
> 모든 PNG = RGBA, 흰 배경 (누끼 처리는 `scripts/extract_assets.py` 가 알아서).
> 둥글둥글 chibi 도트 픽셀아트 + 파스텔 + 큰 눈 + 볼터치.

---

## 0. 글로벌 스타일 가이드 (모든 에셋 공통)

### 톤 & 무드
- **장르**: 물리 드롭 합치기 (수박게임) + 동물 수집 (네코아츠메)
- **분위기**: 귀엽고 따뜻함. 보기만 해도 미소 짓는 디자인
- **세계관 한 줄**: *"같은 동물 둘이 만나면 더 큰 친구가 되는 따뜻한 합체 세계."*

### 팔레트 (코드와 일치 — `src/config/constants.js`)
| 역할 | 16진수 | 용도 |
|---|---|---|
| BG | `#fff5e6` | 화면 기본 배경 (따뜻한 크림) |
| CONTAINER_BG | `#fff0d8` | 합체 박스 안쪽 |
| WALL | `#c9a574` | 박스 벽/바닥 (쿠키 톤) |
| WALL_DARK | `#8b6f47` | 벽 그림자 |
| GAMEOVER_LINE | `#ff6b6b` | 라인 빨강 |
| TEXT_PRIMARY | `#4a3520` | 본문 (다크 브라운) |
| TEXT_DIM | `#8b6f47` | 부수 텍스트 |
| ACCENT_GOLD | `#ffd86b` | 강조/버튼 골드 |

### 티어별 대표 색 (TIER_COLORS — placeholder 와 동일)
| 티어 | 색 | 동물 |
|---:|---|---|
| 1 | `#ffb3ba` 분홍 | 햄스터 |
| 2 | `#ffdfba` 살구 | 아기토끼 |
| 3 | `#ffffba` 노랑 | 아기고양이 |
| 4 | `#baffc9` 민트 | 아기강아지 |
| 5 | `#bae1ff` 하늘 | 토끼 |
| 6 | `#c7ceea` 연보라 | 고양이 |
| 7 | `#e2c5ff` 라벤더 | 강아지 |
| 8 | `#ffa07a` 살몬 | 여우 |
| 9 | `#a0522d` 갈색 | 곰 |
| 10 | `#ffd700` 골드 | 사자 |
| 11 | `#ff4500` 주황빨강 | 전설 |

### ⚠️ 가장 중요 — 공 모양(ball-shaped) 실루엣 강제
물리체가 Matter circle 콜라이더라 **시각도 원 안에 fit** 해야 충돌이 자연스러움.
- 동물이 **공 모양 둥글게 말려 있는** 모습 (수박게임의 수박/사과처럼)
- 영어 키워드: `ball-shaped`, `rolled-up`, `fits inside a circle`, `spherical chibi pet`
- 사지(다리/긴 꼬리/긴 귀)가 원 밖으로 튀어나오면 안 됨 — 원 안에 fit 또는 안 보임
- 머리와 몸이 분리되지 않은 하나의 둥근 덩어리
- 핵심 특징(귀 모양/색)만 살짝 보이게, 전체는 둥근 털뭉치

### 픽셀 스타일 룰
- **공 모양 chibi** — ball-shaped silhouette
- **큰 눈** (얼굴의 25~30%), 까만 점 + 작은 흰 하이라이트
- **볼터치** (분홍 작은 원 양쪽 볼)
- **외곽선 1 px**, 객체 색의 30~50% 어둡게
- **음영** 좌상단 광원, 1~2 px 그림자
- **하이라이트** 우상단 1 px
- **앤티앨리어싱 금지** — 또렷한 픽셀
- **흰 배경** (누끼 자동 처리)
- **캔버스의 75~85% 영역**에 동물 (가장자리 약간 마진)

### 출력 포맷
- PNG, RGBA, 흰 배경
- GPT 가 만들 권장 사이즈: **1024 × 1024** (코드의 nearest-neighbor 축소가 알아서 게임 사이즈로 줄임)
- 파일명: 게임의 `spriteKey` 와 정확히 일치

---

## 1. 폴더 구조 + 파일명

GPT 산출물을 `assets_raw/` 에 일괄 넣고, `python scripts/extract_assets.py` (필요 시 신규 작성) 실행하면 `public/assets/` 카테고리별로 누끼 + 축소.

```
public/assets/
├── animals/        # 기본 11종 (게임용)
├── animals_dex/    # 기본 11종 도감용 (큰 사이즈)
├── specials/       # 특별 12종 (게임용)
├── specials_dex/   # 특별 12종 도감용
├── bg/             # 배경 3종
├── ui/             # UI 5종
└── effects/        # 이펙트 1~3종
```

---

## 2. 기본 동물 11종 (animals/, animals_dex/)

### 사이즈
- **게임용**: GPT 1024×1024 → 코드에서 `data.radius * 2` 로 축소
  - tier1 햄스터: 32 px (radius 16)
  - tier2 아기토끼: 40 px (radius 20)
  - tier3 아기고양이: 56 px (radius 28)
  - tier4 아기강아지: 72 px (radius 36)
  - tier5 토끼: 88 px (radius 44)
  - tier6 고양이: 104 px (radius 52)
  - tier7 강아지: 120 px (radius 60)
  - tier8 여우: 144 px (radius 72)
  - tier9 곰: 168 px (radius 84)
  - tier10 사자: 192 px (radius 96)
  - tier11 전설: 224 px (radius 112)
- **도감용**: 64×64 (Tier 1~7), 80×80 (Tier 8), 96×96 (Tier 9), 112×112 (Tier 10), 128×128 (Tier 11)

### 동물 11종 디자인 명세

| 키 | 이름 | 베이스 색 | 외형 힌트 |
|---|---|---|---|
| `animal_hamster` | 햄스터 | `#ffb3ba` 분홍 + 흰 배 | 작은 둥근 몸, 작은 귀 2개, 까만 콩 같은 눈, 양쪽 볼터치, 해바라기씨 입 옆 (선택) |
| `animal_baby_rabbit` | 아기토끼 | 흰색 + `#ffdfba` 살구 강조 | 작고 짧은 귀, 큰 눈, 분홍 코, 작은 발 |
| `animal_baby_cat` | 아기고양이 | `#ffffba` 노랑 + 흰 가슴 | 삼각 귀, 동그란 큰 눈, 작은 분홍 코, 작은 꼬리 |
| `animal_baby_dog` | 아기강아지 | `#baffc9` 민트 + 흰 배 | 살짝 처진 귀, 까만 코, 분홍 혀 살짝, 흔드는 꼬리 |
| `animal_rabbit` | 토끼 | 흰색 + `#bae1ff` 하늘 그림자 | 긴 귀 (위로 솟음), 큰 눈, 작은 분홍 코, 풍성한 솜털 꼬리 |
| `animal_cat` | 고양이 | `#c7ceea` 연보라 회색 + 흰 발 | 도도한 표정 (살짝 감긴 눈), 긴 꼬리, 분홍 코 |
| `animal_dog` | 강아지 | `#e2c5ff` 라벤더 갈색 + 흰 가슴 | 친근한 표정 (혀 내밈), 큰 귀, 둥근 발 |
| `animal_fox` | 여우 | `#ffa07a` 살몬 주황 + 흰 배 | 큰 부풀어진 꼬리 (흰 끝), 뾰족한 귀, 까만 발 |
| `animal_bear` | 곰 | `#a0522d` 갈색 + 베이지 입 주변 | 둥근 귀 작게, 까만 코 큼, 통통한 몸, 친절한 표정 |
| `animal_lion` | 사자 | `#ffd700` 황금 + 갈색 갈기 | 풍성한 갈기 (얼굴 둘레), 작은 둥근 귀, 자신만만한 표정 |
| `animal_legend` | 전설 (드래곤) | `#ff4500` 주황빨강 + 황금 디테일 | 작은 날개, 작은 뿔, 큰 눈, 신비로운 표정. 너무 무섭지 않게 chibi |

### 기본 동물 모두 공통:
- 정면 / 살짝 비스듬 포즈
- 미소짓는 입
- 양 볼에 분홍 동그라미 (볼터치)
- 둥근 실루엣 (물리 원형 fit)
- 흰 배경 PNG

---

## 3. 특별 동물 12종 (specials/, specials_dex/)

기본 동물의 변형. 같은 베이스 디자인 + 특별 모티프.

| 키 | 이름 | 베이스 | 특별 모티프 |
|---|---|---|---|
| `placeholder_golden_hamster` | 황금 햄스터 | 햄스터 (Tier 1) | 베이스 색을 황금 `#ffd700` + 머리에 작은 왕관 + 광택 |
| `placeholder_rainbow_rabbit` | 무지개 토끼 | 토끼 (Tier 5) | 몸에 무지개 7색 줄무늬 + 빛나는 효과 |
| `placeholder_starlit_cat` | 별빛 고양이 | 고양이 (Tier 6) | 검은 망토에 작은 별 흩뿌림 + 눈에 별 반짝 |
| `placeholder_legendary_dragon` | 전설의 드래곤 | 전설 (Tier 11) | 황금 비늘 + 큰 날개 + 화염 후광 |
| `placeholder_fire_bear` | 불꽃 곰 | 곰 (Tier 9) | 등에 화염 갈기 + 빨간 눈 + 갈색 + 주황 그라데이션 |
| `placeholder_angel_rabbit` | 천사 토끼 | 아기토끼 (Tier 2) | 등에 작은 흰 날개 + 머리 위 노란 후광 + 연분홍 |
| `placeholder_ghost_hamster` | 유령 햄스터 | 햄스터 (Tier 1) | 반투명 청록색 + 살짝 떠 있는 듯 + 작은 ㅣ유령 모양 손 |
| `placeholder_demon_cat` | 악마 고양이 | 고양이 (Tier 6) | 검은 + 보라 + 작은 뿔 2개 + 빨간 눈 + 박쥐 날개 작게 |
| `placeholder_crowned_lion` | 왕관 사자 | 사자 (Tier 10) | 머리에 큰 황금 왕관 + 갈기 더 풍성 |
| `placeholder_snowflake_fox` | 눈꽃 여우 | 여우 (Tier 8) | 흰색 + 푸른 눈 + 등에 눈꽃 무늬 + 차가운 안개 |
| `placeholder_cherry_dog` | 벚꽃 강아지 | 강아지 (Tier 7) | 분홍 + 머리에 벚꽃잎 + 주변 떨어지는 꽃잎 |
| `placeholder_triple_lion` | 사자 3총사 | 사자 (Tier 10) | 사자 3마리가 나란히 (작게 3분할) 또는 왕관 + 흰 갈기 |

### 특별 동물 모두 공통:
- 기본 동물의 디자인은 유지 (한눈에 어떤 동물인지 보임)
- 모티프는 추가 레이어 (왕관/날개/후광/광택 등)
- 희귀도 시각 차별 (rare = 작은 강조, epic = 명확한 모티프, legendary = 후광/파티클)

---

## 4. 배경 3종 (bg/)

### 사이즈: GPT 1024×2048 → 코드에서 390×844 로 축소

| 키 | 이름 | 컨셉 |
|---|---|---|
| `bg_title` | 타이틀 배경 | 푸른 하늘 + 작은 구름 + 풀밭. 동물들이 멀리서 노는 실루엣 |
| `bg_game` | 게임 영역 배경 | 단색 크림 `#fff5e6` 베이스에 작은 점/패턴 (구름이나 별). 박스 안에 동물 보이게 너무 화려하지 않게 |
| `bg_collection` | 도감 배경 | 잔디밭 + 꽃밭, 따뜻한 햇살 |

---

## 5. UI 5종 (ui/)

### 사이즈 명세

| 키 | 사이즈 | 컨셉 |
|---|---|---|
| `ui_button_primary` | 240×60 | 둥근 모서리, 황금 `#ffd86b` 배경, 갈색 외곽선. "게임 시작" 같은 메인 버튼 |
| `ui_button_secondary` | 200×48 | 흰색 배경 + 갈색 외곽선. "도감" 같은 보조 버튼 |
| `ui_score_panel` | 360×120 | 상단 점수 영역 — 베이지 그라데이션 + 둥근 모서리 |
| `ui_sound_toggle` | 48×48 | 둥근 토글 버튼 (사운드 On/Off). 흰 배경 + 갈색 외곽선 |
| `ui_pause_button` | 48×48 | 일시정지 아이콘 (현재는 미구현이지만 향후 추가용) |

---

## 6. 이펙트 1~3종 (effects/)

대부분 코드 트윈으로 처리하지만, 정적 PNG 권장:

| 키 | 사이즈 | 컨셉 |
|---|---|---|
| `fx_star` | 32×32 | 노란 4각 별 (NEW! 팝업의 별 파티클 — 코드에서 ⭐ 이모지로 대체 가능) |
| `fx_heart` | 32×32 | 분홍 하트 (가까운 동물끼리 합체 직전 표시 — 향후) |
| `fx_sparkle` | 16×16 | 작은 반짝임 (특별 동물 발광 — 향후) |

코드 폴백 가능, 우선순위 낮음.

---

## 7. 우선순위 (GPT 1차 batch 추천)

| 순위 | 카테고리 | 개수 |
|---:|---|---:|
| 1 | **기본 동물 11종 (게임용)** | 11 |
| 2 | **기본 동물 11종 (도감용)** | 11 |
| 3 | 특별 동물 12종 (게임 + 도감 통합) | 24 (12+12) |
| 4 | 배경 3종 | 3 |
| 5 | UI 5종 | 5 |
| 6 | 이펙트 (선택) | 1~3 |

총 1차 batch: **~55 PNG**

---

## 8. GPT 일괄 프롬프트 (한 번에 던질 수 있게)

`docs/GPT_PROMPTS.md` 참고 — 각 에셋별 한 줄 프롬프트 모음.

기본 시스템 프롬프트:
```
다크 판타지 X. 따뜻한 chibi 픽셀아트로 동물 게임 에셋을 만들어.
공통 사양:
- 1024x1024 PNG, 흰 배경
- 도트 픽셀아트, 1px 외곽선, 좌상단 광원 음영
- 둥글둥글 chibi 비율 (머리 70%, 몸 30%)
- 큰 눈 + 흰 하이라이트, 양 볼에 분홍 볼터치
- 미소 짓는 입, 친절한 표정
- 원형 실루엣 (물리 게임이라 동그란 fit)
- 앤티앨리어싱 금지, 또렷한 픽셀
- 파스텔 + 따뜻한 톤
```

이후 각 동물별 한 줄로 정확한 컨셉만 추가.

---

## 9. 코드 통합 — BootScene 에 PNG 로드 추가

PNG 가 들어오면 `src/scenes/BootScene.js` 의 `preload()` 에 다음과 같이 추가:

```js
preload() {
  this.createPlaceholderTextures();

  // 기본 동물 11종 (게임용)
  this.load.image('animal_hamster', 'assets/animals/hamster.png');
  this.load.image('animal_baby_rabbit', 'assets/animals/baby_rabbit.png');
  // ... 11종

  // 도감용
  this.load.image('animal_hamster_dex', 'assets/animals_dex/hamster.png');
  // ...

  // 특별 동물
  this.load.image('placeholder_golden_hamster', 'assets/specials/golden_hamster.png');
  // ... 12종

  // 배경
  this.load.image('bg_title', 'assets/bg/bg_title.png');
  this.load.image('bg_game', 'assets/bg/bg_game.png');
  this.load.image('bg_collection', 'assets/bg/bg_collection.png');

  // UI
  this.load.image('ui_button_primary', 'assets/ui/ui_button_primary.png');
  // ...
}
```

이미 `Animal.js` 가 `data.spriteKey` 를 사용하고 `textures.exists()` 가드 있어서 PNG 가 없으면 placeholder 폴백.

---

## 10. 누끼/축소 도구 (선택)

카드 크롤러즈 와 동일하게:
```bash
python scripts/extract_assets.py
```
- 입력: `assets_raw/` (GPT 산출물)
- 출력: `public/assets/{카테고리}/` (누끼 + 축소된 PNG)

이 게임에 맞춰 스크립트 수정 필요 (카테고리 prefix 가 다름):
- `animal_*` → `animals/`
- `placeholder_*` → `specials/`
- `bg_*` → `bg/`
- `ui_*` → `ui/`
- `fx_*` → `effects/`
