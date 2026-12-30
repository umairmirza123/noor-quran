import { useState, useEffect, useRef, useMemo } from "react";
import MushafPage from "./MushafPage";

/* ═══════════════════════════════════════════════════════════════
   نُــــور — THE QURAN REIMAGINED
   In loving memory of Sarwat Baig · رحمه الله
   ═══════════════════════════════════════════════════════════════ */

const API = "https://api.alquran.cloud/v1";

// EveryAyah CDN — most reliable ayah-by-ayah audio source
// URL format: https://everyayah.com/data/{reciterFolder}/{surah3digits}{ayah3digits}.mp3
const AUDIO_RECITERS={
  "ar.alafasy":"Alafasy_128kbps",
  "ar.abdulbasitmurattal":"Abdul_Basit_Murattal_192kbps",
  "ar.abdurrahmaanas-sudais":"Abdurrahmaan_As-Sudais_192kbps",
  "ar.husary":"Husary_128kbps",
  "ar.minshawi":"Minshawy_Murattal_128kbps",
  "ar.ahmedajamy":"Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net",
  "ar.muhammadayyoub":"Muhammad_Ayyoub_128kbps",
  "ar.muhammadjibreel":"Muhammad_Jibreel_128kbps",
};
const audioSrc = (recId, surahNum, ayahNum) => {
  const folder = AUDIO_RECITERS[recId] || "Alafasy_128kbps";
  const s = String(surahNum).padStart(3,"0");
  const a = String(ayahNum).padStart(3,"0");
  return `https://everyayah.com/data/${folder}/${s}${a}.mp3`;
};

