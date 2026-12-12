import { GrooveItem, MusicalKeyItem, SpaceAndSfxItem, SongSection, StructureTemplateType } from '../types/music';

export const GROOVES: GrooveItem[] = [
  {
    id: 'straight_4_4',
    nameZh: '標準穩定四四拍',
    nameEn: 'Straight 4/4 Pulse',
    desc: '「強 - 弱 - 次強 - 弱」最百搭自然的流行與抒情節拍',
    promptTag: 'steady 4/4 rhythm',
    defaultBpm: 100,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 1, accent: 'low' },
      { offset: 2, accent: 'mid' },
      { offset: 3, accent: 'low' },
    ],
  },
  {
    id: 'swung_lofi',
    nameZh: '微醺搖擺拍 Swing',
    nameEn: 'Laid-Back Swung Shuffle',
    desc: '一長一短不死板卡拍的搖擺感，爵士、藍調與 Lo-Fi 靈魂',
    promptTag: 'laid-back swung shuffle groove',
    defaultBpm: 84,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 0.66, accent: 'low' },
      { offset: 1, accent: 'mid' },
      { offset: 1.66, accent: 'low' },
      { offset: 2, accent: 'mid' },
      { offset: 2.66, accent: 'low' },
      { offset: 3, accent: 'mid' },
      { offset: 3.66, accent: 'low' },
    ],
  },
  {
    id: 'bossa_syncopated',
    nameZh: '切分彈跳拍 Syncopated',
    nameEn: 'Syncopated Bossa / Funk Clave',
    desc: '重音巧妙落在反拍空隙，Bossa Nova、City Pop 與放克跳舞精髓',
    promptTag: 'infectious syncopated off-beat groove',
    defaultBpm: 108,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 0.75, accent: 'mid' },
      { offset: 1.5, accent: 'mid' },
      { offset: 2.5, accent: 'mid' },
      { offset: 3.25, accent: 'low' },
    ],
  },
  {
    id: 'four_on_floor',
    nameZh: '舞曲推進四四拍',
    nameEn: 'Four-on-the-Floor Dance',
    desc: '每一拍都有紮實重拍加上反拍細分，House 與迪斯可停不下來',
    promptTag: 'driving four-on-the-floor dance pulse',
    defaultBpm: 124,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 0.5, accent: 'low' },
      { offset: 1, accent: 'high' },
      { offset: 1.5, accent: 'low' },
      { offset: 2, accent: 'high' },
      { offset: 2.5, accent: 'low' },
      { offset: 3, accent: 'high' },
      { offset: 3.5, accent: 'low' },
    ],
  },
  {
    id: 'waltz_3_4',
    nameZh: '三拍子圓舞曲 3/4',
    nameEn: '3/4 Waltz Time',
    desc: '「強 - 弱 - 弱」旋轉木馬與巴黎街頭華爾滋優雅舞步',
    promptTag: 'graceful 3/4 waltz time signature',
    defaultBpm: 108,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 1, accent: 'low' },
      { offset: 2, accent: 'low' },
      { offset: 3, accent: 'high' },
      { offset: 4, accent: 'low' },
      { offset: 5, accent: 'low' },
    ],
  },
  {
    id: 'halftime_heavy',
    nameZh: '半速沉重點頭拍 Halftime',
    nameEn: 'Heavy Halftime Feel',
    desc: '速度雖快但重拍故意拉寬減半，營造 Trap 與 Dubstep 巨大沉重感',
    promptTag: 'heavy halftime rhythmic feel',
    defaultBpm: 140,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 0.5, accent: 'low' },
      { offset: 1, accent: 'low' },
      { offset: 1.5, accent: 'low' },
      { offset: 2, accent: 'high' },
      { offset: 3, accent: 'low' },
      { offset: 3.5, accent: 'low' },
    ],
  },
  {
    id: 'trap_triplet',
    nameZh: '現代三連音碎拍 Triplet',
    nameEn: 'Stuttering Triplet Flow',
    desc: '拍尾帶有快速三連音滾動滴答感，現代饒舌與電子鼓最潮切分',
    promptTag: 'bouncy triplet hi-hat rhythm',
    defaultBpm: 136,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 1, accent: 'mid' },
      { offset: 1.33, accent: 'low' },
      { offset: 1.66, accent: 'low' },
      { offset: 2, accent: 'high' },
      { offset: 3, accent: 'mid' },
      { offset: 3.33, accent: 'low' },
      { offset: 3.66, accent: 'low' },
    ],
  },
  {
    id: 'odd_5_4',
    nameZh: '五四奇數變拍 5/4',
    nameEn: '5/4 Odd Time Signature',
    desc: '「1-2-3 ＋ 1-2」打破常規的特務電影與數字搖滾精巧節拍',
    promptTag: 'intricate 5/4 odd time signature',
    defaultBpm: 118,
    clicks: [
      { offset: 0, accent: 'high' },
      { offset: 1, accent: 'low' },
      { offset: 2, accent: 'low' },
      { offset: 3, accent: 'mid' },
      { offset: 4, accent: 'low' },
    ],
  },
];

