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
  // ================= 1. ☀️ 陽光・治癒・溫暖 =================
  {
    id: 'warm_sunlit',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'bright_euphoric',
    nameZh: '午後暖陽灑落',
    nameEn: 'Warm & Sunlit',
    desc: '溫暖大七九和弦（Cmaj9→Fmaj9）鋪底，像冬日曬太陽般安心明亮',
    promptTag: 'warm, sunlit, comforting atmosphere',
    keywords: ['溫暖', '陽光', '早晨', '日常', '舒服'],
    miniScore: {
      bpm: 78,
      leadTone: 'warm_lead',
      reverb: 0.35,
      chords: [
        { midis: [60, 64, 67, 71], beat: 0, dur: 2.8, articulation: 'pad' }, // Cmaj7
        { midis: [53, 57, 60, 64, 67], beat: 3, dur: 3.0, articulation: 'pad' }, // Fmaj9
      ],
      bass: [
        { midi: 48, beat: 0, dur: 2.8 },
        { midi: 41, beat: 3, dur: 3.0 },
      ],
      lead: [
        { midi: 76, beat: 0.25, dur: 0.9 }, { midi: 79, beat: 1.25, dur: 0.9 },
        { midi: 74, beat: 2.2, dur: 0.8 },
        { midi: 72, beat: 3.0, dur: 1.0 }, { midi: 76, beat: 4.0, dur: 1.9, vibrato: true },
      ],
    },
  },
  {
    id: 'healing_peaceful',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'calm_peaceful',
    nameZh: '靜謐治癒放鬆',
    nameEn: 'Healing & Peaceful',
    desc: '緩慢深呼吸般的搖籃曲和聲與柔和木笛感電子音，瞬間卸下焦慮',
    promptTag: 'peaceful, healing, serene and gentle',
    keywords: ['治癒', '療癒', '平靜', '森林', '安眠'],
    miniScore: {
      bpm: 64,
      leadTone: 'soft_flute_synth',
      reverb: 0.55,
      chords: [
        { midis: [53, 57, 60, 64], beat: 0, dur: 2.8, articulation: 'swell' },
        { midis: [55, 60, 64, 67], beat: 3, dur: 3.0, articulation: 'swell' },
      ],
      bass: [
        { midi: 41, beat: 0, dur: 2.8 },
        { midi: 48, beat: 3, dur: 3.0 },
      ],
      lead: [
        { midi: 77, beat: 0.4, dur: 1.1 }, { midi: 76, beat: 1.6, dur: 1.2 },
        { midi: 74, beat: 3.0, dur: 1.0 }, { midi: 72, beat: 4.1, dur: 1.8 },
      ],
    },
  },
  {
    id: 'uplifting_hopeful',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'bright_euphoric',
    nameZh: '充滿希望破曉感',
    nameEn: 'Uplifting & Hopeful',
    desc: '和弦與旋律一階一階往上攀升（Am→F→C→G），迎來日出破曉的正向感動',
    promptTag: 'uplifting, hopeful, inspiring sunrise vibe',
    keywords: ['希望', '勵志', '正向', '日出', '感動'],
    miniScore: {
      bpm: 100,
      leadTone: 'warm_lead',
      reverb: 0.42,
      chords: [
        { midis: [57, 60, 64], beat: 0, dur: 1.8, articulation: 'pad' },
        { midis: [53, 57, 60], beat: 2, dur: 1.8, articulation: 'pad' },
        { midis: [55, 60, 64], beat: 4, dur: 1.8, articulation: 'pad' },
        { midis: [55, 59, 62, 67], beat: 6, dur: 2.0, articulation: 'pad' },
      ],
      bass: [
        { midi: 45, beat: 0, dur: 1.8 }, { midi: 41, beat: 2, dur: 1.8 },
        { midi: 48, beat: 4, dur: 1.8 }, { midi: 43, beat: 6, dur: 2.0 },
      ],
      lead: [
        { midi: 72, beat: 0, dur: 1.0 }, { midi: 74, beat: 1.0, dur: 1.0 },
        { midi: 76, beat: 2.0, dur: 1.0 }, { midi: 77, beat: 3.0, dur: 1.0 },
        { midi: 79, beat: 4.0, dur: 1.5 }, { midi: 81, beat: 5.5, dur: 0.5 },
        { midi: 83, beat: 6.0, dur: 2.0, vibrato: true },
      ],
    },
  },
  {
    id: 'playful_whimsical',
    group: '☀️ 陽光・治癒・溫暖',
    conflictGroup: 'bright_euphoric',
    nameZh: '俏皮童趣輕快',
    nameEn: 'Playful & Bouncy',
    desc: '短促彈跳的斷奏和弦伴奏配活潑跳躍高音，像小動物蹦蹦跳跳',
    promptTag: 'playful, bouncy, lighthearted cheerful vibe',
    keywords: ['可愛', '俏皮', '寵物', '搞笑', '輕快', 'Vlog'],
    miniScore: {
      bpm: 128,
      leadTone: 'bell_glass',
      reverb: 0.18,
      chords: [
        { midis: [60, 64, 67], beat: 0.5, dur: 0.3, articulation: 'staccato' },
        { midis: [60, 64, 67], beat: 1.5, dur: 0.3, articulation: 'staccato' },
        { midis: [59, 62, 67], beat: 2.5, dur: 0.3, articulation: 'staccato' },
        { midis: [60, 64, 67], beat: 3.5, dur: 0.3, articulation: 'staccato' },
      ],
      bass: [
        { midi: 48, beat: 0, dur: 0.4, style: 'punch' },
        { midi: 43, beat: 1, dur: 0.4, style: 'punch' },
        { midi: 43, beat: 2, dur: 0.4, style: 'punch' },
        { midi: 48, beat: 3, dur: 0.4, style: 'punch' },
        { midi: 48, beat: 4, dur: 1.0, style: 'punch' },
      ],
      lead: [
        { midi: 79, beat: 0, dur: 0.35 }, { midi: 84, beat: 0.5, dur: 0.35 },
        { midi: 81, beat: 1.0, dur: 0.35 }, { midi: 79, beat: 1.5, dur: 0.35 },
        { midi: 77, beat: 2.0, dur: 0.35 }, { midi: 83, beat: 2.5, dur: 0.45 },
        { midi: 84, beat: 3.25, dur: 1.2 },
      ],
    },
  },

  // ================= 2. 🎉 高能・熱血・沸騰 =================
  {
    id: 'euphoric_anthemic',
    group: '🎉 高能・熱血・沸騰',
    conflictGroup: 'bright_euphoric',
    nameZh: '狂喜沸騰大合唱',
    nameEn: 'Euphoric & Anthemic',
    desc: '寬廣明亮的慶典大調和弦推進與衝上高八度的巔峰狂喜旋律',
    promptTag: 'euphoric, anthemic, soaring stadium energy',
    keywords: ['狂喜', '音樂祭', '大合唱', '嗨', '高潮'],
    miniScore: {
      bpm: 128,
      leadTone: 'bright_synth',
      reverb: 0.45,
      chords: [
        { midis: [53, 57, 60], beat: 0, dur: 1.9, articulation: 'comp' },
        { midis: [55, 59, 62], beat: 2, dur: 1.9, articulation: 'comp' },
        { midis: [60, 64, 67], beat: 4, dur: 3.4, articulation: 'comp' },
      ],
      bass: [
        { midi: 41, beat: 0, dur: 1.8, style: 'punch' },
        { midi: 43, beat: 2, dur: 1.8, style: 'punch' },
        { midi: 48, beat: 4, dur: 3.4, style: 'punch' },
      ],
      lead: [
        { midi: 76, beat: 0, dur: 0.75 }, { midi: 79, beat: 0.75, dur: 0.75 }, { midi: 81, beat: 1.5, dur: 0.5 },
        { midi: 83, beat: 2.0, dur: 1.0 }, { midi: 86, beat: 3.0, dur: 1.0 },
        { midi: 84, beat: 4.0, dur: 3.2, vibrato: true },
      ],
    },
  },
  {
    id: 'triumphant_heroic',
    group: '🎉 高能・熱血・沸騰',
    conflictGroup: 'bright_euphoric',
    nameZh: '英雄凱旋史詩感',
    nameEn: 'Triumphant & Heroic',
    desc: '王者凱旋大調號角和弦（C→Bb→F→G→C）與四度五度昂揚跳躍主題',
    promptTag: 'triumphant, heroic, majestic victorious mood',
    keywords: ['英雄', '勝利', '史詩', '王者', '氣勢'],
    miniScore: {
      bpm: 100,
      leadTone: 'warm_lead',
      reverb: 0.5,
      chords: [
        { midis: [55, 60, 64], beat: 0, dur: 1.9, articulation: 'pad' },     // C
        { midis: [53, 58, 62], beat: 2, dur: 1.9, articulation: 'pad' },     // Bb
        { midis: [53, 57, 60], beat: 4, dur: 1.4, articulation: 'pad' },     // F
        { midis: [55, 59, 62], beat: 5.5, dur: 0.9, articulation: 'comp' },  // G
        { midis: [55, 60, 64, 67], beat: 6.5, dur: 2.2, articulation: 'pad' }, // C
      ],
      bass: [
        { midi: 36, beat: 0, dur: 1.9, style: 'sub' },
        { midi: 46, beat: 2, dur: 1.9, style: 'sub' },
        { midi: 41, beat: 4, dur: 1.4, style: 'sub' },
        { midi: 43, beat: 5.5, dur: 0.9, style: 'sub' },
        { midi: 48, beat: 6.5, dur: 2.2, style: 'sub' },
      ],
      lead: [
        { midi: 67, beat: 0, dur: 0.5 }, { midi: 72, beat: 0.5, dur: 1.5 },
        { midi: 74, beat: 2.0, dur: 1.25 }, { midi: 70, beat: 3.25, dur: 0.75 },
        { midi: 72, beat: 4.0, dur: 1.4 }, { midi: 74, beat: 5.5, dur: 0.9 },
        { midi: 79, beat: 6.5, dur: 2.2, vibrato: true },
      ],
    },
  },
  {
    id: 'driving_high_octane',
    group: '🎉 高能・熱血・沸騰',
    conflictGroup: 'aggressive_intense',
    nameZh: '高速疾馳腎上腺素',
    nameEn: 'Driving & High-Octane',
    desc: '154 BPM 不間斷連續推進低音脈動與急促上衝旋律，滿滿飆速快感',
    promptTag: 'driving, high-octane, relentless energetic momentum',
    keywords: ['熱血', '疾馳', '飆車', '運動', '健身', '燃'],
    miniScore: {
      bpm: 154,
      leadTone: 'bright_synth',
      reverb: 0.24,
      chords: [
        { midis: [52, 59, 64], beat: 0, dur: 3.8, articulation: 'comp' },
        { midis: [55, 60, 64], beat: 4, dur: 3.8, articulation: 'comp' },
      ],
      bass: [
        { midi: 40, beat: 0, dur: 0.42, style: 'gritty' }, { midi: 40, beat: 0.5, dur: 0.42, style: 'gritty' },
        { midi: 40, beat: 1, dur: 0.42, style: 'gritty' }, { midi: 40, beat: 1.5, dur: 0.42, style: 'gritty' },
        { midi: 40, beat: 2, dur: 0.42, style: 'gritty' }, { midi: 40, beat: 2.5, dur: 0.42, style: 'gritty' },
        { midi: 43, beat: 3, dur: 0.42, style: 'gritty' }, { midi: 45, beat: 3.5, dur: 0.42, style: 'gritty' },
        { midi: 48, beat: 4, dur: 0.42, style: 'gritty' }, { midi: 48, beat: 4.5, dur: 0.42, style: 'gritty' },
        { midi: 50, beat: 5, dur: 0.42, style: 'gritty' }, { midi: 52, beat: 6, dur: 1.6, style: 'gritty' },
      ],
      lead: [
        { midi: 76, beat: 0, dur: 0.75 }, { midi: 79, beat: 0.75, dur: 0.75 },
        { midi: 81, beat: 1.5, dur: 1.0 }, { midi: 79, beat: 2.5, dur: 0.75 },
        { midi: 83, beat: 3.25, dur: 0.75 }, { midi: 84, beat: 4.0, dur: 1.5 },
        { midi: 86, beat: 5.5, dur: 2.1, vibrato: true },
      ],
    },
  },

  // ================= 3. ☕ 微醺・慵懶・懷舊 =================
  {
    id: 'chill_laidback',
    group: '☕ 微醺・慵懶・懷舊',
    conflictGroup: 'calm_peaceful',
    nameZh: '慵懶沙發微醺',
    nameEn: 'Chill & Laid-Back',
    desc: '微微落後拍點的鬆弛大九和弦（Fmaj9→Em7→Dm9），像窩在沙發放空',
    promptTag: 'chill, laid-back, mellow cozy relaxation',
    keywords: ['慵懶', '鬆弛', '下班', '微醺', 'chill'],
    miniScore: {
      bpm: 76,
      leadTone: 'soft_flute_synth',
      reverb: 0.38,
      wobble: true,
      chords: [
        { midis: [53, 57, 60, 64, 67], beat: 0, dur: 2.2, articulation: 'comp' },
        { midis: [52, 55, 59, 62], beat: 2.5, dur: 1.4, articulation: 'comp' },
        { midis: [50, 53, 57, 60, 64], beat: 4.0, dur: 3.0, articulation: 'pad' },
      ],
      bass: [
        { midi: 41, beat: 0, dur: 2.2 },
        { midi: 40, beat: 2.5, dur: 1.4 },
        { midi: 38, beat: 4.0, dur: 3.0 },
      ],
      lead: [
        { midi: 76, beat: 0.35, dur: 1.1 }, { midi: 72, beat: 1.6, dur: 0.8 },
        { midi: 74, beat: 2.75, dur: 1.1 },
        { midi: 69, beat: 4.2, dur: 2.5 },
      ],
    },
  },
  {
    id: 'nostalgic_bittersweet',
    group: '☕ 微醺・慵懶・懷舊',
    nameZh: '青春懷舊酸甜感',
    nameEn: 'Nostalgic & Bittersweet',
    desc: '經典「大四級轉小四級（Fmaj7 → Fm6 → Cmaj7）」回憶殺和弦，溫暖又帶一絲鼻酸',
    promptTag: 'nostalgic, bittersweet, warm sentimental memory',
    keywords: ['懷舊', '回憶', '畢業', '青春', '夕陽', '酸甜'],
    miniScore: {
      bpm: 74,
      leadTone: 'warm_lead',
      reverb: 0.44,
      wobble: true,
      chords: [
        { midis: [53, 57, 60, 64], beat: 0, dur: 2.2, articulation: 'pad' },   // Fmaj7 (sweet)
        { midis: [53, 56, 60, 62], beat: 2.3, dur: 2.2, articulation: 'pad' }, // Fm6 (bittersweet!)
        { midis: [52, 55, 59, 64], beat: 4.6, dur: 2.8, articulation: 'pad' }, // Cmaj7 (resolved memory)
      ],
      bass: [
        { midi: 41, beat: 0, dur: 4.5 },
        { midi: 36, beat: 4.6, dur: 2.8 },
      ],
      lead: [
        { midi: 81, beat: 0.2, dur: 1.0 }, { midi: 79, beat: 1.2, dur: 1.0 },
        { midi: 80, beat: 2.3, dur: 1.2 }, { midi: 77, beat: 3.5, dur: 1.0 }, // Ab5 -> F5 minor iv ache!
        { midi: 76, beat: 4.6, dur: 2.6, vibrato: true },
      ],
    },
  },
  {
    id: 'sultry_intimate',
    group: '☕ 微醺・慵懶・懷舊',
    nameZh: '深夜私密性感',
    nameEn: 'Sultry & Intimate',
    desc: '昏暗燈光下的絲絨小九和弦（Cm9→F13）與性感滑音線條',
    promptTag: 'sultry, intimate, late-night velvet romance',
    keywords: ['性感', '浪漫', '深夜', '酒吧', '大人味'],
    miniScore: {
      bpm: 72,
      leadTone: 'warm_lead',
      reverb: 0.4,
      chords: [
        { midis: [55, 58, 62, 65], beat: 0, dur: 2.8, articulation: 'pad' },  // Cm9
        { midis: [53, 57, 63, 66], beat: 3, dur: 3.0, articulation: 'pad' },  // F13b9
      ],
      bass: [
        { midi: 36, beat: 0, dur: 2.8, style: 'sub' },
        { midi: 41, beat: 3, dur: 3.0, style: 'sub' },
      ],
      lead: [
        { midi: 74, beat: 0.3, dur: 1.0, glideTo: 75 },
        { midi: 72, beat: 1.5, dur: 1.3 },
        { midi: 74, beat: 3.2, dur: 0.9, glideTo: 77 },
        { midi: 75, beat: 4.2, dur: 1.8, vibrato: true },
      ],
    },
  },
  {
    id: 'groovy_funky',
    group: '☕ 微醺・慵懶・懷舊',
    nameZh: '搖擺律動點頭感',
    nameEn: 'Groovy & Funky',
    desc: '放克屬九和弦切分重音＋超有彈性的反拍貝斯溝槽，一聽就想點頭',
    promptTag: 'groovy, funky, infectious pocket feel',
    keywords: ['律動', '搖擺', '跳舞', '時尚'],
    miniScore: {
      bpm: 110,
      leadTone: 'bright_synth',
      reverb: 0.2,
      chords: [
        { midis: [56, 62, 66], beat: 0.75, dur: 0.35, articulation: 'staccato' }, // E9
        { midis: [56, 62, 66], beat: 2.5, dur: 0.4, articulation: 'staccato' },
        { midis: [56, 62, 66], beat: 4.75, dur: 0.4, articulation: 'staccato' },
      ],
      bass: [
        { midi: 40, beat: 0, dur: 0.45, style: 'punch' },
        { midi: 40, beat: 0.75, dur: 0.4, style: 'punch' },
        { midi: 43, beat: 1.5, dur: 0.4, style: 'punch' },
        { midi: 45, beat: 2.0, dur: 0.45, style: 'punch' },
        { midi: 52, beat: 2.75, dur: 0.4, style: 'punch' },
        { midi: 40, beat: 4.0, dur: 1.5, style: 'punch' },
      ],
      lead: [
        { midi: 76, beat: 0, dur: 0.5 }, { midi: 79, beat: 0.75, dur: 0.5 },
        { midi: 78, beat: 1.5, dur: 0.5 }, { midi: 76, beat: 2.25, dur: 0.75 },
        { midi: 74, beat: 3.25, dur: 0.5 }, { midi: 76, beat: 4.0, dur: 1.5 },
      ],
    },
  },

  // ================= 4. 🌧️ 憂鬱・感傷・催淚 =================
  {
    id: 'melancholic_rainy',
    group: '🌧️ 憂鬱・感傷・催淚',
    nameZh: '雨夜獨處憂鬱',
    nameEn: 'Melancholic & Wistful',
    desc: '緩慢小調下行嘆息和弦（Am9→Fmaj7→Dm7→E7），像雨滴從窗玻璃滑落',
    promptTag: 'melancholic, wistful, rainy late-night solitude',
    keywords: ['憂鬱', '下雨', '孤單', '惆悵', '失眠'],
    miniScore: {
      bpm: 68,
      leadTone: 'soft_flute_synth',
      reverb: 0.52,
      chords: [
        { midis: [57, 60, 64, 71], beat: 0, dur: 1.9, articulation: 'pad' }, // Am9
        { midis: [53, 57, 60, 64], beat: 2, dur: 1.9, articulation: 'pad' }, // Fmaj7
        { midis: [50, 53, 57, 60], beat: 4, dur: 1.4, articulation: 'pad' }, // Dm7
        { midis: [52, 56, 59, 62], beat: 5.5, dur: 1.8, articulation: 'pad' }, // E7
      ],
      bass: [
        { midi: 45, beat: 0, dur: 1.9 }, { midi: 41, beat: 2, dur: 1.9 },
        { midi: 38, beat: 4, dur: 1.4 }, { midi: 40, beat: 5.5, dur: 1.8 },
      ],
      lead: [
        { midi: 76, beat: 0.2, dur: 0.9 }, { midi: 72, beat: 1.1, dur: 0.9 },
        { midi: 71, beat: 2.0, dur: 1.2 }, { midi: 69, beat: 3.2, dur: 0.8 },
        { midi: 74, beat: 4.0, dur: 0.8 }, { midi: 72, beat: 4.8, dur: 0.7 },
        { midi: 71, beat: 5.5, dur: 1.9, vibrato: true },
      ],
    },
  },
  {
    id: 'heartfelt_poignant',
    group: '🌧️ 憂鬱・感傷・催淚',
    nameZh: '深情虐心催淚',
    nameEn: 'Heartfelt & Poignant',
    desc: '電影離別高潮的小六度大跳嘆息旋律（A4→F5→E5→D5），直擊淚腺',
    promptTag: 'deeply emotional, poignant, heartbreaking tearjerker',
    keywords: ['催淚', '哭', '離別', '虐心', '深情', '感動'],
    miniScore: {
      bpm: 72,
      leadTone: 'warm_lead',
      reverb: 0.5,
      chords: [
        { midis: [50, 57, 62], beat: 0, dur: 1.9, articulation: 'swell' },   // Dm
        { midis: [53, 58, 62], beat: 2, dur: 1.9, articulation: 'pad' },     // Bb
        { midis: [55, 58, 62], beat: 4, dur: 1.4, articulation: 'pad' },     // Gm
        { midis: [52, 57, 61], beat: 5.5, dur: 1.8, articulation: 'pad' },   // A7
      ],
      bass: [
        { midi: 38, beat: 0, dur: 1.9 }, { midi: 46, beat: 2, dur: 1.9 },
        { midi: 43, beat: 4, dur: 1.4 }, { midi: 45, beat: 5.5, dur: 1.8 },
      ],
      lead: [
        { midi: 69, beat: 0, dur: 0.6 },
        { midi: 77, beat: 0.6, dur: 1.4, vibrato: true }, // Heartbreaking minor-6th leap!
        { midi: 76, beat: 2.0, dur: 1.0 }, { midi: 74, beat: 3.0, dur: 1.0 },
        { midi: 79, beat: 4.0, dur: 0.8 }, { midi: 77, beat: 4.8, dur: 0.7 },
        { midi: 76, beat: 5.5, dur: 0.8 }, { midi: 73, beat: 6.3, dur: 1.2, vibrato: true },
      ],
    },
  },
  {
    id: 'lonely_sparse',
    group: '🌧️ 憂鬱・感傷・催淚',
    conflictGroup: 'calm_peaceful',
    nameZh: '荒野孤寂留白',
    nameEn: 'Lonely & Sparse',
    desc: '空曠深淵長殘響中只有空洞五度低鳴與稀疏孤單的高音回聲',
    promptTag: 'lonely, sparse, desolate minimalist stillness',
    keywords: ['孤獨', '留白', '荒野', '雪地', '安靜'],
    miniScore: {
      bpm: 58,
      leadTone: 'bell_glass',
      reverb: 0.76,
      chords: [
        { midis: [45, 52], beat: 0, dur: 5.2, articulation: 'swell' }, // Hollow open 5th A2+E3
      ],
      lead: [
        { midi: 76, beat: 0.6, dur: 1.4 },
        { midi: 71, beat: 2.6, dur: 1.2 },
        { midi: 69, beat: 4.0, dur: 2.0 },
      ],
    },
  },

  // ================= 5. 🌌 空靈・奇幻・迷幻 =================
  {
    id: 'ethereal_floating',
    group: '🌌 空靈・奇幻・迷幻',
    nameZh: '仙氣空靈太空漂浮',
    nameEn: 'Ethereal & Weightless',
    desc: '升高第四音的 Lydian 宇宙漂浮和聲（Cmaj7#11）與透明高音泛音',
    promptTag: 'ethereal, weightless, celestial floating atmosphere',
    keywords: ['空靈', '仙氣', '太空', '宇宙', '雲端', '神聖'],
    miniScore: {
      bpm: 66,
      leadTone: 'bell_glass',
      reverb: 0.72,
      chords: [
        { midis: [60, 64, 67, 71], beat: 0, dur: 2.8, articulation: 'swell' },
        { midis: [60, 62, 66, 69], beat: 2.8, dur: 3.2, articulation: 'swell' }, // D/C Lydian magic!
      ],
      bass: [
        { midi: 48, beat: 0, dur: 5.8, style: 'sub' },
      ],
      lead: [
        { midi: 79, beat: 0.5, dur: 1.2 }, { midi: 83, beat: 1.7, dur: 1.1 },
        { midi: 78, beat: 2.9, dur: 1.4 }, // F#5 Lydian note!
        { midi: 84, beat: 4.3, dur: 2.0 },
      ],
    },
  },
  {
    id: 'dreamy_mystical',
    group: '🌌 空靈・奇幻・迷幻',
    nameZh: '夢境奇幻魔法森林',
    nameEn: 'Dreamy & Mystical',
    desc: '奇幻電影專用的三度色彩轉調（Cmaj7 → Abmaj7 → Fmaj7），一秒踏入魔法奇境',
    promptTag: 'dreamy, mystical, enchanted fairy-tale aura',
    keywords: ['夢境', '奇幻', '魔法', '童話', '神祕', '精靈'],
    miniScore: {
      bpm: 88,
      leadTone: 'bell_glass',
      reverb: 0.58,
      chords: [
        { midis: [60, 64, 67, 71], beat: 0, dur: 1.9, articulation: 'pad' },   // Cmaj7
        { midis: [56, 60, 63, 67], beat: 2, dur: 1.9, articulation: 'pad' },   // Abmaj7 (magical chromatic mediant!)
        { midis: [53, 57, 60, 64], beat: 4, dur: 2.5, articulation: 'pad' },   // Fmaj7
      ],
      lead: [
        { midi: 79, beat: 0, dur: 0.65 }, { midi: 83, beat: 0.65, dur: 0.65 }, { midi: 84, beat: 1.3, dur: 0.7 },
        { midi: 84, beat: 2.0, dur: 0.65 }, { midi: 80, beat: 2.65, dur: 0.65 }, { midi: 79, beat: 3.3, dur: 0.7 },
        { midi: 81, beat: 4.0, dur: 2.4 },
      ],
    },
  },
  {
    id: 'hypnotic_psychedelic',
    group: '🌌 空靈・奇幻・迷幻',
    nameZh: '萬花筒迷幻催眠',
    nameEn: 'Hypnotic & Psychedelic',
    desc: '音高如水波旋轉扭曲的迷幻全音階／Mixolydian 循環動機',
    promptTag: 'hypnotic, psychedelic, swirling kaleidoscopic trance',
    keywords: ['迷幻', '催眠', '暈眩', '色彩'],
    miniScore: {
      bpm: 92,
      leadTone: 'soft_flute_synth',
      reverb: 0.55,
      wobble: true,
      chords: [
        { midis: [50, 54, 58, 60], beat: 0, dur: 5.4, articulation: 'swell' }, // Augmented / Dom7#5 swirl
      ],
      bass: [
        { midi: 38, beat: 0, dur: 5.4 },
      ],
      lead: [
        { midi: 74, beat: 0, dur: 0.75 }, { midi: 76, beat: 0.75, dur: 0.75 },
        { midi: 78, beat: 1.5, dur: 0.75 }, { midi: 80, beat: 2.25, dur: 0.75 }, // Whole-tone scale!
        { midi: 82, beat: 3.0, dur: 1.0, glideTo: 80 },
        { midi: 78, beat: 4.0, dur: 1.6 },
      ],
    },
  },

  // ================= 6. 🌑 暗黑・懸疑・壓迫 =================
  {
    id: 'dark_ominous',
    group: '🌑 暗黑・懸疑・壓迫',
    conflictGroup: 'dark_ominous',
    nameZh: '暴風雨前陰森不祥',
    nameEn: 'Dark & Ominous',
    desc: '魔鬼三全音（Tritone C+F#）深淵低鳴漸強與令人背脊發涼的半音逼近',
    promptTag: 'dark, ominous, foreboding cinematic dread',
    keywords: ['暗黑', '恐怖', '陰森', '魔王', '壓迫'],
    miniScore: {
      bpm: 64,
      leadTone: 'dark_tension',
      reverb: 0.58,
      chords: [
        { midis: [48, 51, 54], beat: 0, dur: 5.0, articulation: 'swell' }, // C diminished triad
      ],
      bass: [
        { midi: 36, beat: 0, dur: 5.0, style: 'sub' },
      ],
      lead: [
        { midi: 60, beat: 0.5, dur: 1.2 },
        { midi: 61, beat: 1.7, dur: 1.2 }, // Ominous minor 2nd
        { midi: 60, beat: 2.9, dur: 0.8 },
        { midi: 54, beat: 3.7, dur: 1.6 }, // Drop to F#3 Tritone!
      ],
    },
  },
  {
    id: 'suspenseful_tense',
    group: '🌑 暗黑・懸疑・壓迫',
    conflictGroup: 'dark_ominous',
    nameZh: '推理懸疑窒息張力',
    nameEn: 'Suspenseful & Tense',
    desc: '偵探特務電影招牌半音爬升內聲部（Cm → Cm#5 → Cm6）與倒數計時緊繃高音',
    promptTag: 'suspenseful, anxious, ticking-clock thriller tension',
    keywords: ['懸疑', '推理', '緊張', '驚悚', '潛行'],
    miniScore: {
      bpm: 112,
      leadTone: 'bell_glass',
      reverb: 0.34,
      chords: [
        { midis: [48, 51, 55], beat: 0, dur: 1.4, articulation: 'staccato' }, // Cm (G)
        { midis: [48, 51, 56], beat: 1.5, dur: 1.4, articulation: 'staccato' }, // Cm#5 (Ab)
        { midis: [48, 51, 57], beat: 3.0, dur: 1.4, articulation: 'staccato' }, // Cm6 (A)
        { midis: [48, 51, 56], beat: 4.5, dur: 1.6, articulation: 'comp' },     // Cm#5 (Ab)
      ],
      bass: [
        { midi: 36, beat: 0, dur: 0.4, style: 'punch' }, { midi: 36, beat: 1.5, dur: 0.4, style: 'punch' },
        { midi: 36, beat: 3.0, dur: 0.4, style: 'punch' }, { midi: 36, beat: 4.5, dur: 1.4, style: 'punch' },
      ],
      lead: [
        { midi: 79, beat: 0, dur: 0.3 }, { midi: 79, beat: 1.0, dur: 0.3 },
        { midi: 80, beat: 1.5, dur: 0.3 }, { midi: 80, beat: 2.5, dur: 0.3 },
        { midi: 81, beat: 3.0, dur: 0.3 }, { midi: 81, beat: 4.0, dur: 0.3 },
        { midi: 80, beat: 4.5, dur: 1.4 },
      ],
    },
  },
  {
    id: 'gritty_aggressive',
    group: '🌑 暗黑・懸疑・壓迫',
    conflictGroup: 'aggressive_intense',
    nameZh: '粗獷狂暴街頭攻擊性',
    nameEn: 'Gritty & Aggressive',
    desc: '粗暴低頻重擊配極具侵略性的小二度戰鬥 Riff，腎上腺素拉滿',
    promptTag: 'gritty, aggressive, raw menacing intensity',
    keywords: ['狂暴', '戰鬥', '憤怒', '硬派', '重擊'],
    miniScore: {
      bpm: 136,
      leadTone: 'dark_tension',
      reverb: 0.18,
      bass: [
        { midi: 40, beat: 0, dur: 0.4, style: 'gritty' },
        { midi: 40, beat: 0.5, dur: 0.4, style: 'gritty' },
        { midi: 41, beat: 1.0, dur: 0.65, style: 'gritty' },
        { midi: 40, beat: 2.0, dur: 0.4, style: 'gritty' },
        { midi: 46, beat: 2.75, dur: 0.6, style: 'gritty' },
        { midi: 45, beat: 3.5, dur: 0.45, style: 'gritty' },
        { midi: 40, beat: 4.0, dur: 1.5, style: 'gritty' },
      ],
      lead: [
        { midi: 52, beat: 0, dur: 0.4 }, { midi: 52, beat: 0.5, dur: 0.4 },
        { midi: 53, beat: 1.0, dur: 0.7 },
        { midi: 52, beat: 2.0, dur: 0.4 }, { midi: 58, beat: 2.75, dur: 0.6 },
        { midi: 57, beat: 3.5, dur: 0.45 }, { midi: 52, beat: 4.0, dur: 1.5 },
      ],
    },
  },
];