// ── All 114 Surahs ──
const SU=[{n:1,a:"الفاتحة",e:"Al-Fatihah",m:"The Opening",v:7,t:"M",j:1},{n:2,a:"البقرة",e:"Al-Baqarah",m:"The Cow",v:286,t:"D",j:1},{n:3,a:"آل عمران",e:"Ali 'Imran",m:"Family of Imran",v:200,t:"D",j:3},{n:4,a:"النساء",e:"An-Nisa",m:"The Women",v:176,t:"D",j:4},{n:5,a:"المائدة",e:"Al-Ma'idah",m:"The Table",v:120,t:"D",j:6},{n:6,a:"الأنعام",e:"Al-An'am",m:"The Cattle",v:165,t:"M",j:7},{n:7,a:"الأعراف",e:"Al-A'raf",m:"The Heights",v:206,t:"M",j:8},{n:8,a:"الأنفال",e:"Al-Anfal",m:"Spoils of War",v:75,t:"D",j:9},{n:9,a:"التوبة",e:"At-Tawbah",m:"Repentance",v:129,t:"D",j:10},{n:10,a:"يونس",e:"Yunus",m:"Jonah",v:109,t:"M",j:11},{n:11,a:"هود",e:"Hud",m:"Hud",v:123,t:"M",j:11},{n:12,a:"يوسف",e:"Yusuf",m:"Joseph",v:111,t:"M",j:12},{n:13,a:"الرعد",e:"Ar-Ra'd",m:"Thunder",v:43,t:"D",j:13},{n:14,a:"إبراهيم",e:"Ibrahim",m:"Abraham",v:52,t:"M",j:13},{n:15,a:"الحجر",e:"Al-Hijr",m:"Rocky Tract",v:99,t:"M",j:14},{n:16,a:"النحل",e:"An-Nahl",m:"The Bee",v:128,t:"M",j:14},{n:17,a:"الإسراء",e:"Al-Isra",m:"Night Journey",v:111,t:"M",j:15},{n:18,a:"الكهف",e:"Al-Kahf",m:"The Cave",v:110,t:"M",j:15},{n:19,a:"مريم",e:"Maryam",m:"Mary",v:98,t:"M",j:16},{n:20,a:"طه",e:"Taha",m:"Ta-Ha",v:135,t:"M",j:16},{n:21,a:"الأنبياء",e:"Al-Anbiya",m:"Prophets",v:112,t:"M",j:17},{n:22,a:"الحج",e:"Al-Hajj",m:"Pilgrimage",v:78,t:"D",j:17},{n:23,a:"المؤمنون",e:"Al-Mu'minun",m:"Believers",v:118,t:"M",j:18},{n:24,a:"النور",e:"An-Nur",m:"The Light",v:64,t:"D",j:18},{n:25,a:"الفرقان",e:"Al-Furqan",m:"Criterion",v:77,t:"M",j:18},{n:26,a:"الشعراء",e:"Ash-Shu'ara",m:"Poets",v:227,t:"M",j:19},{n:27,a:"النمل",e:"An-Naml",m:"The Ant",v:93,t:"M",j:19},{n:28,a:"القصص",e:"Al-Qasas",m:"Stories",v:88,t:"M",j:20},{n:29,a:"العنكبوت",e:"Al-Ankabut",m:"Spider",v:69,t:"M",j:20},{n:30,a:"الروم",e:"Ar-Rum",m:"Romans",v:60,t:"M",j:21},{n:31,a:"لقمان",e:"Luqman",m:"Luqman",v:34,t:"M",j:21},{n:32,a:"السجدة",e:"As-Sajdah",m:"Prostration",v:30,t:"M",j:21},{n:33,a:"الأحزاب",e:"Al-Ahzab",m:"Forces",v:73,t:"D",j:21},{n:34,a:"سبأ",e:"Saba",m:"Sheba",v:54,t:"M",j:22},{n:35,a:"فاطر",e:"Fatir",m:"Originator",v:45,t:"M",j:22},{n:36,a:"يس",e:"Ya-Sin",m:"Ya-Sin",v:83,t:"M",j:22},{n:37,a:"الصافات",e:"As-Saffat",m:"Rows",v:182,t:"M",j:23},{n:38,a:"ص",e:"Sad",m:"Sad",v:88,t:"M",j:23},{n:39,a:"الزمر",e:"Az-Zumar",m:"Groups",v:75,t:"M",j:23},{n:40,a:"غافر",e:"Ghafir",m:"Forgiver",v:85,t:"M",j:24},{n:41,a:"فصلت",e:"Fussilat",m:"Explained",v:54,t:"M",j:24},{n:42,a:"الشورى",e:"Ash-Shura",m:"Consultation",v:53,t:"M",j:25},{n:43,a:"الزخرف",e:"Az-Zukhruf",m:"Gold",v:89,t:"M",j:25},{n:44,a:"الدخان",e:"Ad-Dukhan",m:"Smoke",v:59,t:"M",j:25},{n:45,a:"الجاثية",e:"Al-Jathiyah",m:"Kneeling",v:37,t:"M",j:25},{n:46,a:"الأحقاف",e:"Al-Ahqaf",m:"Dunes",v:35,t:"M",j:26},{n:47,a:"محمد",e:"Muhammad",m:"Muhammad",v:38,t:"D",j:26},{n:48,a:"الفتح",e:"Al-Fath",m:"Victory",v:29,t:"D",j:26},{n:49,a:"الحجرات",e:"Al-Hujurat",m:"Rooms",v:18,t:"D",j:26},{n:50,a:"ق",e:"Qaf",m:"Qaf",v:45,t:"M",j:26},{n:51,a:"الذاريات",e:"Adh-Dhariyat",m:"Winds",v:60,t:"M",j:26},{n:52,a:"الطور",e:"At-Tur",m:"Mount",v:49,t:"M",j:27},{n:53,a:"النجم",e:"An-Najm",m:"Star",v:62,t:"M",j:27},{n:54,a:"القمر",e:"Al-Qamar",m:"Moon",v:55,t:"M",j:27},{n:55,a:"الرحمن",e:"Ar-Rahman",m:"Most Merciful",v:78,t:"D",j:27},{n:56,a:"الواقعة",e:"Al-Waqi'ah",m:"Inevitable",v:96,t:"M",j:27},{n:57,a:"الحديد",e:"Al-Hadid",m:"Iron",v:29,t:"D",j:27},{n:58,a:"المجادلة",e:"Al-Mujadila",m:"Pleading",v:22,t:"D",j:28},{n:59,a:"الحشر",e:"Al-Hashr",m:"Exile",v:24,t:"D",j:28},{n:60,a:"الممتحنة",e:"Al-Mumtahanah",m:"Examined",v:13,t:"D",j:28},{n:61,a:"الصف",e:"As-Saf",m:"Ranks",v:14,t:"D",j:28},{n:62,a:"الجمعة",e:"Al-Jumu'ah",m:"Friday",v:11,t:"D",j:28},{n:63,a:"المنافقون",e:"Al-Munafiqun",m:"Hypocrites",v:11,t:"D",j:28},{n:64,a:"التغابن",e:"At-Taghabun",m:"Loss & Gain",v:18,t:"D",j:28},{n:65,a:"الطلاق",e:"At-Talaq",m:"Divorce",v:12,t:"D",j:28},{n:66,a:"التحريم",e:"At-Tahrim",m:"Prohibition",v:12,t:"D",j:28},{n:67,a:"الملك",e:"Al-Mulk",m:"Sovereignty",v:30,t:"M",j:29},{n:68,a:"القلم",e:"Al-Qalam",m:"The Pen",v:52,t:"M",j:29},{n:69,a:"الحاقة",e:"Al-Haqqah",m:"Reality",v:52,t:"M",j:29},{n:70,a:"المعارج",e:"Al-Ma'arij",m:"Stairways",v:44,t:"M",j:29},{n:71,a:"نوح",e:"Nuh",m:"Noah",v:28,t:"M",j:29},{n:72,a:"الجن",e:"Al-Jinn",m:"The Jinn",v:28,t:"M",j:29},{n:73,a:"المزمل",e:"Al-Muzzammil",m:"Wrapped",v:20,t:"M",j:29},{n:74,a:"المدثر",e:"Al-Muddaththir",m:"Cloaked",v:56,t:"M",j:29},{n:75,a:"القيامة",e:"Al-Qiyamah",m:"Resurrection",v:40,t:"M",j:29},{n:76,a:"الإنسان",e:"Al-Insan",m:"Man",v:31,t:"D",j:29},{n:77,a:"المرسلات",e:"Al-Mursalat",m:"Emissaries",v:50,t:"M",j:29},{n:78,a:"النبأ",e:"An-Naba",m:"Tidings",v:40,t:"M",j:30},{n:79,a:"النازعات",e:"An-Nazi'at",m:"Extractors",v:46,t:"M",j:30},{n:80,a:"عبس",e:"Abasa",m:"He Frowned",v:42,t:"M",j:30},{n:81,a:"التكوير",e:"At-Takwir",m:"Folding Up",v:29,t:"M",j:30},{n:82,a:"الانفطار",e:"Al-Infitar",m:"Cleaving",v:19,t:"M",j:30},{n:83,a:"المطففين",e:"Al-Mutaffifin",m:"Defrauding",v:36,t:"M",j:30},{n:84,a:"الانشقاق",e:"Al-Inshiqaq",m:"Splitting",v:25,t:"M",j:30},{n:85,a:"البروج",e:"Al-Buruj",m:"Stars",v:22,t:"M",j:30},{n:86,a:"الطارق",e:"At-Tariq",m:"Nightcomer",v:17,t:"M",j:30},{n:87,a:"الأعلى",e:"Al-A'la",m:"Most High",v:19,t:"M",j:30},{n:88,a:"الغاشية",e:"Al-Ghashiyah",m:"Overwhelming",v:26,t:"M",j:30},{n:89,a:"الفجر",e:"Al-Fajr",m:"Dawn",v:30,t:"M",j:30},{n:90,a:"البلد",e:"Al-Balad",m:"City",v:20,t:"M",j:30},{n:91,a:"الشمس",e:"Ash-Shams",m:"Sun",v:15,t:"M",j:30},{n:92,a:"الليل",e:"Al-Layl",m:"Night",v:21,t:"M",j:30},{n:93,a:"الضحى",e:"Ad-Duhaa",m:"Morning",v:11,t:"M",j:30},{n:94,a:"الشرح",e:"Ash-Sharh",m:"Relief",v:8,t:"M",j:30},{n:95,a:"التين",e:"At-Tin",m:"The Fig",v:8,t:"M",j:30},{n:96,a:"العلق",e:"Al-Alaq",m:"The Clot",v:19,t:"M",j:30},{n:97,a:"القدر",e:"Al-Qadr",m:"Power",v:5,t:"M",j:30},{n:98,a:"البينة",e:"Al-Bayyinah",m:"Proof",v:8,t:"D",j:30},{n:99,a:"الزلزلة",e:"Az-Zalzalah",m:"Earthquake",v:8,t:"D",j:30},{n:100,a:"العاديات",e:"Al-Adiyat",m:"Chargers",v:11,t:"M",j:30},{n:101,a:"القارعة",e:"Al-Qari'ah",m:"Calamity",v:11,t:"M",j:30},{n:102,a:"التكاثر",e:"At-Takathur",m:"Rivalry",v:8,t:"M",j:30},{n:103,a:"العصر",e:"Al-Asr",m:"Time",v:3,t:"M",j:30},{n:104,a:"الهمزة",e:"Al-Humazah",m:"Slanderer",v:9,t:"M",j:30},{n:105,a:"الفيل",e:"Al-Fil",m:"Elephant",v:5,t:"M",j:30},{n:106,a:"قريش",e:"Quraysh",m:"Quraysh",v:4,t:"M",j:30},{n:107,a:"الماعون",e:"Al-Ma'un",m:"Kindness",v:7,t:"M",j:30},{n:108,a:"الكوثر",e:"Al-Kawthar",m:"Abundance",v:3,t:"M",j:30},{n:109,a:"الكافرون",e:"Al-Kafirun",m:"Disbelievers",v:6,t:"M",j:30},{n:110,a:"النصر",e:"An-Nasr",m:"Help",v:3,t:"D",j:30},{n:111,a:"المسد",e:"Al-Masad",m:"Fibre",v:5,t:"M",j:30},{n:112,a:"الإخلاص",e:"Al-Ikhlas",m:"Sincerity",v:4,t:"M",j:30},{n:113,a:"الفلق",e:"Al-Falaq",m:"Dawn",v:5,t:"M",j:30},{n:114,a:"الناس",e:"An-Nas",m:"Mankind",v:6,t:"M",j:30}];
const REC=[{id:"ar.alafasy",n:"Mishary Alafasy",f:"🇰🇼"},{id:"ar.abdulbasitmurattal",n:"Abdul Basit",f:"🇪🇬"},{id:"ar.abdurrahmaanas-sudais",n:"As-Sudais",f:"🇸🇦"},{id:"ar.husary",n:"Al-Husary",f:"🇪🇬"},{id:"ar.minshawi",n:"Al-Minshawi",f:"🇪🇬"},{id:"ar.ahmedajamy",n:"Al-Ajamy",f:"🇸🇦"},{id:"ar.muhammadayyoub",n:"Muhammad Ayyub",f:"🇸🇦"},{id:"ar.muhammadjibreel",n:"M. Jibreel",f:"🇪🇬"}];
const LNG=[{c:"en",id:"en.sahih",n:"English",f:"🇬🇧"},{c:"ur",id:"ur.jalandhry",n:"Urdu",f:"🇵🇰"},{c:"fr",id:"fr.hamidullah",n:"French",f:"🇫🇷"},{c:"tr",id:"tr.diyanet",n:"Turkish",f:"🇹🇷"},{c:"bn",id:"bn.bengali",n:"Bengali",f:"🇧🇩"},{c:"id",id:"id.indonesian",n:"Indonesian",f:"🇮🇩"},{c:"de",id:"de.aburida",n:"German",f:"🇩🇪"},{c:"es",id:"es.cortes",n:"Spanish",f:"🇪🇸"},{c:"ru",id:"ru.kuliev",n:"Russian",f:"🇷🇺"},{c:"zh",id:"zh.majian",n:"Chinese",f:"🇨🇳"},{c:"fa",id:"fa.makarem",n:"Persian",f:"🇮🇷"},{c:"it",id:"it.piccardo",n:"Italian",f:"🇮🇹"}];
const MOODS={anxious:{emoji:"😰",label:"Anxious",color:"#4A90D9",reciter:"ar.alafasy",verses:["2:286","3:139","94:5","94:6","65:3","13:28"],desc:"Allah does not burden a soul beyond what it can bear"},grateful:{emoji:"🤲",label:"Grateful",color:"#4CAF50",reciter:"ar.abdulbasitmurattal",verses:["14:7","31:12","2:152","16:18","55:13","27:19"],desc:"If you are grateful, I will surely increase you"},sad:{emoji:"💔",label:"Sad",color:"#7E57C2",reciter:"ar.minshawi",verses:["94:5","94:6","2:155","2:156","2:286","3:139"],desc:"Verily, with hardship comes ease"},hopeful:{emoji:"🌅",label:"Hopeful",color:"#FF9800",reciter:"ar.husary",verses:["2:186","40:60","42:25","39:53","12:87","15:56"],desc:"Do not despair of the mercy of Allah"},scared:{emoji:"😟",label:"Fearful",color:"#E91E63",reciter:"ar.abdurrahmaanas-sudais",verses:["3:173","2:286","8:46","9:51","33:3","65:3"],desc:"Allah is sufficient for us"},seeking:{emoji:"🔍",label:"Seeking Guidance",color:"#00BCD4",reciter:"ar.alafasy",verses:["1:6","2:2","3:8","20:114","2:269","6:125"],desc:"Guide us to the straight path"},peaceful:{emoji:"🕊️",label:"At Peace",color:"#8BC34A",reciter:"ar.ahmedajamy",verses:["13:28","89:27","89:28","89:29","89:30","10:62"],desc:"In the remembrance of Allah do hearts find rest"},lonely:{emoji:"🌙",label:"Lonely",color:"#9C27B0",reciter:"ar.muhammadayyoub",verses:["2:186","50:16","57:4","58:7","9:40","20:46"],desc:"We are closer to him than his jugular vein"}};
const THEMES=[{id:"patience",name:"Patience",icon:"🏔️",word:"patience"},{id:"mercy",name:"Allah's Mercy",icon:"💧",word:"mercy"},{id:"paradise",name:"Paradise",icon:"🌿",word:"paradise"},{id:"stories",name:"Prophets",icon:"📖",word:"prophet"},{id:"signs",name:"Signs",icon:"✨",word:"signs"},{id:"women",name:"Women",icon:"👩",word:"women"},{id:"justice",name:"Justice",icon:"⚖️",word:"justice"},{id:"nature",name:"The Earth",icon:"🌍",word:"earth"},{id:"dua",name:"Our Lord",icon:"🤲",word:"our lord"},{id:"night",name:"Night",icon:"🌙",word:"night"}];
const ft=s=>{if(!s||isNaN(s))return"0:00";return`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`};

// Arabic Quran text comes only from our own API, which serves the King Fahd Complex
// text. The UthmanicHafs font is made for exactly that text: other encodings of the
// Quran show wrong signs in it (for example a filled circle for the silent-alif sign).
const quranApi=async(query)=>{
  const r=await fetch(`/api/quran?${query}`);
  if(!r.ok)throw new Error(`Quran API ${r.status}`);
  return r.json();
};
const QURAN_FONT="'UthmanicHafs','Amiri Quran',serif";
const BISMILLAH="بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ";

// Convert Western numerals to Arabic-Indic (١٢٣٤٥٦٧٨٩٠)
const toArabicNum = (n) => String(n).replace(/[0-9]/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);

