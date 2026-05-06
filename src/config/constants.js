// 동물합치기 — 전역 상수
export const SCREEN = {
  WIDTH: 390,
  HEIGHT: 844,
};

// 게임 컨테이너 (동물이 떨어지는 박스)
export const CONTAINER = {
  WIDTH: 350,         // 박스 가로
  HEIGHT: 600,        // 박스 세로
  X_OFFSET: 20,       // 좌우 마진
  TOP: 180,           // 박스 상단 Y (점수바 아래)
  WALL_THICKNESS: 12, // 벽/바닥 두께
};

// 게임오버
export const GAMEOVER = {
  LINE_Y_OFFSET: 100,    // 박스 상단에서 N px 아래에 라인
  GRACE_MS: 2000,        // 라인 초과 후 유예 시간
};

// 드롭
export const DROP = {
  COOLDOWN_MS: 500,
  MAX_DROPPABLE_TIER: 5, // Tier 1~5 만 드롭 가능
};

// 색상 팔레트 (귀여운 파스텔)
export const COLORS = {
  BG: 0xfff5e6,
  CONTAINER_BG: 0xfff0d8,
  WALL: 0xc9a574,
  WALL_DARK: 0x8b6f47,
  GAMEOVER_LINE: 0xff6b6b,
  TEXT_PRIMARY: 0x4a3520,
  TEXT_DIM: 0x8b6f47,
  ACCENT_GOLD: 0xffd86b,
  HUD_BG: 0xfff0d8,
  // 티어별 동물 placeholder 색
  TIER_COLORS: [
    0xffb3ba, // 1 햄스터 — 분홍
    0xffdfba, // 2 아기토끼 — 살구
    0xffffba, // 3 아기고양이 — 노랑
    0xbaffc9, // 4 아기강아지 — 민트
    0xbae1ff, // 5 토끼 — 하늘
    0xc7ceea, // 6 고양이 — 연보라
    0xe2c5ff, // 7 강아지 — 라벤더
    0xffa07a, // 8 여우 — 살몬
    0xa0522d, // 9 곰 — 갈색
    0xffd700, // 10 사자 — 골드
    0xff4500, // 11 전설 — 주황빨강
  ],
};

export const DEPTH = {
  BG: 0,
  CONTAINER: 5,
  ANIMAL: 10,
  PREVIEW: 20,
  EFFECT: 30,
  HUD: 100,
  OVERLAY: 200,
};

// 씬 키
export const SCENE_KEYS = {
  BOOT: 'BootScene',
  TITLE: 'TitleScene',
  GAME: 'GameScene',
  GAMEOVER: 'GameOverScene',
  RESULT: 'ResultScene',
  COLLECTION: 'CollectionScene',
};

// localStorage
export const STORAGE_KEY = 'animal-merge:save:v1';
