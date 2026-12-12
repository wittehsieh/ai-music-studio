import { VocalOption } from '../types/music';

export const VOCAL_CATEGORIES = [
  { key: 'voice_type', label: '聲部與角色' },
  { key: 'timbre', label: '嗓音質地' },
  { key: 'delivery', label: '唱腔與特效' },
] as const;

export const VOCALS: VocalOption[] = [
  // 1. 聲部與角色
  { id: 'female_soprano', category: 'voice_type', nameZh: '清亮高音女聲', nameEn: 'Female Soprano', desc: '穿透力強、清澈高亢的流行與仙俠女高音', promptTag: 'clear soaring female soprano vocals' },
  { id: 'female_alto', category: 'voice_type', nameZh: '磁性中低女聲', nameEn: 'Warm Female Alto', desc: '溫潤低沉、充滿故事感的爵士與靈魂女中音', promptTag: 'warm husky female alto vocals' },
  { id: 'cute_female', category: 'voice_type', nameZh: '甜美日系少女音', nameEn: 'Youthful Cute Female', desc: '輕快可愛、充滿元氣的日系動漫少女聲線', promptTag: 'sweet youthful J-pop female vocals' },
  { id: 'male_tenor', category: 'voice_type', nameZh: '熱血穿透男高音', nameEn: 'Energetic Male Tenor', desc: '明亮有爆發力的青春搖滾與抒情男聲', promptTag: 'bright expressive male tenor vocals' },
  { id: 'male_baritone', category: 'voice_type', nameZh: '深沉絲絨男中低音', nameEn: 'Deep Male Baritone', desc: '溫柔穩重、像深夜電台般磁性的成熟男聲', promptTag: 'deep velvet male baritone vocals' },
  { id: 'duet_vocal', category: 'voice_type', nameZh: '男女深情對唱', nameEn: 'Male & Female Duet', desc: '男女聲交錯對話與副歌合音', promptTag: 'harmonized male and female vocal duet' },
  { id: 'epic_choir', category: 'voice_type', nameZh: '史詩交響合唱團', nameEn: 'Epic Orchestral Choir', desc: '莊嚴宏偉的百人合唱，魔王戰與大片配樂必備', promptTag: 'massive epic orchestral choir chants' },
  { id: 'gospel_choir', category: 'voice_type', nameZh: '靈魂福音合唱團', nameEn: 'Soulful Gospel Choir', desc: '充滿生命力與拍手律動的多人靈魂合聲', promptTag: 'uplifting soulful gospel choir backing' },

  // 2. 嗓音質地
  { id: 'breathy_airy', category: 'timbre', nameZh: '滿滿氣音呼吸感', nameEn: 'Breathy & Airy', desc: '像貼在耳邊輕吐氣息的溫柔空靈質地', promptTag: 'intimate breathy airy vocal timbre' },
  { id: 'silky_velvet', category: 'timbre', nameZh: '絲絨般滑順溫潤', nameEn: 'Silky & Velvety', desc: 'R&B 與抒情慢歌最迷人的柔順嗓音', promptTag: 'silky smooth velvety vocal tone' },
  { id: 'raspy_husky', category: 'timbre', nameZh: '微沙啞故事菸嗓', nameEn: 'Raspy & Smoky', desc: '帶一點滄桑顆粒感，藍調與搖滾極有味道', promptTag: 'raspy smoky weathered vocal texture' },
  { id: 'crystalline_pure', category: 'timbre', nameZh: '水晶般清純透亮', nameEn: 'Crystalline & Pure', desc: '零雜質的純淨透明感，新古典與民謠絕配', promptTag: 'pure crystalline angelic vocal tone' },

  // 3. 唱腔與特效
  { id: 'whispered', category: 'delivery', nameZh: '耳語呢喃輕唱', nameEn: 'Whispered Delivery', desc: '壓低音量貼耳呢喃，營造私密或懸疑感', promptTag: 'close-mic whispered vocal delivery' },
  { id: 'belted_power', category: 'delivery', nameZh: '副歌真音高亢爆發', nameEn: 'Powerful Belting', desc: '副歌全力衝上高音的催淚或熱血大爆發', promptTag: 'powerful belted high-note chorus delivery' },
  { id: 'falsetto', category: 'delivery', nameZh: '迷人真假音轉換', nameEn: 'Smooth Falsetto', desc: '輕巧游走高音假音，都會 R&B 與獨立流行愛用', promptTag: 'expressive falsetto head-voice transitions' },
  { id: 'melodic_rap', category: 'delivery', nameZh: '現代旋律饒舌', nameEn: 'Melodic Rap Flow', desc: '介於唱歌與饒舌之間的流暢節奏線條', promptTag: 'smooth melodic rap-singing flow' },
  { id: 'operatic', category: 'delivery', nameZh: '古典美聲歌劇唱腔', nameEn: 'Operatic Aria', desc: '華麗震音的古典歌劇美聲', promptTag: 'dramatic operatic classical vocal delivery' },
  { id: 'stacked_harmonies', category: 'delivery', nameZh: '多軌厚實合聲堆疊', nameEn: 'Stacked Harmonies', desc: '層層疊疊的寬廣背景合音包圍感', promptTag: 'lush multi-tracked stacked vocal harmonies' },
  { id: 'vocal_chops', category: 'delivery', nameZh: '電音切片人聲旋律', nameEn: 'Pitch-Shifted Vocal Chops', desc: '把人聲剪碎當作電子樂器彈奏洗腦副歌旋律', promptTag: 'catchy chopped and pitch-shifted vocal samples' },
  { id: 'autotune_robotic', category: 'delivery', nameZh: '現代電音 Autotune 修音', nameEn: 'Stylized Auto-Tune', desc: 'Trap 與 Hyperpop 招牌的階梯狀電子修音質感', promptTag: 'stylized pitch-corrected Auto-Tune vocals' },
];