// ═══════════════════════════════════════════
// TIME-OF-DAY DETECTION & THEME SYSTEM
// ═══════════════════════════════════════════
const getTimeOfDay = () => {
  const h = new Date().getHours();
  if (h >= 4 && h < 6) return "fajr";
  if (h >= 6 && h < 12) return "morning";
  if (h >= 12 && h < 15) return "dhuhr";
  if (h >= 15 && h < 18) return "asr";
  if (h >= 18 && h < 20) return "maghrib";
  if (h >= 20 && h < 22) return "isha";
  return "night";
};

const TIME_SCENES = {
  fajr:    { emoji:"🌅", label:"Fajr Time", greeting:"May your day begin with barakah", darkText:false, gradient:"linear-gradient(180deg,#1a1a2e 0%,#16213e 30%,#e94560 60%,#f5a623 100%)" },
  morning: { emoji:"☀️", label:"Dhuha · Morning", greeting:"Alhamdulillah for a new day", darkText:true, gradient:"linear-gradient(180deg,#87CEEB 0%,#98D8F0 30%,#E8F5E9 60%,#FFF8E1 100%)" },
  dhuhr:   { emoji:"🌤️", label:"Dhuhr Time", greeting:"Take a moment to remember Allah", darkText:true, gradient:"linear-gradient(180deg,#64B5F6 0%,#90CAF9 40%,#E3F2FD 70%,#FFFDE7 100%)" },
  asr:     { emoji:"🌥️", label:"Asr Time", greeting:"The afternoon belongs to the mindful", darkText:true, gradient:"linear-gradient(180deg,#F0C27F 0%,#E8D5B7 30%,#FFF1D0 60%,#FCE4A8 100%)" },
  maghrib: { emoji:"🌇", label:"Maghrib Time", greeting:"SubhanAllah, what a beautiful sunset", darkText:false, gradient:"linear-gradient(180deg,#1a1a3e 0%,#e74c3c 30%,#f39c12 60%,#f1c40f 100%)" },
  isha:    { emoji:"🌆", label:"Isha Time", greeting:"May Allah accept your prayers tonight", darkText:false, gradient:"linear-gradient(180deg,#0c0c24 0%,#1a1a4e 40%,#2c3e6b 70%,#e67e22 100%)" },
  night:   { emoji:"🌙", label:"Tahajjud · Night", greeting:"The night is for those who seek Allah", darkText:false, gradient:"linear-gradient(180deg,#020111 0%,#0a0a2e 40%,#161638 70%,#1a1a3e 100%)" },
};

const DARK = {
  bg:"#05080D",bg2:"#0A1018",bg3:"#0F1720",bg4:"#152030",
  g:"#C4A448",gl:"#E0CC7A",gd:"#96792E",em:"#127B56",el:"#1FAF7A",ed:"#0A5139",
  tx:"#E8E2D0",tx2:"#8E99A8",tx3:"#556070",bd:"#182535",
  hdr:"rgba(5,8,13,.95)",cardBg:"#0F1720",
  arabicColor:"#E8E2D0",trColor:"#8E99A8",
};

const LIGHT = {
  bg:"#F7F4EE",bg2:"#EFEBE3",bg3:"#FFFFFF",bg4:"#E8E3D9",
  g:"#8B6914",gl:"#6B4F0A",gd:"#A07D1C",em:"#0E6B47",el:"#0B5438",ed:"#D4EDDA",
  tx:"#1A1A1A",tx2:"#4A4A4A",tx3:"#7A7A7A",bd:"#D6D0C4",
  hdr:"rgba(247,244,238,.95)",cardBg:"#FFFFFF",
  arabicColor:"#1A1A1A",trColor:"#4A4A4A",
};

// Icons
const IC={
  moon:<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  sun:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  auto:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20" fill="currentColor"/></svg>,
  book:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>,
  search:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  play:<svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><polygon points="5 3 19 12 5 21"/></svg>,
  pause:<svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
  chat:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  send:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="m22 2-7 20-4-9-9-4z"/><path d="m22 2-11 11"/></svg>,
  heart:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="15" height="15"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  compass:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88"/></svg>,
  brain:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16"><path d="M12 2C8 2 5 5 5 8c0 2 1 3.5 2 4.5V16l2 2v3h6v-3l2-2v-3.5c1-1 2-2.5 2-4.5 0-3-3-6-7-6z"/></svg>,
  sparkle:<svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z"/></svg>,
  pen:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>,
  layers:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14"><polygon points="12 2 2 7 12 12 22 7"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  target:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="15" height="15"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  x:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  left:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="m15 18-6-6 6-6"/></svg>,
  right:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="m9 18 6-6-6-6"/></svg>,
  bm:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="13" height="13"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
  globe:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  hp:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="14" height="14"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>,
};