export const MUSICAL_KEYS: MusicalKeyItem[] = [
  {
    id: 'major_bright',
    nameZh: '明亮開闊大調',
    nameEn: 'Bright Major Key (G / C Major)',
    desc: '陽光、希望、正面開朗的大三和弦與上行旋律',
    promptTag: 'in G Major, bright uplifting tonality',
    miniScore: {
      bpm: 104,
      leadTone: 'warm_lead',
      reverb: 0.3,
      chords: [
        { midis: [60, 64, 67], beat: 0, dur: 1.9, articulation: 'pad' },
        { midis: [53, 57, 60], beat: 2, dur: 1.4, articulation: 'pad' },
        { midis: [55, 59, 62], beat: 3.5, dur: 1.2, articulation: 'comp' },
        { midis: [60, 64, 67], beat: 4.8, dur: 1.8, articulation: 'pad' },
      ],
      lead: [
        { midi: 72, beat: 0, dur: 0.65 }, { midi: 74, beat: 0.65, dur: 0.65 }, { midi: 76, beat: 1.3, dur: 0.7 },
        { midi: 77, beat: 2.0, dur: 1.4 }, { midi: 79, beat: 3.5, dur: 1.2 },
        { midi: 84, beat: 4.8, dur: 1.8 },
      ],
    },
  },
  {
    id: 'minor_emotional',
    nameZh: '深情宿命小調',
    nameEn: 'Emotional Minor Key (D / A Minor)',
    desc: '憂鬱、故事感或戲劇張力的小三和弦與嘆息旋律',
    promptTag: 'in D Minor, melancholic dramatic tonality',
    miniScore: {
      bpm: 86,
      leadTone: 'warm_lead',
      reverb: 0.38,
      chords: [
        { midis: [50, 53, 57], beat: 0, dur: 1.9, articulation: 'pad' },
        { midis: [53, 58, 62], beat: 2, dur: 1.9, articulation: 'pad' },
        { midis: [52, 57, 61], beat: 4, dur: 1.2, articulation: 'pad' },
        { midis: [50, 53, 57], beat: 5.3, dur: 1.8, articulation: 'pad' },
      ],
      lead: [
        { midi: 74, beat: 0, dur: 0.9 }, { midi: 77, beat: 0.9, dur: 1.1 },
        { midi: 76, beat: 2.0, dur: 1.0 }, { midi: 74, beat: 3.0, dur: 1.0 },
        { midi: 73, beat: 4.0, dur: 1.2 }, { midi: 74, beat: 5.3, dur: 1.8, vibrato: true },
      ],
    },
  },
  {
    id: 'jazz_9th_dorian',
    nameZh: '都會微醺爵士七九和弦',
    nameEn: 'Lush Jazz 7th & 9th Voicings',
    desc: '不單純快樂也不單純悲傷的大人味高級色彩（City Pop / Lo-Fi 必加）',
    promptTag: 'lush extended jazz 7th and 9th chord progressions',
    miniScore: {
      bpm: 92,
      leadTone: 'bell_glass',
      reverb: 0.35,
      chords: [
        { midis: [53, 57, 60, 64], beat: 0, dur: 1.9, articulation: 'comp' },   // Dm9
        { midis: [53, 56, 59, 64], beat: 2, dur: 1.9, articulation: 'comp' },   // G13
        { midis: [52, 55, 59, 62], beat: 4, dur: 2.2, articulation: 'pad' },    // Cmaj9
      ],
      lead: [
        { midi: 76, beat: 0, dur: 0.9 }, { midi: 74, beat: 1.0, dur: 0.9 },
        { midi: 76, beat: 2.0, dur: 0.9 }, { midi: 72, beat: 3.0, dur: 0.9 },
        { midi: 74, beat: 4.0, dur: 2.2 },
      ],
    },
  },
  {
    id: 'pentatonic_east',
    nameZh: '東方古韻五聲音階',
    nameEn: 'Eastern Pentatonic Scale',
    desc: '宮商角徵羽無半音尖銳衝突，天然帶有國風山水與民謠純樸美感',
    promptTag: 'in expressive Eastern pentatonic scale',
    miniScore: {
      bpm: 88,
      leadTone: 'soft_flute_synth',
      reverb: 0.45,
      chords: [
        { midis: [48, 55, 62], beat: 0, dur: 2.8, articulation: 'pad' },
        { midis: [45, 52, 60], beat: 3, dur: 2.8, articulation: 'pad' },
      ],
      lead: [
        { midi: 72, beat: 0, dur: 0.7 }, { midi: 74, beat: 0.7, dur: 0.7 }, { midi: 76, beat: 1.4, dur: 0.7 },
        { midi: 79, beat: 2.1, dur: 0.9 }, { midi: 81, beat: 3.0, dur: 1.0, glideTo: 79 },
        { midi: 76, beat: 4.0, dur: 1.8, vibrato: true },
      ],
    },
  },
  {
    id: 'lydian_dream',
    nameZh: '奇幻太空漂浮 Lydian',
    nameEn: 'Dreamy Lydian Mode',
    desc: '升高第四音（#4）帶來像失重飛起來一樣的科幻奇幻光澤',
    promptTag: 'in dreamy celestial Lydian mode',
    miniScore: {
      bpm: 74,
      leadTone: 'bell_glass',
      reverb: 0.65,
      chords: [
        { midis: [60, 64, 67], beat: 0, dur: 2.4, articulation: 'swell' },
        { midis: [60, 62, 66, 69], beat: 2.4, dur: 2.8, articulation: 'swell' },
      ],
      lead: [
        { midi: 72, beat: 0.2, dur: 0.8 }, { midi: 76, beat: 1.0, dur: 0.8 },
        { midi: 78, beat: 1.8, dur: 1.4 }, // #4 F#5!
        { midi: 79, beat: 3.2, dur: 2.0 },
      ],
    },
  },
];

