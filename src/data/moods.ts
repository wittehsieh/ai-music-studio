import { MoodItem } from '../types/music';

export const MOOD_GROUPS = [
  '☀️ 陽光・治癒・溫暖',
  '🎉 高能・熱血・沸騰',
  '☕ 微醺・慵懶・懷舊',
  '🌧️ 憂鬱・感傷・催淚',
  '🌌 空靈・奇幻・迷幻',
  '🌑 暗黑・懸疑・壓迫',
] as const;

export const MOODS: MoodItem[] = [
  // 1. 陽光・治癒・溫暖
  {
    id: 'warm_sunlit',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'bright_euphoric',
    nameZh: '午後暖陽灑落',
    nameEn: 'Warm & Sunlit',
    desc: '像冬日曬太陽般安心、明亮柔和的大調溫度',
    promptTag: 'warm, sunlit, comforting atmosphere',
    keywords: ['溫暖', '陽光', '早晨', '日常', '舒服'],
    melodyPhrase: [
      { midi: 60, dur: 0.22 }, { midi: 64, dur: 0.22 }, { midi: 67, dur: 0.24 }, { midi: 71, dur: 0.42 },
    ],
  },
  {
    id: 'healing_peaceful',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'calm_peaceful',
    nameZh: '靜謐治癒放鬆',
    nameEn: 'Healing & Peaceful',
    desc: '放下焦慮、平緩溫柔如森林微風',
    promptTag: 'peaceful, healing, serene and gentle',
    keywords: ['治癒', '療癒', '平靜', '森林', '安眠'],
    melodyPhrase: [
      { midi: 64, dur: 0.28 }, { midi: 67, dur: 0.28 }, { midi: 69, dur: 0.28 }, { midi: 67, dur: 0.46 },
    ],
  },
  {
    id: 'uplifting_hopeful',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'bright_euphoric',
    nameZh: '充滿希望破曉感',
    nameEn: 'Uplifting & Hopeful',
    desc: '旋律步步上揚，帶來重獲新生的正向力量',
    promptTag: 'uplifting, hopeful, inspiring sunrise vibe',
    keywords: ['希望', '勵志', '正向', '日出', '感動'],
    melodyPhrase: [
      { midi: 60, dur: 0.18 }, { midi: 62, dur: 0.18 }, { midi: 64, dur: 0.18 },
      { midi: 67, dur: 0.22 }, { midi: 72, dur: 0.44 },
    ],
  },
  {
    id: 'playful_whimsical',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'bright_euphoric',
    nameZh: '俏皮童趣輕快',
    nameEn: 'Playful & Bouncy',
    desc: '像小動物跳躍般活潑可愛、嘴角上揚',
    promptTag: 'playful, bouncy, lighthearted cheerful vibe',
    keywords: ['可愛', '俏皮', '寵物', '搞笑', '輕快', 'Vlog'],
    melodyPhrase: [
      { midi: 67, dur: 0.12 }, { midi: 72, dur: 0.12 }, { midi: 69, dur: 0.12 },
      { midi: 74, dur: 0.14 }, { midi: 72, dur: 0.28 },
    ],
  },

  // 2. 高能・熱血・沸騰
  {
    id: 'euphoric_anthemic',
    group: '🎉 高能・熱血・沸騰',
    conflictGroup: 'bright_euphoric',
    nameZh: '狂喜沸騰大合唱',
    nameEn: 'Euphoric & Anthemic',
    desc: '全場高舉雙手大合唱的巔峰狂喜能量',
    promptTag: 'euphoric, anthemic, soaring stadium energy',
    keywords: ['狂喜', '音樂祭', '大合唱', '嗨', '高潮'],
    melodyPhrase: [
      { midi: 64, dur: 0.15 }, { midi: 69, dur: 0.15 }, { midi: 71, dur: 0.15 }, { midi: 76, dur: 0.42 },
    ],
  },
  {
    id: 'triumphant_heroic',
    group: '🎉 高能・熱血・沸騰',
    conflictGroup: 'bright_euphoric',
    nameZh: '英雄凱旋史詩感',
    nameEn: 'Triumphant & Heroic',
    desc: '克服萬難迎來最終勝利的王者氣勢',
    promptTag: 'triumphant, heroic, majestic victorious mood',
    keywords: ['英雄', '勝利', '史詩', '王者', '氣勢'],
    melodyPhrase: [
      { midi: 60, dur: 0.2 }, { midi: 67, dur: 0.22 }, { midi: 72, dur: 0.45 },
    ],
  },
  {
    id: 'driving_high_octane',
    group: '🎉 高能・熱血・沸騰',
    conflictGroup: 'aggressive_intense',
    nameZh: '高速疾馳腎上腺素',
    nameEn: 'Driving & High-Octane',
    desc: '像午夜高速公路狂飆般停不下來的推進感',
    promptTag: 'driving, high-octane, relentless energetic momentum',
    keywords: ['熱血', '疾馳', '飆車', '運動', '健身', '燃'],
    melodyPhrase: [
      { midi: 62, dur: 0.11 }, { midi: 62, dur: 0.11 }, { midi: 65, dur: 0.12 },
      { midi: 67, dur: 0.12 }, { midi: 69, dur: 0.3 },
    ],
  },

  // 3. 微醺・慵懶・懷舊
  {
    id: 'chill_laidback',
    group: '☕ 微醺・慵懶・懷舊',
    conflictGroup: 'calm_peaceful',
    nameZh: '慵懶沙發微醺',
    nameEn: 'Chill & Laid-Back',
    desc: '不疾不徐、窩在沙發喝一杯的鬆弛感',
    promptTag: 'chill, laid-back, mellow cozy relaxation',
    keywords: ['慵懶', '鬆弛', '下班', '微醺', 'chill'],
    melodyPhrase: [
      { midi: 64, dur: 0.26 }, { midi: 62, dur: 0.24 }, { midi: 60, dur: 0.26 }, { midi: 59, dur: 0.44 },
    ],
  },
  {
    id: 'nostalgic_bittersweet',
    group: '☕ 微醺・慵懶・懷舊',
    nameZh: '青春懷舊酸甜感',
    nameEn: 'Nostalgic & Bittersweet',
    desc: '翻開泛黃舊照片時，既溫暖又帶一點鼻酸的回憶殺',
    promptTag: 'nostalgic, bittersweet, warm sentimental memory',
    keywords: ['懷舊', '回憶', '畢業', '青春', '夕陽', '酸甜'],
    melodyPhrase: [
      { midi: 67, dur: 0.22 }, { midi: 65, dur: 0.22 }, { midi: 64, dur: 0.24 },
      { midi: 60, dur: 0.22 }, { midi: 62, dur: 0.42 },
    ],
  },
  {
    id: 'sultry_intimate',
    group: '☕ 微醺・慵懶・懷舊',
    nameZh: '深夜私密性感',
    nameEn: 'Sultry & Intimate',
    desc: '昏暗燈光下貼近耳畔的低調大人味魅力',
    promptTag: 'sultry, intimate, late-night velvet romance',
    keywords: ['性感', '浪漫', '深夜', '酒吧', '大人味'],
    melodyPhrase: [
      { midi: 62, dur: 0.24 }, { midi: 65, dur: 0.2 }, { midi: 68, dur: 0.24 }, { midi: 67, dur: 0.42 },
    ],
  },
  {
    id: 'groovy_funky',
    group: '☕ 微醺・慵懶・懷舊',
    nameZh: '搖擺律動點頭感',
    nameEn: 'Groovy & Funky',
    desc: '身體會不自覺跟著節拍左右搖晃的迷人彈性',
    promptTag: 'groovy, funky, infectious pocket feel',
    keywords: ['律動', '搖擺', '跳舞', '時尚'],
    melodyPhrase: [
      { midi: 60, dur: 0.15 }, { midi: 63, dur: 0.14 }, { midi: 65, dur: 0.18 },
      { midi: 67, dur: 0.14 }, { midi: 60, dur: 0.3 },
    ],
  },

  // 4. 憂鬱・感傷・催淚
  {
    id: 'melancholic_rainy',
    group: '🌧️ 憂鬱・感傷・催淚',
    nameZh: '雨夜獨處憂鬱',
    nameEn: 'Melancholic & Wistful',
    desc: '看著窗外雨滴滑落的淡淡惆悵與孤寂感',
    promptTag: 'melancholic, wistful, rainy late-night solitude',
    keywords: ['憂鬱', '下雨', '孤單', '惆悵', '失眠'],
    melodyPhrase: [
      { midi: 69, dur: 0.26 }, { midi: 67, dur: 0.24 }, { midi: 65, dur: 0.26 }, { midi: 64, dur: 0.48 },
    ],
  },
  {
    id: 'heartfelt_poignant',
    group: '🌧️ 憂鬱・感傷・催淚',
    nameZh: '深情虐心催淚',
    nameEn: 'Heartfelt & Poignant',
    desc: '情緒飽滿直擊內心，電影離別場面的催淚張力',
    promptTag: 'deeply emotional, poignant, heartbreaking tearjerker',
    keywords: ['催淚', '哭', '離別', '虐心', '深情', '感動'],
    melodyPhrase: [
      { midi: 62, dur: 0.24 }, { midi: 69, dur: 0.32 }, { midi: 67, dur: 0.24 },
      { midi: 65, dur: 0.24 }, { midi: 64, dur: 0.46 },
    ],
  },
  {
    id: 'lonely_sparse',
    group: '🌧️ 憂鬱・感傷・催淚',
    conflictGroup: 'calm_peaceful',
    nameZh: '荒野孤寂留白',
    nameEn: 'Lonely & Sparse',
    desc: '一個人走在空曠雪地或荒原的極簡孤獨美感',
    promptTag: 'lonely, sparse, desolate minimalist stillness',
    keywords: ['孤獨', '留白', '荒野', '雪地', '安靜'],
    melodyPhrase: [
      { midi: 64, dur: 0.38 }, { midi: 60, dur: 0.38 }, { midi: 57, dur: 0.52 },
    ],
  },

  // 5. 空靈・奇幻・迷幻
  {
    id: 'ethereal_floating',
    group: '🌌 空靈・奇幻・迷幻',
    nameZh: '仙氣空靈太空漂浮',
    nameEn: 'Ethereal & Weightless',
    desc: '像失去重力漂浮在雲端與星河中的透明仙氣（Lydian 色彩）',
    promptTag: 'ethereal, weightless, celestial floating atmosphere',
    keywords: ['空靈', '仙氣', '太空', '宇宙', '雲端', '神聖'],
    melodyPhrase: [
      { midi: 60, dur: 0.26 }, { midi: 66, dur: 0.26 }, { midi: 67, dur: 0.28 }, { midi: 72, dur: 0.48 },
    ],
  },
  {
    id: 'dreamy_mystical',
    group: '🌌 空靈・奇幻・迷幻',
    nameZh: '夢境奇幻魔法森林',
    nameEn: 'Dreamy & Mystical',
    desc: '螢火蟲飛舞的迷霧魔法森林，神祕又唯美',
    promptTag: 'dreamy, mystical, enchanted fairy-tale aura',
    keywords: ['夢境', '奇幻', '魔法', '童話', '神祕', '精靈'],
    melodyPhrase: [
      { midi: 64, dur: 0.22 }, { midi: 68, dur: 0.22 }, { midi: 71, dur: 0.24 },
      { midi: 75, dur: 0.24 }, { midi: 76, dur: 0.42 },
    ],
  },
  {
    id: 'hypnotic_psychedelic',
    group: '🌌 空靈・奇幻・迷幻',
    nameZh: '萬花筒迷幻催眠',
    nameEn: 'Hypnotic & Psychedelic',
    desc: '色彩旋轉流動、打破現實邊界的迷幻感官體驗',
    promptTag: 'hypnotic, psychedelic, swirling kaleidoscopic trance',
    keywords: ['迷幻', '催眠', '暈眩', '色彩'],
    melodyPhrase: [
      { midi: 62, dur: 0.2 }, { midi: 66, dur: 0.2 }, { midi: 68, dur: 0.2 },
      { midi: 69, dur: 0.2 }, { midi: 66, dur: 0.36 },
    ],
  },

  // 6. 暗黑・懸疑・壓迫
  {
    id: 'dark_ominous',
    group: '🌑 暗黑・懸疑・壓迫',
    conflictGroup: 'dark_ominous',
    nameZh: '暴風雨前陰森不祥',
    nameEn: 'Dark & Ominous',
    desc: '深淵低鳴與半音逼近，令人背脊發涼的壓迫感',
    promptTag: 'dark, ominous, foreboding cinematic dread',
    keywords: ['暗黑', '恐怖', '陰森', '魔王', '壓迫'],
    melodyPhrase: [
      { midi: 52, dur: 0.28 }, { midi: 53, dur: 0.28 }, { midi: 52, dur: 0.26 }, { midi: 49, dur: 0.5 },
    ],
  },
  {
    id: 'suspenseful_tense',
    group: '🌑 暗黑・懸疑・壓迫',
    conflictGroup: 'dark_ominous',
    nameZh: '推理懸疑窒息張力',
    nameEn: 'Suspenseful & Tense',
    desc: '像偵探解謎或潛行追蹤時心跳加速的緊繃氛圍',
    promptTag: 'suspenseful, anxious, ticking-clock thriller tension',
    keywords: ['懸疑', '推理', '緊張', '驚悚', '潛行'],
    melodyPhrase: [
      { midi: 60, dur: 0.16 }, { midi: 61, dur: 0.16 }, { midi: 60, dur: 0.16 },
      { midi: 63, dur: 0.18 }, { midi: 62, dur: 0.36 },
    ],
  },
  {
    id: 'gritty_aggressive',
    group: '🌑 暗黑・懸疑・壓迫',
    conflictGroup: 'aggressive_intense',
    nameZh: '粗獷狂暴街頭攻擊性',
    nameEn: 'Gritty & Aggressive',
    desc: '毫不修飾的原始怒火與硬派戰鬥衝擊力',
    promptTag: 'gritty, aggressive, raw menacing intensity',
    keywords: ['狂暴', '戰鬥', '憤怒', '硬派', '重擊'],
    melodyPhrase: [
      { midi: 48, dur: 0.14 }, { midi: 48, dur: 0.14 }, { midi: 51, dur: 0.16 },
      { midi: 50, dur: 0.14 }, { midi: 47, dur: 0.34 },
    ],
  },
];