export default function NoorApp() {
  const [themeMode, setThemeMode] = useState(() => { try { return localStorage?.getItem?.("noor_theme")||"auto" } catch{return"auto"} });
  const [tod, setTod] = useState(getTimeOfDay());
  const isDark = themeMode==="dark" || (themeMode==="auto" && ["night","isha","fajr","maghrib"].includes(tod));
  const T = isDark ? DARK : LIGHT;
  const scene = TIME_SCENES[tod];

  useEffect(() => { try{localStorage?.setItem?.("noor_theme",themeMode)}catch{} }, [themeMode]);
  useEffect(() => { const i=setInterval(()=>setTod(getTimeOfDay()),60000); return()=>clearInterval(i); }, []);

  const cycleTheme = () => setThemeMode(p => p==="auto"?"light":p==="light"?"dark":"auto");

  const [tab,setTab]=useState("home");
  const [surah,setSurah]=useState(null);
  const [q,setQ]=useState("");const [filter,setFilter]=useState("all");const [juz,setJuz]=useState(0);
  const [lang,setLang]=useState(LNG[0]);const [lang2,setLang2]=useState(null);
  const [rec,setRec]=useState(REC[0]);const [showTlit,setShowTlit]=useState(true);
  const [bm,setBm]=useState(()=>{try{return JSON.parse(localStorage?.getItem?.("noor_bm")||"[]")}catch{return[]}});
  const [vrs,setVrs]=useState([]);const [trVrs,setTrVrs]=useState([]);const [trVrs2,setTrVrs2]=useState([]);
  const [ld,setLd]=useState(false);
  const audioRef = useRef(null);
  if (!audioRef.current && typeof Audio !== "undefined") audioRef.current = new Audio();
  const audio = audioRef.current;
  const [playing, setPlaying] = useState(null);
  const [prog, setProg] = useState(0);
  const [dur, setDur] = useState(0);
  const [daily,setDaily]=useState(null);
  const [journal,setJournal]=useState(()=>{try{return JSON.parse(localStorage?.getItem?.("noor_journal")||"{}")}catch{return{}}});
  const [editingNote,setEditingNote]=useState(null);const [noteText,setNoteText]=useState("");
  const [moodMode,setMoodMode]=useState(null);const [moodVerses,setMoodVerses]=useState([]);const [moodLd,setMoodLd]=useState(false);
  const [hifzMode,setHifzMode]=useState(false);const [hiddenWords,setHiddenWords]=useState({});
  const [readMode,setReadMode]=useState("study"); // "mushaf" = pure Arabic flow, "study" = full verse-by-verse, "mixed" = Arabic + translation only
  const [mushafPage,setMushafPage]=useState(1); // Current Mushaf page (1-604)

  // Surah to Mushaf page mapping (start page of each surah in Madani Mushaf)
  const SURAH_PAGES=[0,1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
  const [readSurahs,setReadSurahs]=useState(()=>{try{return JSON.parse(localStorage?.getItem?.("noor_read")||"[]")}catch{return[]}});
  const [searchQ,setSearchQ]=useState("");const [searchRes,setSearchRes]=useState(null);const [searchLd,setSearchLd]=useState(false);const [searchErr,setSearchErr]=useState(false);
  const searchId=useRef(0);
  const [showSplash,setShowSplash]=useState(true);
  const [splashPhase,setSplashPhase]=useState(0); // 0=bismillah, 1=dedication, 2=hadith, 3=fadeout

  // Splash sequence
  useEffect(()=>{
    if(!showSplash)return;
    const t1=setTimeout(()=>setSplashPhase(1),2200);
    const t2=setTimeout(()=>setSplashPhase(2),8000);
    const t3=setTimeout(()=>setSplashPhase(3),12000);
    const t4=setTimeout(()=>setShowSplash(false),13000);
    return()=>{clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);clearTimeout(t4)};
  },[showSplash]);

  useEffect(()=>{try{localStorage?.setItem?.("noor_bm",JSON.stringify(bm))}catch{}},[bm]);
  useEffect(()=>{try{localStorage?.setItem?.("noor_journal",JSON.stringify(journal))}catch{}},[journal]);
  useEffect(()=>{try{localStorage?.setItem?.("noor_read",JSON.stringify(readSurahs))}catch{}},[readSurahs]);

  // Daily ayah
  useEffect(()=>{(async()=>{try{
    let n=((new Date().getDate()*7+42)%6236)+1,sn=0;
    while(n>SU[sn].v){n-=SU[sn].v;sn++}
    const key=`${sn+1}:${n}`;
    const[ar,tr]=await Promise.all([quranApi(`ayahs=${key}`),fetch(`${API}/ayah/${key}/en.sahih`).then(r=>r.json())]);
    if(tr.code!==200)throw new Error("Translation unavailable");
    setDaily({ar:ar.verses[0].text,tr:tr.data.text,s:SU[sn].e,v:n,sn:sn+1});
  }catch(e){console.log("Daily ayah:",e.message)}})()},[]);

  const [fetchErr,setFetchErr]=useState(false);

  const openId=useRef(0);
  const openSurah=async(s)=>{const id=++openId.current;stopA();setLd(true);setFetchErr(false);setVrs([]);setTrVrs([]);setTrVrs2([]);setSurah(s);setTab("read");setMushafPage(SURAH_PAGES[s.n]||1);window.scrollTo(0,0);
    // Translations and transliteration are optional: the Quran text never waits on them.
    const edition=async(ed)=>{try{const d=await(await fetch(`${API}/surah/${s.n}/${ed}`)).json();const a=d.data?.ayahs||[];return d.code===200&&a.length===s.v?a:[]}catch{return[]}};
    try{
      const[ar,tl]=await Promise.all([quranApi(`surah=${s.n}`),edition("en.transliteration")]);
      if(id!==openId.current)return;
      setVrs(ar.verses.map((x,i)=>({num:x.num,ar:x.text,plain:x.plain,tl:tl[i]?.text||"",jz:x.juz,sj:x.sajdah})));
      if(!readSurahs.includes(s.n))setReadSurahs(p=>[...p,s.n]);
    }catch(e){if(id!==openId.current)return;setFetchErr(true)}
    setLd(false);
  };
  useEffect(()=>{if(!surah)return;let on=true;setTrVrs([]);(async()=>{try{const r=await fetch(`${API}/surah/${surah.n}/${lang.id}`);const d=await r.json();if(on&&d.code===200&&d.data?.ayahs?.length===surah.v)setTrVrs(d.data.ayahs)}catch{}})();return()=>{on=false}},[surah,lang]);
  useEffect(()=>{if(!surah||!lang2){setTrVrs2([]);return}let on=true;setTrVrs2([]);(async()=>{try{const r=await fetch(`${API}/surah/${surah.n}/${lang2.id}`);const d=await r.json();if(on&&d.code===200&&d.data?.ayahs?.length===surah.v)setTrVrs2(d.data.ayahs)}catch{}})();return()=>{on=false}},[surah,lang2]);

  // Recitation. `playing` is the ayah being recited ("2:255"); a Mushaf page queues several.
  const queue=useRef([]);const [pagePlay,setPagePlay]=useState(false);
  const startAyah=(key,reciter)=>{const[sn,vn]=key.split(":").map(Number);const url=audioSrc(reciter,sn,vn);
    audio.src=url;audio.load();setProg(0);setPlaying(key);
    const p=audio.play();if(p&&p.catch)p.catch(e=>{if(e.name!=="AbortError"){console.log("Audio error:",e,url);queue.current=[];setPagePlay(false);setPlaying(null)}});
  };
  useEffect(()=>{if(!audio)return;const t=()=>{setProg(audio.currentTime);setDur(audio.duration||0)};
    const e=()=>{const next=queue.current.shift();if(next)startAyah(next.key,next.reciter);else{setPagePlay(false);setPlaying(null);setProg(0)}};
    audio.addEventListener("timeupdate",t);audio.addEventListener("ended",e);return()=>{audio.removeEventListener("timeupdate",t);audio.removeEventListener("ended",e)}},[audio]);
  const stopA=()=>{queue.current=[];setPagePlay(false);if(audio){audio.pause()}setPlaying(null);setProg(0)};
  const playV=(v,cr,sn)=>{if(!audio)return;const key=`${sn||surah?.n}:${v.num}`;const same=playing===key;stopA();if(!same)startAyah(key,cr||rec.id)};
  const playPage=(data)=>{if(!audio)return;const was=pagePlay;stopA();if(was)return;
    const starts=data.ayat.filter(a=>a.startsHere);const keys=(starts.length?starts:data.ayat).map(a=>a.key);
    queue.current=keys.slice(1).map(key=>({key,reciter:rec.id}));setPagePlay(true);startAyah(keys[0],rec.id)};

  const moodId=useRef(0);
  const loadMood=async(mood)=>{const id=++moodId.current;setMoodMode(mood);setMoodLd(true);setMoodVerses([]);setTab("mood");
    try{
      const keys=MOODS[mood].verses;
      const[ar,...tr]=await Promise.all([quranApi(`ayahs=${keys.join(",")}`),...keys.map(k=>fetch(`${API}/ayah/${k}/en.sahih`).then(r=>r.json()).catch(()=>null))]);
      if(id!==moodId.current)return;
      setMoodVerses(ar.verses.map((v,i)=>{const sn=Number(v.key.split(":")[0]);return{ar:v.text,tr:tr[i]?.code===200?tr[i].data.text:"",ref:`${SU[sn-1].e} ${v.num}`,sn,num:v.num}}));
    }catch(e){console.log("Mood:",e.message)}
    if(id===moodId.current)setMoodLd(false)};

  // Literal word search in a published translation. Never shows unrelated ayat as if they matched.
  const searchVerses=async(raw)=>{
    const word=raw.trim();if(!word)return;
    const id=++searchId.current;
    setSearchLd(true);setSearchErr(false);setSearchRes(null);
    try{
      const r=await fetch(`${API}/search/${encodeURIComponent(word)}/all/en.sahih`);
      if(r.status!==404&&!r.ok)throw new Error(`Search failed: ${r.status}`);
      const d=r.status===404?null:await r.json();
      if(id!==searchId.current)return;
      const all=d?.data?.matches||[];
      setSearchRes({word,count:d?.data?.count??all.length,items:all.slice(0,50)});
    }catch{if(id===searchId.current)setSearchErr(true)}
    if(id===searchId.current)setSearchLd(false);
  };


  const saveNote=(key)=>{if(noteText.trim())setJournal(p=>({...p,[key]:noteText.trim()}));else{const j={...journal};delete j[key];setJournal(j)}setEditingNote(null);setNoteText("")};

  const filtered=useMemo(()=>SU.filter(s=>{const lo=q.toLowerCase();return(!lo||s.a.includes(q)||s.e.toLowerCase().includes(lo)||s.m.toLowerCase().includes(lo)||String(s.n)===lo)&&(filter==="all"||(filter==="mk"&&s.t==="M")||(filter==="md"&&s.t==="D"))&&(!juz||s.j===juz)}),[q,filter,juz]);
  const kPct=Math.round((readSurahs.length/114)*100);

  // Shared style helpers
  const btn=(on)=>({display:"inline-flex",alignItems:"center",gap:4,padding:"5px 11px",borderRadius:7,border:`1px solid ${on?T.em:T.bd}`,background:on?(isDark?T.ed:T.ed):T.bg2,color:on?T.gl:T.tx3,fontSize:10.5,fontFamily:"'Manrope'",cursor:"pointer",fontWeight:500,transition:"all .2s"});
  const crd={padding:18,background:T.cardBg,border:`1px solid ${T.bd}`,borderRadius:13};
  const sel={padding:"5px 8px",background:T.bg2,border:`1px solid ${T.bd}`,borderRadius:6,color:T.tx,fontFamily:"'Manrope'",fontSize:11,outline:"none",cursor:"pointer"};

  return(
  <div style={{fontFamily:"'Manrope',sans-serif",minHeight:"100vh",background:T.bg,color:T.tx,overflowX:"hidden",width:"100%",transition:"background .5s,color .5s"}}>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Noto+Naskh+Arabic:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@300;400;500;600;700;800&display=swap');
    @font-face{font-family:'UthmanicHafs';src:url('https://verses.quran.foundation/fonts/quran/hafs/uthmanic_hafs/UthmanicHafs1Ver18.woff2') format('woff2');font-display:block}
    *{margin:0;padding:0;box-sizing:border-box}html,body{overflow-x:hidden}
    ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:${T.bd};border-radius:2px}
    nav::-webkit-scrollbar{display:none}nav{scrollbar-width:none}
    .fi{animation:fi .4s ease}@keyframes fi{from{opacity:0;transform:translateY(8px)}to{opacity:1}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes spin{to{transform:rotate(360deg)}}
    @keyframes splashIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes splashGlow{0%,100%{text-shadow:0 0 20px rgba(196,164,72,.2)}50%{text-shadow:0 0 40px rgba(196,164,72,.5)}}
    @keyframes splashFade{from{opacity:1}to{opacity:0}}
    @keyframes starTwinkle{0%,100%{opacity:.2}50%{opacity:.8}}
    @keyframes lineDraw{from{width:0}to{width:60px}}
    input::placeholder,textarea::placeholder{color:${T.tx3}}`}</style>

    {/* ═══ SPLASH SCREEN ═══ */}
    {showSplash&&<div style={{
      position:"fixed",inset:0,zIndex:9999,
      background:"linear-gradient(180deg,#020810 0%,#0A1628 40%,#0D1F2D 70%,#091118 100%)",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      padding:"40px 30px",textAlign:"center",
      animation:splashPhase===3?"splashFade 1s ease forwards":"none",
      overflow:"hidden"
    }}>
      {/* Subtle stars background */}
      <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
        {Array.from({length:30}).map((_,i)=><div key={i} style={{
          position:"absolute",width:i%3===0?2:1,height:i%3===0?2:1,
          background:"#C4A448",borderRadius:"50%",
          left:`${(i*37+13)%100}%`,top:`${(i*23+7)%100}%`,
          opacity:.15+Math.random()*.3,
          animation:`starTwinkle ${3+Math.random()*4}s ease infinite ${Math.random()*3}s`
        }}/>)}
      </div>

      {/* Phase 0: Bismillah */}
      <div style={{
        opacity:splashPhase===0?1:0,
        transform:splashPhase===0?"translateY(0)":"translateY(-20px)",
        transition:"all 1s ease",
        position:splashPhase===0?"relative":"absolute",
      }}>
        <div style={{fontFamily:"'Amiri Quran',serif",fontSize:"clamp(26px,7vw,42px)",color:"#C4A448",
          lineHeight:1.8,animation:"splashIn 1.5s ease,splashGlow 3s ease infinite",marginBottom:16}}>
          بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ
        </div>
        <div style={{width:0,height:1,background:"linear-gradient(90deg,transparent,#C4A448,transparent)",
          margin:"0 auto",animation:"lineDraw 2s ease forwards",animationDelay:".5s"}}/>
      </div>

      {/* Phase 1: Dedication */}
      <div style={{
        opacity:splashPhase===1?1:0,
        transform:splashPhase===1?"translateY(0)":"translateY(20px)",
        transition:"all 1s ease",
        position:splashPhase===1?"relative":"absolute",
        maxWidth:500,
      }}>
        <div style={{fontFamily:"'Amiri Quran',serif",fontSize:20,color:"#C4A448A0",
          marginBottom:18,letterSpacing:2}}>
          إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
        </div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,color:"#C8C0B0",
          lineHeight:1.9,animation:splashPhase===1?"splashIn 1.2s ease":"none"}}>
          This app is built as a <span style={{color:"#C4A448",fontWeight:600}}>sadaqah jariyah</span> in loving memory of
        </div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(28px,7vw,40px)",
          color:"#C4A448",fontWeight:700,margin:"16px 0",letterSpacing:1,
          animation:splashPhase===1?"splashIn 1.5s ease":"none"}}>
          Sarwat Baig
        </div>
        <div style={{fontFamily:"'Amiri Quran',serif",fontSize:18,color:"#C4A448A0"}}>
          رحمه الله
        </div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:15,color:"#9AA0A8",
          marginTop:16,lineHeight:1.8,fontStyle:"italic"}}>
          Every ayah read, every heart healed, every word memorized through this app — may the reward reach him
        </div>
      </div>

      {/* Phase 2: Hadith */}
      <div style={{
        opacity:splashPhase===2?1:0,
        transform:splashPhase===2?"translateY(0)":"translateY(20px)",
        transition:"all 1s ease",
        position:splashPhase===2?"relative":"absolute",
        maxWidth:480,
      }}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:15,color:"#B8B0A0",
          lineHeight:2,fontStyle:"italic",animation:splashPhase===2?"splashIn 1.2s ease":"none"}}>
          "When a person dies, their deeds come to an end except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for them."
        </div>
        <div style={{width:40,height:1,background:"#C4A448",margin:"18px auto",opacity:.4}}/>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:12,color:"#C4A448",fontWeight:600,letterSpacing:1}}>
          Prophet Muhammad ﷺ
        </div>
        <div style={{fontFamily:"'Manrope',sans-serif",fontSize:10,color:"#607080",marginTop:4}}>
          Sahih Muslim 1631
        </div>
      </div>

      {/* Skip button */}
      <button onClick={()=>{setSplashPhase(3);setTimeout(()=>setShowSplash(false),600)}}
        style={{position:"absolute",bottom:40,padding:"8px 20px",borderRadius:20,
          border:"1px solid rgba(196,164,72,.2)",background:"transparent",
          color:"#607080",fontFamily:"'Manrope'",fontSize:10,cursor:"pointer",
          letterSpacing:1,textTransform:"uppercase",transition:"all .3s"}}>
        Enter App
      </button>
    </div>}

    {/* ── HEADER ── */}
    <header style={{position:"sticky",top:0,zIndex:100,backdropFilter:"blur(20px)",background:T.hdr,borderBottom:`1px solid ${T.bd}`,padding:"0 12px"}}>
      <div style={{maxWidth:1400,margin:"0 auto",display:"flex",alignItems:"center",height:50,gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",flexShrink:0}} onClick={()=>{setTab("home");setSurah(null);stopA();setMoodMode(null)}}>
          <div style={{width:32,height:32,background:`linear-gradient(135deg,${DARK.ed},${DARK.gd})`,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",color:DARK.gl,flexShrink:0}}>{IC.moon}</div>
          <div style={{fontFamily:"'Amiri Quran',serif",fontSize:17,color:T.g,lineHeight:1}}>نُــور</div>
        </div>

        <nav style={{display:"flex",gap:1,background:T.bg2,padding:2,borderRadius:9,border:`1px solid ${T.bd}`,flex:1,minWidth:0,overflowX:"auto",WebkitOverflowScrolling:"touch",scrollbarWidth:"none"}}>
          {[{id:"home",l:"Home",i:IC.compass},{id:"explore",l:"Explore",i:IC.sparkle},{id:"mood",l:"Heal",i:IC.heart},{id:"hifz",l:"Hifz",i:IC.brain},{id:"chat",l:"Ask",i:IC.chat}].map(x=>(
            <button key={x.id} onClick={()=>{setTab(x.id);if(x.id==="home"){setSurah(null);stopA();setMoodMode(null)}if(x.id==="chat"||x.id==="explore"||x.id==="hifz"){setSurah(null);stopA()}}}
              style={{display:"flex",alignItems:"center",gap:3,padding:"5px 8px",borderRadius:7,border:"none",
                background:tab===x.id?`linear-gradient(135deg,${DARK.ed},${DARK.em})`:"transparent",
                color:tab===x.id?DARK.gl:T.tx3,fontFamily:"'Manrope'",fontSize:10,fontWeight:600,
                cursor:"pointer",whiteSpace:"nowrap",transition:"all .2s",flexShrink:0}}>
              {x.i}<span>{x.l}</span>
            </button>
          ))}
        </nav>

        {/* Theme Toggle */}
        <button onClick={cycleTheme} title={`Theme: ${themeMode}`}
          style={{width:32,height:32,borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg2,
            color:T.tx2,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0,transition:"all .2s"}}>
          {themeMode==="dark"?IC.moon:themeMode==="light"?IC.sun:IC.auto}
        </button>
      </div>
    </header>

    <main style={{maxWidth:1400,margin:"0 auto",padding:`14px 14px ${playing?78:14}px`,position:"relative",zIndex:1}}>

    {/* ═══ HOME ═══ */}
    {tab==="home"&&!surah&&<div className="fi">

      {/* Memorial — In Loving Memory */}
      <div style={{textAlign:"center",padding:"24px 20px",marginBottom:18,borderRadius:16,
        background:isDark?"linear-gradient(135deg,rgba(196,164,72,.12),rgba(10,81,57,.08))":"linear-gradient(135deg,rgba(196,164,72,.2),rgba(10,81,57,.12))",
        border:`1.5px solid ${isDark?"rgba(196,164,72,.3)":"rgba(196,164,72,.45)"}`,
        boxShadow:isDark?"0 0 40px rgba(196,164,72,.1)":"0 0 24px rgba(196,164,72,.15)"}}>
        <div style={{fontFamily:"'Amiri Quran',serif",fontSize:22,color:T.g,marginBottom:8,lineHeight:1.5}}>
          إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ
        </div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:17,color:isDark?"#E8E0C8":T.tx,lineHeight:1.7}}>
          In loving memory of
        </div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,color:T.g,fontWeight:700,margin:"6px 0",letterSpacing:1}}>
          Sarwat Baig
        </div>
        <div style={{fontFamily:"'Amiri Quran',serif",fontSize:16,color:T.g,opacity:.8}}>رحمه الله</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:13,color:isDark?"#B8B0A0":T.tx2,marginTop:8,lineHeight:1.5}}>
          May Allah grant him the highest ranks in Jannah
        </div>
        <div style={{width:50,height:1.5,background:T.g,margin:"12px auto 0",opacity:.35,borderRadius:1}}/>
        <div style={{fontSize:11,color:isDark?"#A09880":T.tx3,marginTop:10,fontStyle:"italic",lineHeight:1.5}}>
          This app is a Sadaqah Jariyah — an ongoing charity for his soul
        </div>
      </div>

      {/* ── TIME-OF-DAY AMBIENT SCENE ── */}
      <div style={{borderRadius:16,overflow:"hidden",marginBottom:18,position:"relative"}}>
        <div style={{background:scene.gradient,padding:"28px 20px",textAlign:"center",position:"relative"}}>
          {/* Animated elements based on time */}
          {tod==="night"&&<div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
            {Array.from({length:20}).map((_,i)=><div key={i} style={{position:"absolute",width:2,height:2,background:"white",borderRadius:"50%",opacity:Math.random()*.8+.2,left:`${Math.random()*100}%`,top:`${Math.random()*70}%`,animation:`pulse ${2+Math.random()*3}s ease infinite ${Math.random()*2}s`}}/>)}
          </div>}
          {tod==="fajr"&&<div style={{position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",width:120,height:60,background:"radial-gradient(ellipse,rgba(245,166,35,.4),transparent)",borderRadius:"50%"}}/>}
          {(tod==="morning"||tod==="dhuhr"||tod==="asr")&&<div style={{position:"absolute",top:12,right:20,width:40,height:40,background:"radial-gradient(circle,rgba(255,220,100,.8),rgba(255,200,50,.3),transparent)",borderRadius:"50%"}}/>}
          {tod==="maghrib"&&<div style={{position:"absolute",bottom:0,left:"40%",width:80,height:40,background:"radial-gradient(ellipse,rgba(231,76,60,.5),transparent)",borderRadius:"50%"}}/>}

          <div style={{position:"relative",zIndex:1}}>
            <div style={{fontSize:28,marginBottom:4}}>{scene.emoji}</div>
            <div style={{fontSize:10,color:scene.darkText?"rgba(60,40,10,.7)":"rgba(255,255,255,.7)",textTransform:"uppercase",letterSpacing:2,fontWeight:600,marginBottom:6}}>{scene.label}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:16,color:scene.darkText?"rgba(60,40,10,.85)":"rgba(255,255,255,.9)",fontStyle:"italic"}}>{scene.greeting}</div>
          </div>
        </div>
      </div>

      {/* Daily Ayah */}
      {daily&&<div onClick={()=>{const s=SU.find(x=>x.n===daily.sn);if(s)openSurah(s)}}
        style={{...crd,padding:"24px 18px",marginBottom:18,borderRadius:16,textAlign:"center",cursor:"pointer"}}>
        <div style={{fontSize:9,color:T.gd,textTransform:"uppercase",letterSpacing:3,fontWeight:700,marginBottom:10}}>✦ Verse of the Day ✦</div>
        <div lang="ar" style={{fontFamily:QURAN_FONT,fontSize:"clamp(23px,5.6vw,32px)",lineHeight:2.25,direction:"rtl",maxWidth:760,margin:"0 auto 14px",color:T.arabicColor}}>{daily.ar}</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:14,fontStyle:"italic",color:T.trColor,lineHeight:1.7,maxWidth:600,margin:"0 auto 6px"}}>"{daily.tr}"</div>
        <div style={{fontSize:10.5,color:T.gd,fontWeight:600}}>— {daily.s} {daily.v}</div>
      </div>}

      {/* Khatmah */}
      <div style={{...crd,marginBottom:18,borderRadius:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div style={{fontSize:12,fontWeight:700,color:T.g,display:"flex",alignItems:"center",gap:5}}>{IC.target} Spiritual Journey</div>
          <div style={{fontSize:20,fontWeight:800,color:T.g,fontFamily:"'Cormorant Garamond'"}}>{kPct}%</div>
        </div>
        <div style={{height:7,background:T.bd,borderRadius:4,overflow:"hidden",marginBottom:8}}>
          <div style={{height:"100%",background:`linear-gradient(90deg,${DARK.em},${DARK.g})`,borderRadius:4,width:`${kPct}%`,transition:"width .5s"}}/>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:2.5}}>
          {SU.map(s=><div key={s.n} title={`${s.n}. ${s.e}`} onClick={()=>openSurah(s)}
            style={{width:8,height:8,borderRadius:2,cursor:"pointer",background:readSurahs.includes(s.n)?DARK.em:T.bd,opacity:readSurahs.includes(s.n)?1:.35}}/>)}
        </div>
        <div style={{fontSize:9.5,color:T.tx3,marginTop:6}}>{readSurahs.length}/114 Surahs · Each dot = 1 Surah</div>
      </div>

      {/* Moods */}
      <div style={{marginBottom:18}}>
        <div style={{fontSize:12,fontWeight:700,color:T.g,marginBottom:8,display:"flex",alignItems:"center",gap:5}}>{IC.heart} How Are You Feeling?</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(140px,45%),1fr))",gap:7}}>
          {Object.entries(MOODS).slice(0,6).map(([k,m])=>(
            <div key={k} onClick={()=>loadMood(k)} style={{...crd,padding:12,cursor:"pointer",textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:3}}>{m.emoji}</div>
              <div style={{fontSize:11,fontWeight:600,color:T.tx}}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{position:"relative",marginBottom:14}}>
        <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:T.tx3}}>{IC.search}</span>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search surah..."
          style={{width:"100%",padding:"12px 14px 12px 38px",background:T.cardBg,border:`1px solid ${T.bd}`,borderRadius:11,color:T.tx,fontFamily:"'Manrope'",fontSize:13,outline:"none"}}/>
      </div>

      {/* Filters */}
      <div style={{display:"flex",gap:5,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
        {[["all","All"],["mk","Meccan"],["md","Medinan"]].map(([k,l])=><button key={k} onClick={()=>setFilter(k)} style={btn(filter===k)}>{l}</button>)}
        <select value={juz} onChange={e=>setJuz(+e.target.value)} style={sel}><option value={0}>All Juz</option>{Array.from({length:30},(_,i)=><option key={i+1} value={i+1}>Juz {i+1}</option>)}</select>
        <span style={{marginLeft:"auto",fontSize:10,color:T.tx3}}>{filtered.length}</span>
      </div>

      {/* Grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(310px,100%),1fr))",gap:7}}>
        {filtered.map(s=>(
          <div key={s.n} onClick={()=>openSurah(s)} style={{display:"flex",alignItems:"center",gap:11,padding:"11px 13px",background:T.cardBg,border:`1px solid ${T.bd}`,borderRadius:11,cursor:"pointer",transition:"all .2s"}}>
            <div style={{width:40,height:40,display:"flex",alignItems:"center",justifyContent:"center",background:`linear-gradient(135deg,${DARK.ed},${DARK.em})`,color:DARK.gl,fontFamily:"'Amiri Quran'",fontSize:13,fontWeight:700,borderRadius:9,flexShrink:0}}>{s.n}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontFamily:"'Noto Naskh Arabic',serif",fontSize:16,fontWeight:600,color:T.g,lineHeight:1.4}}>{s.a}</div>
              <div style={{fontSize:11.5,fontWeight:500,color:T.tx}}>{s.e} — {s.m}</div>
              <div style={{fontSize:9.5,color:T.tx3}}>{s.v} ayat · Juz {s.j}</div>
            </div>
            <span style={{padding:"2px 7px",borderRadius:10,fontSize:8.5,fontWeight:600,background:s.t==="M"?`${T.g}18`:`${DARK.el}18`,color:s.t==="M"?T.g:DARK.el}}>{s.t==="M"?"Meccan":"Medinan"}</span>
          </div>
        ))}
      </div>
    </div>}

    {/* ═══ READER ═══ */}
    {tab==="read"&&surah&&<div className="fi">
      <div style={{display:"flex",gap:5,marginBottom:14,flexWrap:"wrap"}}>
        <button onClick={()=>{setSurah(null);stopA();setTab("home")}} style={btn(false)}>{IC.left} Back</button>
        {surah.n>1&&<button onClick={()=>openSurah(SU[surah.n-2])} style={btn(false)}>{IC.left} {SU[surah.n-2].e}</button>}
        {surah.n<114&&<button onClick={()=>openSurah(SU[surah.n])} style={btn(false)}>{SU[surah.n].e} {IC.right}</button>}
      </div>
      <div style={{textAlign:"center",padding:"24px 14px",marginBottom:18,...crd,borderRadius:16}}>
        <div style={{fontFamily:"'Amiri Quran',serif",fontSize:"clamp(26px,6vw,40px)",color:T.g}}>{surah.a}</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:16,color:T.tx,marginTop:3}}>{surah.e} — {surah.m}</div>
        <div style={{fontSize:11,color:T.tx3,marginTop:6}}>{surah.t==="M"?"Meccan":"Medinan"} · {surah.v} Ayat · Juz {surah.j}</div>
      </div>
      {/* Reading Mode Selector */}
      <div style={{display:"flex",gap:0,marginBottom:14,borderRadius:10,overflow:"hidden",border:`1px solid ${T.bd}`}}>
        {[{id:"mushaf",label:"Mushaf",desc:"Pure Arabic"},{id:"mixed",label:"Read",desc:"Arabic + Translation"},{id:"study",label:"Study",desc:"Full Features"}].map(m=>(
          <button key={m.id} onClick={()=>setReadMode(m.id)}
            style={{flex:1,padding:"10px 8px",border:"none",cursor:"pointer",transition:"all .2s",
              background:readMode===m.id?`linear-gradient(135deg,${DARK.ed},${DARK.em})`:T.cardBg,
              color:readMode===m.id?DARK.gl:T.tx3,fontFamily:"'Manrope'",textAlign:"center"}}>
            <div style={{fontSize:11,fontWeight:700}}>{m.label}</div>
            <div style={{fontSize:8,marginTop:2,opacity:.7}}>{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Controls - hide some in Mushaf mode */}
      {readMode!=="mushaf"&&<div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:18,padding:11,...crd,alignItems:"center"}}>
        <div style={{display:"flex",alignItems:"center",gap:4}}><span style={{color:T.tx3}}>{IC.globe}</span>
          <select value={lang.c} onChange={e=>setLang(LNG.find(l=>l.c===e.target.value))} style={sel}>{LNG.map(l=><option key={l.c} value={l.c}>{l.f} {l.n}</option>)}</select></div>
        {readMode==="study"&&<div style={{display:"flex",alignItems:"center",gap:4}}><span style={{fontSize:9,color:T.gd,fontWeight:600}}>+</span>
          <select value={lang2?.c||""} onChange={e=>{const v=e.target.value;setLang2(v?LNG.find(l=>l.c===v):null)}} style={sel}><option value="">Compare</option>{LNG.filter(l=>l.c!==lang.c).map(l=><option key={l.c} value={l.c}>{l.f} {l.n}</option>)}</select></div>}
        <div style={{display:"flex",alignItems:"center",gap:4}}><span style={{color:T.tx3}}>{IC.hp}</span>
          <select value={rec.id} onChange={e=>setRec(REC.find(r=>r.id===e.target.value))} style={sel}>{REC.map(r=><option key={r.id} value={r.id}>{r.f} {r.n}</option>)}</select></div>
        {readMode==="study"&&<div style={{marginLeft:"auto",display:"flex",gap:5}}>
          <button onClick={()=>setShowTlit(!showTlit)} style={btn(showTlit)}>Translit</button>
          <button onClick={()=>setHifzMode(!hifzMode)} style={{...btn(hifzMode),borderColor:hifzMode?"#FF9800":T.bd}}>{IC.brain} Hifz</button>
        </div>}
      </div>}
      {readMode!=="mushaf"&&surah.n!==1&&surah.n!==9&&<div lang="ar" dir="rtl" style={{textAlign:"center",fontFamily:QURAN_FONT,fontSize:"clamp(24px,6vw,32px)",lineHeight:2,color:T.g,padding:"8px 0",marginBottom:12}}>{BISMILLAH}</div>}
      {readMode==="mushaf"?<MushafPage page={mushafPage} onPage={p=>{stopA();setMushafPage(p)}} surahs={SU} isDark={isDark} T={DARK} icons={IC} quranFont={QURAN_FONT} bismillah={BISMILLAH} playing={pagePlay} onPlay={playPage}/>:
      ld?<div style={{textAlign:"center",padding:60,color:T.tx3}}><div style={{width:30,height:30,border:`3px solid ${T.bd}`,borderTopColor:T.g,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 12px"}}/>Loading {surah.e}...</div>:
      fetchErr?<div style={{textAlign:"center",padding:50,color:T.tx3}}>
        <div style={{fontSize:18,marginBottom:8}}>📡</div>
        <div style={{fontSize:13,fontWeight:600,color:T.tx,marginBottom:6}}>This surah couldn't be loaded</div>
        <div style={{fontSize:12,marginBottom:14,lineHeight:1.6}}>Check your connection and try again.</div>
        <button onClick={()=>openSurah(surah)} style={{...btn(true),background:DARK.em,color:"white",borderColor:DARK.em,padding:"8px 20px",fontSize:12}}>↻ Retry</button>
      </div>:
      vrs.length===0?<div style={{textAlign:"center",padding:50,color:T.tx3}}>No verses loaded. <button onClick={()=>openSurah(surah)} style={{...btn(true),background:DARK.em,color:"white",borderColor:DARK.em,marginTop:8}}>Retry</button></div>:<div>
      {/* ══ MIXED MODE — Arabic + Translation, clean flow ══ */}
      {readMode==="mixed"&&vrs.map((v,i)=>{
        const tr=trVrs[i]?.text||"";
        const arText=v.ar;
        return(
          <div key={v.num} style={{marginBottom:6,padding:"14px 14px",background:T.cardBg,
            border:`1px solid ${playing===`${surah.n}:${v.num}`?DARK.em:T.bd}`,borderRadius:10,
            cursor:"pointer",transition:"all .2s"}} onClick={()=>playV(v)}>
            <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
              <div style={{width:26,height:26,display:"flex",alignItems:"center",justifyContent:"center",
                background:`${T.g}12`,color:T.g,borderRadius:"50%",fontSize:11,fontWeight:700,flexShrink:0,marginTop:4,
                fontFamily:"'Amiri Quran',serif"}}>
                {toArabicNum(v.num)}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:QURAN_FONT,fontSize:"clamp(23px,5.6vw,30px)",lineHeight:2.2,
                  direction:"rtl",textAlign:"right",color:T.arabicColor,marginBottom:8,overflowWrap:"anywhere"}}>{arText}</div>
                {showTlit&&v.tl&&<div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",
                  fontSize:12.5,color:T.g,marginBottom:5,lineHeight:1.6,opacity:.8}}>{v.tl}</div>}
                {tr&&<div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:13,lineHeight:1.7,
                  color:T.trColor}}>{tr}</div>}
              </div>
            </div>
          </div>
        );
      })}

      {/* ══ STUDY MODE — Full features, verse-by-verse ══ */}
      {readMode==="study"&&vrs.map((v,i)=>{const k=`${surah.n}:${v.num}`;const isP=playing===k;const isB=bm.includes(k);const tr=trVrs[i]?.text||"";const tr2=trVrs2[i]?.text||"";const hasN=journal[k];const arText=v.ar;const words=arText.split(/\s+/);
      return(<div key={k} style={{marginBottom:9,padding:16,...crd,borderRadius:12,borderColor:isP?DARK.em:T.bd,transition:"all .3s"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div style={{width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",background:`linear-gradient(135deg,${DARK.ed},${DARK.em})`,color:DARK.gl,borderRadius:"50%",fontSize:11,fontWeight:700}}>{v.num}</div>
          <div style={{display:"flex",gap:4}}><span style={{fontSize:9,color:T.gd,background:`${T.g}0A`,padding:"2px 6px",borderRadius:3,fontWeight:600}}>Juz {v.jz}</span>{v.sj&&<span style={{fontSize:9,color:DARK.el,background:`${DARK.el}12`,padding:"2px 6px",borderRadius:3,fontWeight:600}}>۩</span>}{hasN&&<span style={{fontSize:9,color:"#FF9800"}}>📝</span>}</div>
        </div>
        {hifzMode?<div style={{fontFamily:QURAN_FONT,fontSize:"clamp(24px,5.8vw,32px)",lineHeight:2.2,textAlign:"right",direction:"rtl",marginBottom:12,paddingBottom:12,borderBottom:`1px solid ${T.bd}`,display:"flex",flexWrap:"wrap",justifyContent:"flex-start",gap:"3px 8px"}}>
          {words.map((w,wi)=>{const h=hiddenWords[`${k}-${wi}`];return<span key={wi} onClick={()=>setHiddenWords(p=>({...p,[`${k}-${wi}`]:!p[`${k}-${wi}`]}))} style={{cursor:"pointer",padding:"1px 3px",borderRadius:3,background:h?`${T.g}15`:"transparent",color:h?"transparent":T.arabicColor,userSelect:"none"}}>{w}</span>})}
        </div>:
        <div style={{fontFamily:QURAN_FONT,fontSize:"clamp(24px,5.8vw,32px)",fontWeight:400,lineHeight:2.1,textAlign:"right",direction:"rtl",color:T.arabicColor,marginBottom:12,paddingBottom:12,borderBottom:`1px solid ${T.bd}`,wordBreak:"break-word",overflowWrap:"anywhere"}}>{arText}</div>}
        {showTlit&&v.tl&&<div style={{fontFamily:"'Cormorant Garamond',serif",fontStyle:"italic",fontSize:13.5,color:T.g,marginBottom:7,lineHeight:1.7,opacity:.85}}>{v.tl}</div>}
        {tr&&<div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:13.5,lineHeight:1.8,color:T.trColor,marginBottom:lang2?6:12}}>{lang2&&<span style={{fontSize:8.5,color:T.gd,fontWeight:600}}>{lang.f} </span>}{tr}</div>}
        {tr2&&<div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:13.5,lineHeight:1.8,color:T.trColor,marginBottom:12,paddingTop:6,borderTop:`1px dashed ${T.bd}`,opacity:.8}}><span style={{fontSize:8.5,color:DARK.el,fontWeight:600}}>{lang2?.f} </span>{tr2}</div>}
        <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
          <button onClick={()=>playV(v)} style={{width:32,height:32,borderRadius:"50%",border:"none",background:`linear-gradient(135deg,${DARK.em},${DARK.el})`,color:"white",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>{isP?IC.pause:IC.play}</button>
          <button onClick={()=>setBm(p=>p.includes(k)?p.filter(b=>b!==k):[...p,k])} style={btn(isB)}>{IC.bm}</button>
          <button onClick={()=>{setEditingNote(editingNote===k?null:k);setNoteText(journal[k]||"")}} style={btn(editingNote===k||hasN)}>{IC.pen}</button>
          <button onClick={()=>navigator.clipboard?.writeText(`${v.plain}\n${tr}\n— ${surah.e} ${v.num}`)} style={btn(false)}>Copy</button>
        </div>
        {isP&&<div style={{marginTop:8,padding:"5px 9px",background:`${DARK.em}11`,borderRadius:5,fontSize:10.5,color:DARK.el,display:"flex",alignItems:"center",gap:5}}>{IC.hp} {rec.f} {rec.n}<span style={{marginLeft:"auto",fontSize:9.5,color:T.tx3}}>{ft(prog)}/{ft(dur)}</span></div>}
        {editingNote===k&&<div style={{marginTop:10,padding:10,background:`${T.g}08`,border:`1px solid ${T.g}1A`,borderRadius:8}}>
          <textarea value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Your reflection..." style={{width:"100%",minHeight:70,padding:8,background:T.bg2,border:`1px solid ${T.bd}`,borderRadius:6,color:T.tx,fontFamily:"'Cormorant Garamond'",fontSize:13,outline:"none",resize:"vertical",lineHeight:1.7}}/>
          <div style={{display:"flex",gap:5,marginTop:6}}><button onClick={()=>saveNote(k)} style={{...btn(true),background:DARK.em,color:"white",borderColor:DARK.em}}>Save</button><button onClick={()=>{setEditingNote(null)}} style={btn(false)}>Cancel</button></div>
        </div>}
        {hasN&&editingNote!==k&&<div style={{marginTop:8,padding:8,background:`${T.g}06`,border:`1px solid ${T.g}12`,borderRadius:6}}>
          <div style={{fontFamily:"'Cormorant Garamond'",fontSize:12,color:T.tx2,lineHeight:1.7,fontStyle:"italic"}}>📝 {journal[k]}</div></div>}
      </div>)})}
      </div>}
      {!ld&&vrs.length>0&&<div style={{display:"flex",justifyContent:"space-between",marginTop:18,gap:7}}>
        {surah.n>1&&<button onClick={()=>openSurah(SU[surah.n-2])} style={{...btn(false),flex:1,justifyContent:"center",padding:9}}>{IC.left} {SU[surah.n-2].e}</button>}
        {surah.n<114&&<button onClick={()=>openSurah(SU[surah.n])} style={{...btn(false),flex:1,justifyContent:"center",padding:9}}>{SU[surah.n].e} {IC.right}</button>}
      </div>}
    </div>}

    {/* ═══ EXPLORE ═══ */}
    {tab==="explore"&&!surah&&<div className="fi">
      <div style={{...crd,borderRadius:16,padding:24,marginBottom:18,textAlign:"center"}}>
        <div style={{fontSize:24,marginBottom:4}}>{IC.sparkle}</div>
        <h2 style={{fontFamily:"'Cormorant Garamond'",fontSize:22,color:T.g,marginBottom:4}}>Search the Quran</h2>
        <p style={{fontSize:12,color:T.tx3}}>Finds ayat containing your word in the Saheeh International English translation</p>
      </div>
      <form onSubmit={e=>{e.preventDefault();searchVerses(searchQ)}} style={{display:"flex",gap:7,marginBottom:18}}>
        <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} aria-label="Word to search for" placeholder="e.g. patience, mercy, gratitude" style={{flex:1,minWidth:0,padding:"12px 14px",background:T.cardBg,border:`1px solid ${T.bd}`,borderRadius:11,color:T.tx,fontFamily:"'Manrope'",fontSize:12.5,outline:"none"}}/>
        <button type="submit" disabled={searchLd} style={{padding:"0 18px",borderRadius:11,border:"none",background:`linear-gradient(135deg,${DARK.em},${DARK.el})`,color:"white",cursor:"pointer",fontFamily:"'Manrope'",fontSize:11,fontWeight:600,opacity:searchLd?.6:1}}>{searchLd?"...":"Find"}</button>
      </form>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(150px,45%),1fr))",gap:7,marginBottom:18}}>
        {THEMES.map(t=><button key={t.id} onClick={()=>{setSearchQ(t.word);searchVerses(t.word)}} style={{...crd,padding:12,cursor:"pointer",textAlign:"center",fontFamily:"'Manrope'"}}><div style={{fontSize:20,marginBottom:3}}>{t.icon}</div><div style={{fontSize:10.5,fontWeight:600,color:T.tx}}>{t.name}</div></button>)}
      </div>
      <div aria-live="polite">
        {searchErr&&<p style={{textAlign:"center",padding:18,fontSize:13,color:T.tx2}}>Search isn't available right now. Please check your connection and try again.</p>}
        {searchRes&&searchRes.items.length===0&&<p style={{textAlign:"center",padding:18,fontSize:13,color:T.tx2}}>No ayat found with "{searchRes.word}". Try a single English word.</p>}
        {searchRes&&searchRes.items.length>0&&<p style={{fontSize:12,color:T.tx3,marginBottom:10}}>{searchRes.count} ayat contain "{searchRes.word}"{searchRes.count>searchRes.items.length?`. Showing the first ${searchRes.items.length}.`:""}</p>}
        {searchRes&&searchRes.items.map(r=><div key={r.number} onClick={()=>openSurah(SU[r.surah.number-1])} style={{...crd,marginBottom:7,padding:14,cursor:"pointer"}}><div style={{fontSize:11,color:T.g,fontWeight:600,marginBottom:4}}>{SU[r.surah.number-1]?.e} {r.surah.number}:{r.numberInSurah}</div><div style={{fontFamily:"'Cormorant Garamond'",fontSize:14,color:T.tx,lineHeight:1.7}}>{r.text}</div></div>)}
      </div>
    </div>}

    {/* ═══ MOOD ═══ */}
    {tab==="mood"&&<div className="fi">
      {!moodMode?<div>
        <div style={{...crd,borderRadius:16,padding:24,marginBottom:18,textAlign:"center"}}><div style={{fontSize:24,marginBottom:4}}>{IC.heart}</div><h2 style={{fontFamily:"'Cormorant Garamond'",fontSize:22,color:T.g}}>Mood-Based Healing</h2><p style={{fontSize:11,color:T.tx3,marginTop:4}}>Curated Quran verses for your emotional state</p></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(160px,45%),1fr))",gap:8}}>
          {Object.entries(MOODS).map(([k,m])=><div key={k} onClick={()=>loadMood(k)} style={{...crd,padding:16,cursor:"pointer",textAlign:"center"}}><div style={{fontSize:28,marginBottom:4}}>{m.emoji}</div><div style={{fontSize:12,fontWeight:700,color:T.tx}}>{m.label}</div><div style={{fontSize:10,color:T.tx3,marginTop:3,lineHeight:1.4}}>{m.desc}</div></div>)}
        </div>
      </div>:<div>
        <button onClick={()=>setMoodMode(null)} style={{...btn(false),marginBottom:14}}>{IC.left} All Moods</button>
        <div style={{...crd,borderRadius:16,padding:22,marginBottom:18,textAlign:"center"}}><div style={{fontSize:36,marginBottom:6}}>{MOODS[moodMode].emoji}</div><h2 style={{fontFamily:"'Cormorant Garamond'",fontSize:20,color:T.g}}>{MOODS[moodMode].label}</h2><p style={{fontFamily:"'Cormorant Garamond'",fontSize:14,fontStyle:"italic",color:T.tx2,marginTop:4}}>"{MOODS[moodMode].desc}"</p></div>
        {moodLd?<div style={{textAlign:"center",padding:36,color:T.tx3}}><div style={{width:22,height:22,border:`3px solid ${T.bd}`,borderTopColor:MOODS[moodMode].color,borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 6px"}}/>Loading...</div>:
        moodVerses.map((mv,i)=><div key={i} style={{...crd,marginBottom:8,padding:16}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:10.5,color:T.g,fontWeight:600}}>{mv.ref}</span><button onClick={()=>playV({num:mv.num},MOODS[moodMode].reciter,mv.sn)} style={{width:28,height:28,borderRadius:"50%",border:"none",background:`linear-gradient(135deg,${DARK.em},${DARK.el})`,color:"white",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>{IC.play}</button></div>
          <div lang="ar" style={{fontFamily:QURAN_FONT,fontSize:26,lineHeight:2.2,direction:"rtl",textAlign:"right",color:T.arabicColor,marginBottom:8}}>{mv.ar}</div>
          <div style={{fontFamily:"'Cormorant Garamond'",fontSize:13,lineHeight:1.7,color:T.trColor}}>{mv.tr}</div>
        </div>)}
      </div>}
    </div>}

    {/* ═══ HIFZ ═══ */}
    {tab==="hifz"&&!surah&&<div className="fi">
      <div style={{...crd,borderRadius:16,padding:24,marginBottom:18,textAlign:"center"}}><div style={{fontSize:24,marginBottom:4}}>{IC.brain}</div><h2 style={{fontFamily:"'Cormorant Garamond'",fontSize:22,color:T.g,marginBottom:4}}>Smart Memorization</h2><p style={{fontSize:11,color:T.tx3}}>Tap words to hide them · Test yourself</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(190px,100%),1fr))",gap:7}}>
        {SU.filter(s=>s.j===30).map(s=><div key={s.n} onClick={()=>{setHifzMode(true);openSurah(s)}} style={{...crd,padding:12,cursor:"pointer",display:"flex",alignItems:"center",gap:9}}>
          <div style={{width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",background:`linear-gradient(135deg,${DARK.ed},${DARK.em})`,color:DARK.gl,borderRadius:7,fontFamily:"'Amiri Quran'",fontSize:12,fontWeight:700,flexShrink:0}}>{s.n}</div>
          <div><div style={{fontFamily:"'Noto Naskh Arabic',serif",fontSize:14,color:T.g}}>{s.a}</div><div style={{fontSize:10.5,color:T.tx2}}>{s.e} · {s.v} ayat</div></div>
        </div>)}
      </div>
    </div>}

    {/* ═══ ASK (paused until answers come from verified, scholar-reviewed sources) ═══ */}
    {tab==="chat"&&!surah&&<div className="fi" style={{maxWidth:640,margin:"0 auto"}}>
      <div style={{...crd,borderRadius:16,padding:28,textAlign:"center"}}>
        <h2 style={{fontFamily:"'Cormorant Garamond'",fontSize:24,color:T.g,marginBottom:10}}>Questions are paused</h2>
        <p style={{fontSize:14,color:T.tx2,lineHeight:1.8,marginBottom:10}}>We are rebuilding this feature so that every answer comes from a verified source and is checked by scholars.</p>
        <p style={{fontSize:14,color:T.tx2,lineHeight:1.8,marginBottom:18}}>Until then, please take questions about Islam to a qualified scholar or your local imam.</p>
        <button onClick={()=>setTab("explore")} style={{...btn(true),fontSize:13,padding:"10px 18px"}}>Search the Quran</button>
      </div>
    </div>}

    </main>

    {/* Audio Bar */}
    {playing&&<div style={{position:"fixed",bottom:0,left:0,right:0,background:isDark?"rgba(5,8,13,.96)":"rgba(247,244,238,.96)",borderTop:`1px solid ${T.bd}`,padding:"7px 14px",display:"flex",alignItems:"center",gap:9,zIndex:200,backdropFilter:"blur(18px)"}}>
      <button onClick={stopA} style={{width:30,height:30,borderRadius:"50%",border:"none",background:`linear-gradient(135deg,${DARK.em},${DARK.el})`,color:"white",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>{IC.pause}</button>
      <div style={{flex:"0 1 auto",minWidth:0}}><div style={{fontSize:11.5,fontWeight:500,color:T.tx,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{SU[playing.split(":")[0]-1]?.e} — {playing.split(":")[1]}</div><div style={{fontSize:9.5,color:T.tx3}}>{rec.f} {rec.n}</div></div>
      <span style={{fontSize:9.5,color:T.tx3,minWidth:30,textAlign:"center"}}>{ft(prog)}</span>
      <div onClick={e=>{if(!audio||!dur)return;const r=e.currentTarget.getBoundingClientRect();audio.currentTime=(e.clientX-r.left)/r.width*dur}} style={{flex:2,height:3,background:T.bd,borderRadius:2,overflow:"hidden",cursor:"pointer"}}><div style={{height:"100%",background:`linear-gradient(90deg,${DARK.em},${DARK.g})`,borderRadius:2,width:`${dur?prog/dur*100:0}%`}}/></div>
      <span style={{fontSize:9.5,color:T.tx3,minWidth:30,textAlign:"center"}}>{ft(dur)}</span>
      <button onClick={stopA} style={{background:"none",border:"none",color:T.tx3,cursor:"pointer"}}>{IC.x}</button>
    </div>}
  </div>);
}