export const SPACE_AND_SFX: SpaceAndSfxItem[] = [
  // 混音音質與空間殘響濾鏡
  { id: 'hifi_wide', kind: 'production', nameZh: '現代高解析寬立體聲', nameEn: 'Hi-Fi Wide Stereo Master', desc: '乾淨通透、樂器定位分明的商業唱片音質', promptTag: 'polished hi-fi studio master, wide stereo field' },
  { id: 'analog_tape', kind: 'production', nameZh: '溫暖類比盤帶飽和', nameEn: 'Warm Analog Tape Saturation', desc: '柔化刺耳數位高頻，像黑膠與老錄音室般溫潤厚實', promptTag: 'warm vintage analog tape saturation' },
  { id: 'lofi_cassette', kind: 'production', nameZh: '老卡帶微晃低保真', nameEn: 'Lo-Fi Cassette Aesthetic', desc: '懷舊錄音帶微走音與朦朧感，深夜放空最對味', promptTag: 'lo-fi cassette tape flutter aesthetic' },
  { id: 'dry_close_mic', kind: 'production', nameZh: '貼耳零殘響私密收音', nameEn: 'Dry Close-Mic Intimate', desc: '幾乎不加回音，歌手與吉他像坐在你面前一公尺演出', promptTag: 'dry close-mic intimate recording' },
  { id: 'cathedral_reverb', kind: 'production', nameZh: '大教堂／星空巨型殘響', nameEn: 'Huge Cathedral Reverb', desc: '長達數秒的壯闊空間回音，仙氣空靈與史詩感倍增', promptTag: 'spacious cavernous cathedral reverb' },
  { id: 'live_garage', kind: 'production', nameZh: '現場小酒館／車庫實錄感', nameEn: 'Raw Live Room Recording', desc: '保留空間空氣與真實樂團同步演奏的生命力', promptTag: 'raw organic live room ambiance' },

  // 環境氛圍音效積木
  { id: 'sfx_vinyl', kind: 'ambience', nameZh: '黑膠唱片炒豆底噪', nameEn: 'Dusty Vinyl Crackle', desc: '溫暖細微的唱片針摩擦聲，瞬間提升復古質感', promptTag: 'subtle dusty vinyl crackle texture' },
  { id: 'sfx_rain', kind: 'ambience', nameZh: '窗外細雨與遠雷聲', nameEn: 'Gentle Rain & Distant Thunder', desc: '淅瀝雨聲融入背景，讀書與憂鬱抒情絕配', promptTag: 'gentle rain on window ambiance' },
  { id: 'sfx_ocean', kind: 'ambience', nameZh: '輕柔海浪拍岸聲', nameEn: 'Soft Ocean Waves', desc: '療癒海岸線浪潮呼吸感', promptTag: 'soothing ocean waves soundscape' },
  { id: 'sfx_cafe', kind: 'ambience', nameZh: '午後咖啡館微弱環境音', nameEn: 'Cozy Cafe Murmur', desc: '隱約的杯盤與遠處低語，營造真實生活陪伴感', promptTag: 'faint cozy cafe room ambiance' },
  { id: 'sfx_campfire', kind: 'ambience', nameZh: '森林營火劈啪聲', nameEn: 'Crackling Campfire & Night Crickets', desc: '木柴燃燒與夏夜微風蟲鳴', promptTag: 'warm crackling campfire and night nature ambiance' },
];

export const SECTION_PRESETS: Array<{ tag: string; labelZh: string }> = [
  { tag: 'Intro', labelZh: '前奏開場' },
  { tag: 'Verse', labelZh: '主歌敘事' },
  { tag: 'Pre-Chorus', labelZh: '導歌蓄力' },
  { tag: 'Chorus', labelZh: '副歌高潮' },
  { tag: 'Drop', labelZh: '節奏爆發 Drop' },
  { tag: 'Instrumental Solo', labelZh: '樂器獨奏間奏' },
  { tag: 'Bridge', labelZh: '橋段轉折' },
  { tag: 'Outro', labelZh: '尾奏收尾' },
];

export const AUTO_STRUCTURE_TEMPLATES: Record<StructureTemplateType, Omit<SongSection, 'uid'>[]> = {
  pop_vocal: [
    { tag: 'Intro', labelZh: '前奏開場', energy: 'quiet', instrumentIds: [] },
    { tag: 'Verse 1', labelZh: '主歌敘事', energy: 'medium', instrumentIds: [] },
    { tag: 'Pre-Chorus', labelZh: '導歌蓄力', energy: 'building', instrumentIds: [] },
    { tag: 'Chorus', labelZh: '副歌高潮', energy: 'explosive', instrumentIds: [] },
    { tag: 'Bridge', labelZh: '橋段反差', energy: 'quiet', instrumentIds: [] },
    { tag: 'Chorus', labelZh: '最終副歌爆發', energy: 'explosive', instrumentIds: [] },
    { tag: 'Outro', labelZh: '溫柔尾奏', energy: 'quiet', instrumentIds: [] },
  ],
  electronic_drop: [
    { tag: 'Intro', labelZh: '氛圍開場', energy: 'quiet', instrumentIds: [] },
    { tag: 'Build-up', labelZh: '節奏漸強蓄力', energy: 'building', instrumentIds: [] },
    { tag: 'Drop', labelZh: '主旋律重拍爆發', energy: 'explosive', instrumentIds: [] },
    { tag: 'Breakdown', labelZh: '中段抽鼓留白', energy: 'quiet', instrumentIds: [] },
    { tag: 'Drop 2', labelZh: '第二波全能爆發', energy: 'explosive', instrumentIds: [] },
    { tag: 'Outro', labelZh: '節拍淡出', energy: 'quiet', instrumentIds: [] },
  ],
  cinematic_build: [
    { tag: 'Intro', labelZh: '靜謐主題動機', energy: 'quiet', instrumentIds: [] },
    { tag: 'Theme Development', labelZh: '樂器層層加入', energy: 'medium', instrumentIds: [] },
    { tag: 'Crescendo Build', labelZh: '張力持續推升', energy: 'building', instrumentIds: [] },
    { tag: 'Climax', labelZh: '全編制壯闊高潮', energy: 'explosive', instrumentIds: [] },
    { tag: 'Outro', labelZh: '餘韻留白收尾', energy: 'quiet', instrumentIds: [] },
  ],
  chill_loop: [
    { tag: 'Intro', labelZh: '環境底噪與和弦淡入', energy: 'quiet', instrumentIds: [] },
    { tag: 'Main Groove A', labelZh: '慵懶主律動段落', energy: 'medium', instrumentIds: [] },
    { tag: 'Mellow Variation B', labelZh: '微醺旋律變奏', energy: 'medium', instrumentIds: [] },
    { tag: 'Outro', labelZh: '輕柔淡出循環', energy: 'quiet', instrumentIds: [] },
  ],
  jazz_acoustic: [
    { tag: 'Intro', labelZh: '輕巧伴奏開場', energy: 'quiet', instrumentIds: [] },
    { tag: 'Head Melody', labelZh: '主題旋律呈示', energy: 'medium', instrumentIds: [] },
    { tag: 'Instrumental Solo', labelZh: '主角樂器即興獨奏', energy: 'building', instrumentIds: [] },
    { tag: 'Head Return', labelZh: '回到溫暖主旋律', energy: 'medium', instrumentIds: [] },
    { tag: 'Outro', labelZh: '優雅收尾和弦', energy: 'quiet', instrumentIds: [] },
  ],
  rock_anthem: [
    { tag: 'Intro Riff', labelZh: '抓耳樂器前奏', energy: 'building', instrumentIds: [] },
    { tag: 'Verse', labelZh: '主歌推進', energy: 'medium', instrumentIds: [] },
    { tag: 'Chorus', labelZh: '熱血副歌齊奏', energy: 'explosive', instrumentIds: [] },
    { tag: 'Guitar / Lead Solo', labelZh: '高燃樂器獨奏', energy: 'explosive', instrumentIds: [] },
    { tag: 'Final Chorus', labelZh: '全場大爆發副歌', energy: 'explosive', instrumentIds: [] },
    { tag: 'Outro', labelZh: '俐落收尾', energy: 'medium', instrumentIds: [] },
  ],
};
