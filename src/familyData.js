// The family of the Prophet Muhammad ﷺ. Names only: no one here is ever drawn.
// Every entry names its sources. Where scholars differ, the entry says so instead of choosing for the reader.
// TO BE REVIEWED BY A SCHOLAR before it is opened to everyone.
//
// Sources: B = Sahih al-Bukhari, M = Sahih Muslim, D = Sunan Abi Dawud, T = Jami' at-Tirmidhi, Q = Quran, anything else is a book title.
// {2} in a date means 2 AH, and the page adds the CE years it covers. {2:624} gives the exact CE year where the month is known.

const IH = "Ibn Hisham, As-Sirah an-Nabawiyyah", ZAD = "Ibn al-Qayyim, Zad al-Ma'ad 1/103–114", DH = "Adh-Dhahabi, Siyar A'lam an-Nubala 1/143–145", SAD = "Ibn Sa'd, At-Tabaqat al-Kubra", BL = "Sahih al-Bukhari, chapter before hadith 3851";

export const GROUPS = {
  heart: { name: "The Prophet", color: "#0B1A52" },
  fore: { name: "Forefathers", color: "#1F4FA8" },
  parent: { name: "Parents", color: "#0B6E75" },
  kin: { name: "Uncles and aunts", color: "#2C6B3F" },
  wife: { name: "Wives", color: "#8A2A4A" },
  child: { name: "Children", color: "#A4570B" },
  grand: { name: "Grandchildren", color: "#6A3FA0" },
  inlaw: { name: "Sons-in-law", color: "#4A5670" },
};

// r = the prayer said after the name: her / him / both / peace (for prophets) / prophet (ﷺ)
const P = {};
const add = (group, list) => list.forEach(([id, ar, en, rel, x]) => { P[id] = { id, group, ar: ar.split("|"), en, rel, facts: [], src: [], ...x }; });

add("heart", [["muhammad", "محمد", "Muhammad", "The Messenger of Allah", {
  r: "prophet", tag: "Messenger of Allah",
  dates: "Born in Makkah in the Year of the Elephant, about 570 or 571 CE. Passed away in Madinah, {11:632}, aged 63.",
  facts: [
    "Muhammad, son of Abdullah, son of Abdul-Muttalib, son of Hashim, of the tribe of Quraysh.",
    "He was born on a Monday. His father had already passed away, and Allah reminds him in the Quran that He found him an orphan and gave him refuge.",
    "Revelation came to him at forty. He called people to Allah for thirteen years in Makkah and ten in Madinah.",
    "Allah chose Quraysh from Kinanah, Banu Hashim from Quraysh, and him from Banu Hashim.",
  ], src: ["B 3851", "B 4466", "M 1162e", "M 2276", "Q 93:6", "Q 33:40", IH] }]]);

add("fore", [
  ["ibrahim", "إبراهيم", "Ibrahim", "Forefather, and the friend of Allah", { r: "peace", tag: "Prophet",
    facts: ["He settled Hajar and their baby Isma'il in the empty valley of Makkah, trusting his Lord.", "He raised the foundations of the Kaaba with Isma'il, and they prayed that Allah would send a messenger from among their descendants."],
    src: ["Q 2:127", "Q 2:129", "Q 14:37", "Q 4:125", "B 3364"] }],
  ["hajar", "هاجر", "Hajar", "Mother of Isma'il", { tag: "His mother",
    facts: ["Left in the valley with her baby, she asked Ibrahim whether Allah had commanded it. He said yes, and she answered that Allah would not let them be lost.", "She ran between Safa and Marwah looking for help, and the water of Zamzam came. Pilgrims still walk her path."], src: ["B 3364"] }],
  ["ismail", "إسماعيل", "Isma'il", "Forefather of the Prophet ﷺ", { r: "peace", tag: "Prophet",
    facts: ["He grew up in Makkah beside Zamzam and learned Arabic from the tribe of Jurhum.", "He helped his father Ibrahim build the Kaaba. The Quran calls him true to his promise, a messenger and a prophet."], src: ["Q 19:54", "Q 2:127", "B 3364"] }],
  ["adnan", "عدنان", "Adnan", "21st forefather", { tag: "Last agreed name", facts: ["The line from the Prophet ﷺ back to Adnan is agreed upon.", "All agree that Adnan came from Isma'il. The names between them are not agreed, so Noor does not list them."], src: [BL, DH] }],
  ["maadd", "معد", "Ma'add", "20th forefather", { src: [BL, IH] }],
  ["nizar", "نزار", "Nizar", "19th forefather", { src: [BL, IH] }],
  ["mudar", "مضر", "Mudar", "18th forefather", { facts: ["The line of Maymunah and of Zaynab bint Khuzaymah, both of Banu Hilal, meets the Prophet's ﷺ line here."], src: [BL, IH] }],
  ["ilyas", "إلياس", "Ilyas", "17th forefather", { src: [BL, IH] }],
  ["mudrikah", "مدركة", "Mudrikah", "16th forefather", { facts: ["Mudrikah is the name he was known by. His given name is reported as Amir, or Amr."], src: [BL, IH] }],
  ["khuzaymah", "خزيمة", "Khuzaymah", "15th forefather", { facts: ["Banu Asad, the tribe of Zaynab bint Jahsh, also come from him."], src: [BL, IH] }],
  ["kinanah", "كنانة", "Kinanah", "14th forefather", { tag: "Chosen by Allah", facts: ["The Prophet ﷺ said that Allah chose Kinanah from the children of Isma'il, then Quraysh from Kinanah."], src: ["M 2276", BL] }],
  ["nadr", "النضر", "An-Nadr", "13th forefather", { facts: ["Some scholars say that Quraysh are his descendants. Others say they are the descendants of his grandson Fihr."], src: [BL, IH] }],
  ["malik", "مالك", "Malik", "12th forefather", { src: [BL, IH] }],
  ["fihr", "فهر", "Fihr", "11th forefather", { tag: "Quraysh", facts: ["Many scholars say the tribe of Quraysh begins with him."], src: [BL, IH] }],
  ["ghalib", "غالب", "Ghalib", "10th forefather", { src: [BL, IH] }],
  ["luayy", "لؤي", "Lu'ayy", "9th forefather", { facts: ["The line of Sawdah bint Zam'ah meets the Prophet's ﷺ line here."], src: [BL, IH] }],
  ["kab", "كعب", "Ka'b", "8th forefather", { facts: ["The line of Umar ibn al-Khattab, and so of his daughter Hafsah, meets the Prophet's ﷺ line here."], src: [BL, IH] }],
  ["murrah", "مرة", "Murrah", "7th forefather", { facts: ["The line of Abu Bakr, and so of his daughter Aisha, meets the Prophet's ﷺ line here. So does the line of Umm Salamah."], src: [BL, IH] }],
  ["kilab", "كلاب", "Kilab", "6th forefather", { tag: "Both lines meet", facts: ["His father's family and his mother's family meet here. Kilab had two sons: Qusayy, forefather of Abdullah, and Zuhrah, forefather of Aminah."], src: [BL, IH] }],
  ["qusayy", "قصي", "Qusayy", "5th forefather", { facts: ["His given name was Zayd. He gathered the scattered families of Quraysh in Makkah, looked after the Kaaba, and built Dar an-Nadwah, their house of council.", "The line of Khadijah meets the Prophet's ﷺ line here."], src: [BL, IH] }],
  ["abdmanaf", "عبد|مناف", "Abd Manaf", "4th forefather", { rel: "Great-great-grandfather", facts: ["His given name was al-Mughirah.", "The lines of Umm Habibah, Uthman and Abu al-As meet the Prophet's ﷺ line here."], src: [BL, IH] }],
  ["hashim", "هاشم", "Hashim", "Great-grandfather", { tag: "Great-grandfather", facts: ["His given name was Amr. He was called Hashim, the one who breaks bread, because he crumbled bread into broth to feed the pilgrims.", "He is remembered for beginning the winter and summer trade journeys of Quraysh, which the Quran mentions.", "He died in Gaza. His descendants are Banu Hashim."], src: [IH, "Q 106:1", "M 2276"] }],
  ["zuhrah", "زهرة", "Zuhrah", "Forefather on his mother's side", { tag: "Mother's side", facts: ["Son of Kilab and brother of Qusayy. His descendants are Banu Zuhrah, the family of Aminah."], src: [IH] }],
  ["manafz", "عبد|مناف", "Abd Manaf of Zuhrah", "Great-grandfather on his mother's side", { short: "Abd Manaf", tag: "Mother's side", facts: ["He shares his name with Abd Manaf son of Qusayy, but they are two different men."], src: [IH] }],
]);

add("parent", [
  ["abdullah", "عبد|الله", "Abdullah", "His father", { tag: "Father", dates: "Died in Yathrib, later called Madinah, before the Prophet ﷺ was born.",
    facts: ["He was returning from a trade journey when he fell ill. Aminah was carrying their child.", "Most scholars of the Seerah hold that he died before the birth. A few say shortly after."], src: [IH, ZAD] }],
  ["aminah", "آمنة", "Aminah", "His mother", { tag: "Mother", dates: "Died at al-Abwa, between Makkah and Madinah, when he was about six.",
    facts: ["Aminah, daughter of Wahb, of Banu Zuhrah, a family of Quraysh.", "She was travelling home with him after visiting relatives in Yathrib.", "Many years later the Prophet ﷺ visited her grave. He wept, and those around him wept."], src: ["M 976b", IH] }],
  ["abdulmuttalib", "عبد|المطلب", "Abdul-Muttalib", "His grandfather", { tag: "Grandfather", dates: "Died when the Prophet ﷺ was about eight.",
    facts: ["His given name was Shaybah. He dug the well of Zamzam again after it had been lost.", "He was the leader of Makkah when Abrahah came with the elephant.", "He cared for his orphaned grandson after Aminah died."], src: [IH] }],
  ["fatimaamr", "فاطمة", "Fatimah bint Amr", "His grandmother", { short: "Fatimah", tag: "Grandmother", facts: ["She was of Banu Makhzum, a family of Quraysh.", "Mother of Abdullah, Abu Talib and az-Zubayr, and of all the aunts except Safiyyah."], src: [IH] }],
  ["wahb", "وهب", "Wahb", "His mother's father", { tag: "Mother's father", facts: ["Wahb, son of Abd Manaf, was the leader of Banu Zuhrah."], src: [IH] }],
]);

add("kin", [
  ["hamzah", "حمزة", "Hamzah", "Uncle, and brother through nursing", { r: "him", tag: "d. 3 AH", dates: "Killed at Uhud, {3:625}.", facts: ["He and the Prophet ﷺ were nursed by the same woman, so he was his uncle and his foster brother.", "He accepted Islam in Makkah and fought at Badr. He is known as the Lion of Allah."], src: ["B 5100", "B 4072", IH] }],
  ["abbas", "العباس", "Al-Abbas", "Uncle", { r: "him", tag: "d. about 32 AH", dates: "Died in Madinah, about {32}.", facts: ["One of the two uncles who accepted Islam. The other is Hamzah.", "Umar used to ask him to pray for rain, as the uncle of the Prophet ﷺ.", "Father of Abdullah ibn Abbas, the great scholar of the Quran."], src: ["B 1010", "M 1775a", SAD] }],
  ["abutalib", "أبو|طالب", "Abu Talib", "Uncle who raised him", { tag: "Raised him", dates: "Died in Makkah, about three years before the Hijrah.", facts: ["He took in the Prophet ﷺ after Abdul-Muttalib died, and later protected him from Quraysh.", "The Prophet ﷺ invited him to Islam until his last moments, but he did not accept it.", "Father of Ali and Ja'far."], src: ["B 3884", "B 3883", IH] }],
  ["zubayr", "الزبير", "Az-Zubayr", "Uncle", { tag: "Before Islam", dates: "Died before the Prophet ﷺ received revelation.", facts: ["He called Quraysh to the Pact of al-Fudul, a promise to stand with anyone who was wronged in Makkah."], src: [IH, SAD] }],
  ["harith", "الحارث", "Al-Harith", "Uncle", { tag: "The eldest", dates: "Died before Islam.", facts: ["The eldest son of Abdul-Muttalib. He helped his father dig Zamzam.", "His son Abu Sufyan ibn al-Harith accepted Islam and held firm beside the Prophet ﷺ at Hunayn."], src: ["M 1775a", IH] }],
  ["hajl", "حجل", "Hajl", "Uncle", { tag: "Before Islam", dates: "Died before Islam.", facts: ["Hajl was his nickname. His given name is reported as al-Mughirah."], src: [IH] }],
  ["muqawwim", "المقوم", "Al-Muqawwim", "Uncle", { tag: "Before Islam", dates: "Died before Islam.", src: [IH] }],
  ["dirar", "ضرار", "Dirar", "Uncle", { tag: "Before Islam", dates: "Died before Islam.", src: [IH] }],
  ["abulahab", "أبو|لهب", "Abu Lahab", "Uncle who opposed him", { tag: "d. 2 AH", dates: "Died in Makkah shortly after Badr, {2:624}.", facts: ["His given name was Abd al-Uzza.", "When the Prophet ﷺ called his family to Islam from Mount Safa, he mocked him. Surah Al-Masad was revealed about him."], src: ["B 4770", "Q 111:1", IH] }],
  ["safiyyahaunt", "صفية", "Safiyyah", "Aunt", { r: "her", tag: "d. 20 AH", dates: "Died in Madinah, {20}.", facts: ["Full sister of Hamzah. She accepted Islam and migrated to Madinah.", "Mother of az-Zubayr ibn al-Awwam, whom the Prophet ﷺ called his disciple.", "The Prophet ﷺ called to her by name when he warned his family."], src: ["B 2753", "B 3719", SAD] }],
  ["ummhakim", "أم|حكيم", "Umm Hakim", "Aunt", { tag: "Aunt", facts: ["Known as al-Bayda. She is reported to be the twin of Abdullah, the Prophet's ﷺ father.", "Grandmother of Uthman ibn Affan through his mother."], src: [IH, SAD] }],
  ["atikah", "عاتكة", "Atikah", "Aunt", { tag: "Aunt", facts: ["Before Badr she told of a dream that warned Quraysh of their loss.", "Scholars differ on whether she accepted Islam."], src: [IH, ZAD] }],
  ["umaymah", "أميمة", "Umaymah", "Aunt", { tag: "Aunt", facts: ["Mother of Zaynab bint Jahsh, who married the Prophet ﷺ."], src: [IH, SAD] }],
  ["arwa", "أروى", "Arwa", "Aunt", { tag: "Aunt", facts: ["Mother of Tulayb ibn Umayr, one of the early Muslims.", "Scholars differ on whether she accepted Islam."], src: [IH, ZAD] }],
  ["barrah", "برة", "Barrah", "Aunt", { tag: "Aunt", facts: ["Mother of Abu Salamah, the first husband of Umm Salamah."], src: [IH, SAD] }],
]);

const MOTHERS = "Q 33:6";
add("wife", [
  ["khadijah", "خديجة", "Khadijah", "First wife", { r: "her", tag: "First wife", meets: "qusayy", full: "Khadijah bint Khuwaylid", dates: "Married when he was about 25. Died in Makkah about three years before the Hijrah.",
    facts: ["The first to believe in him. When revelation came, she comforted him and took him to Waraqah.", "Mother of all his children except Ibrahim. He married no one else while she lived.", "Jibril brought her greetings from her Lord, and the good news of a palace in Paradise."], src: ["B 3", "B 3820", "B 3818", "B 3896", MOTHERS, ZAD] }],
  ["sawdah", "سودة", "Sawdah", "Wife", { r: "her", tag: "d. 54 AH", meets: "luayy", full: "Sawdah bint Zam'ah", dates: "Married in Makkah in the tenth year of prophethood, after Khadijah died. Died {54}; some say earlier, in the time of Umar.",
    facts: ["Widow of as-Sakran ibn Amr, an early Muslim.", "Aisha said there was no woman she would rather have been like."], src: ["M 1463a", "B 2593", MOTHERS, ZAD] }],
  ["aisha", "عائشة", "Aisha", "Wife, daughter of Abu Bakr", { r: "her", tag: "d. 57 or 58 AH", meets: "murrah", full: "Aisha bint Abi Bakr", dates: "Marriage contract in Makkah, before the Hijrah; joined his home in Madinah. Died {57} or {58}.",
    facts: ["Asked who was most beloved to him, he answered: Aisha.", "Allah declared her innocence in Surah An-Nur.", "One of the greatest scholars among the Companions. He passed away in her home."], src: ["B 3662", "B 4750", "Q 24:11", "B 4449", MOTHERS] }],
  ["hafsah", "حفصة", "Hafsah", "Wife, daughter of Umar", { r: "her", tag: "d. 45 AH", meets: "kab", full: "Hafsah bint Umar", dates: "Married {3}; some say {2}. Died {45}, as commonly reported; some say {41}.",
    facts: ["Widow of Khunays ibn Hudhafah, who fought at Badr.", "The first collected copy of the Quran was kept with her after the death of Umar."], src: ["B 4005", "B 4986", MOTHERS, ZAD] }],
  ["zaynabkh", "زينب", "Zaynab bint Khuzaymah", "Wife", { r: "her", short: "Zaynab", tag: "bint Khuzaymah", died: "d. 4 AH", meets: "mudar", full: "Zaynab bint Khuzaymah", dates: "Married {3} or {4}. Died a few months later, {4}.",
    facts: ["Called Umm al-Masakin, mother of the poor, for her generosity.", "She and Khadijah are the two wives who died in his lifetime."], src: [ZAD, IH, MOTHERS] }],
  ["ummsalamah", "أم|سلمة", "Umm Salamah", "Wife", { r: "her", tag: "d. 59 to 62 AH", meets: "murrah", full: "Umm Salamah, Hind bint Abi Umayyah", dates: "Married {4}. Scholars differ on the year of her death, between {59} and {62}.",
    facts: ["Widow of Abu Salamah. She prayed the words the Prophet ﷺ taught for loss, and Allah gave her better than she had hoped.", "Her wise advice at Hudaybiyah moved the Companions to follow his lead."], src: ["M 918a", "B 2731", MOTHERS, ZAD] }],
  ["zaynabj", "زينب", "Zaynab bint Jahsh", "Wife, and his cousin", { r: "her", short: "Zaynab", tag: "bint Jahsh", died: "d. 20 AH", meets: "khuzaymah", full: "Zaynab bint Jahsh", dates: "Married {5}; some say {3}. Died {20}, the first of his wives to die after him.",
    facts: ["Daughter of his aunt Umaymah. Allah gave her in marriage to him in the Quran.", "He said the wife with the longest hand would join him first. It was Zaynab, who worked with her hands and gave charity."], src: ["Q 33:37", "B 7420", "M 2452", MOTHERS] }],
  ["juwayriyah", "جويرية", "Juwayriyah", "Wife", { r: "her", tag: "d. 50 or 56 AH", full: "Juwayriyah bint al-Harith", dates: "Married {5} or {6}. Died {50} or {56}; reports differ.",
    facts: ["Daughter of the chief of Banu al-Mustaliq.", "When he married her, the Companions set free the captives of her tribe. Aisha knew of no woman who brought more blessing to her people.", "He taught her words of praise that outweigh a morning of remembrance."], src: ["D 3931", "M 2726a", MOTHERS] }],
  ["ummhabibah", "أم|حبيبة", "Umm Habibah", "Wife, daughter of Abu Sufyan", { r: "her", tag: "d. 44 AH", meets: "abdmanaf", full: "Umm Habibah, Ramlah bint Abi Sufyan", dates: "Married while in Abyssinia; joined him in Madinah {7}. Died {44}.",
    facts: ["An early Muslim who migrated to Abyssinia and was widowed there.", "The Negus arranged her marriage to the Prophet ﷺ and gave her dowry.", "She never left the twelve daily voluntary rak'ahs after hearing their reward."], src: ["D 2107", "M 728a", MOTHERS, ZAD] }],
  ["safiyyah", "صفية", "Safiyyah", "Wife", { r: "her", tag: "d. 50 or 52 AH", full: "Safiyyah bint Huyayy", dates: "Married after Khaybar, {7:628}. Died {50} or {52}; reports differ.",
    facts: ["He set her free, and her freedom was her dowry.", "She came from the family of the prophet Harun. The Prophet ﷺ told her: you are the daughter of a prophet, your uncle was a prophet, and you are married to a prophet."], src: ["B 371", "T 3894", MOTHERS, ZAD] }],
  ["maymunah", "ميمونة", "Maymunah", "Wife, the last he married", { r: "her", tag: "d. 51 AH", meets: "mudar", full: "Maymunah bint al-Harith", dates: "Married {7:629}, around the make-up Umrah. Died at Sarif, near Makkah, {51}, the year Ibn Hajar held to be correct; others give later years.",
    facts: ["Aunt of Abdullah ibn Abbas and Khalid ibn al-Walid.", "She died at Sarif, the same place where her marriage began."], src: ["M 1411", "B 4258", MOTHERS, ZAD, "Ibn Hajar, Al-Isabah"] }],
  ["mariyah", "مارية", "Mariyah", "Mother of his son Ibrahim", { r: "her", tag: "From Egypt", full: "Mariyah al-Qibtiyyah", dates: "Came to Madinah about {7}. Died {16}.",
    facts: ["She came from Egypt, sent by its ruler al-Muqawqis.", "Most scholars count her separately from the eleven wives."], src: [ZAD, SAD] }],
]);

add("child", [
  ["qasim", "القاسم", "Al-Qasim", "Son", { r: "him", tag: "Died young", dates: "Born in Makkah before revelation. Died in early childhood; reports differ on his exact age.", facts: ["His first child. The Prophet ﷺ was called Abu al-Qasim, father of al-Qasim."], src: [ZAD, IH] }],
  ["zaynab", "زينب", "Zaynab", "Eldest daughter", { r: "her", tag: "d. 8 AH", dates: "Died in Madinah, {8}.", facts: ["Married to her cousin Abu al-As ibn ar-Rabi. They had Ali and Umamah.", "She migrated to Madinah before her husband accepted Islam."], src: ["B 3729", "B 516", ZAD] }],
  ["ruqayyah", "رقية", "Ruqayyah", "Daughter", { r: "her", tag: "d. 2 AH", dates: "Died in Madinah during the days of Badr, {2:624}.", facts: ["Married to Uthman. They migrated to Abyssinia, and later to Madinah.", "Uthman stayed behind from Badr to care for her, and the Prophet ﷺ gave him the reward and share of one who was there."], src: ["B 3130", "B 3698", ZAD] }],
  ["ummkulthum", "أم|كلثوم", "Umm Kulthum", "Daughter", { r: "her", tag: "d. 9 AH", dates: "Married {3}. Died in Madinah, {9}.", facts: ["Married to Uthman after her sister Ruqayyah died. He is called Dhun-Nurayn, the one with two lights.", "Anas saw the Prophet ﷺ in tears beside the grave of one of his daughters. Scholars say it was hers."], src: ["B 1285", ZAD] }],
  ["fatimah", "فاطمة", "Fatimah", "Youngest daughter", { r: "her", tag: "d. 11 AH", dates: "Married Ali between Badr and Uhud, {2} or {3}. Died {11:632}, six months after her father.", facts: ["Her walk was like his walk. He would welcome her and seat her beside him.", "He told her she would be the chief of the women of Paradise, and the first of his family to follow him.", "The only one of his children who outlived him."], src: ["B 3623", "B 3624", "B 3093", "B 4433", ZAD] }],
  ["abdullahson", "عبد|الله", "Abdullah", "Son", { r: "him", tag: "Died young", dates: "Born and died in Makkah.", facts: ["Also called at-Tayyib and at-Tahir, the good and the pure.", "Son of Khadijah."], src: [ZAD] }],
  ["ibrahimson", "إبراهيم", "Ibrahim", "Youngest son", { r: "him", tag: "d. 10 AH", dates: "Born in Madinah, {8}. Died {10:632}, a little over a year old.", facts: ["Son of Mariyah. The Prophet ﷺ named him after his forefather Ibrahim.", "He held him, kissed him and wept as he died, and said that the eyes shed tears and the heart grieves, but we say only what pleases our Lord."], src: ["B 1303", "M 2315", ZAD] }],
]);

add("inlaw", [
  ["abualas", "أبو|العاص", "Abu al-As", "Husband of Zaynab", { r: "him", tag: "Son-in-law", meets: "abdmanaf", dates: "Died {12}.", facts: ["Son of ar-Rabi and nephew of Khadijah.", "The Prophet ﷺ praised him as a son-in-law who spoke the truth and kept his promises."], src: ["B 3729", SAD] }],
  ["uthman", "عثمان", "Uthman", "Husband of Ruqayyah, then Umm Kulthum", { r: "him", tag: "Third caliph", meets: "abdmanaf", dates: "Killed in Madinah, {35:656}.", facts: ["Uthman ibn Affan, the third caliph. He married two daughters of the Prophet ﷺ, one after the other."], src: ["B 3698", "B 3130", ZAD] }],
  ["ali", "علي", "Ali", "Husband of Fatimah, and his cousin", { r: "him", tag: "Fourth caliph", meets: "abdulmuttalib", dates: "Killed in Kufa, {40:661}.", facts: ["Son of Abu Talib, and raised in the Prophet's ﷺ own home.", "The fourth caliph. The Prophet ﷺ told him he was to him as Harun was to Musa, though there is no prophet after him."], src: ["B 3706", "B 4210", IH] }],
]);

add("grand", [
  ["aliz", "علي", "Ali", "Grandson, son of Zaynab", { r: "him", tag: "Grandson", facts: ["Reported to have died while still young."], src: [ZAD, SAD] }],
  ["umamah", "أمامة", "Umamah", "Granddaughter, daughter of Zaynab", { r: "her", tag: "Granddaughter", facts: ["The Prophet ﷺ prayed while carrying her. He set her down when he prostrated and lifted her when he stood.", "She later married Ali, after the death of Fatimah."], src: ["B 516", SAD] }],
  ["abdullahu", "عبد|الله", "Abdullah", "Grandson, son of Ruqayyah", { r: "him", tag: "Grandson", facts: ["Son of Uthman, born in Abyssinia. He died young."], src: [ZAD, SAD] }],
  ["hasan", "الحسن", "Al-Hasan", "Grandson, son of Fatimah", { r: "him", tag: "d. 49 or 50 AH", dates: "Born in Madinah, {3}. Died {49} or {50}.", facts: ["No one resembled the Prophet ﷺ more than al-Hasan.", "The Prophet ﷺ called him a sayyid, a leader, through whom Allah would make peace between two great groups of Muslims. It happened as he said."], src: ["B 3752", "B 2704", "B 3753", "T 3768"] }],
  ["husayn", "الحسين", "Al-Husayn", "Grandson, son of Fatimah", { r: "him", tag: "d. 61 AH", dates: "Born in Madinah, {4}. Killed at Karbala on 10 Muharram, {61:680}.", facts: ["The Prophet ﷺ called al-Hasan and al-Husayn his two sweet basils in this world.", "He said they are the leaders of the youth of Paradise."], src: ["B 3753", "T 3768", SAD] }],
  ["muhsin", "محسن", "Muhsin", "Grandson, son of Fatimah", { r: "him", tag: "Died in infancy", facts: ["Several historians mention him as a son who died as a baby. Their accounts of him differ."], src: [ZAD] }],
  ["zaynabali", "زينب", "Zaynab", "Granddaughter, daughter of Fatimah", { r: "her", tag: "Granddaughter", facts: ["She married Abdullah, the son of Ja'far ibn Abi Talib."], src: [SAD] }],
  ["ummkulthumali", "أم|كلثوم", "Umm Kulthum", "Granddaughter, daughter of Fatimah", { r: "her", tag: "Granddaughter", facts: ["She married Umar ibn al-Khattab while he was caliph."], src: ["B 2881", SAD] }],
]);

export const PEOPLE = P;

// Blood (parent, child), then marriages.
const LINE = ["adnan", "maadd", "nizar", "mudar", "ilyas", "mudrikah", "khuzaymah", "kinanah", "nadr", "malik", "fihr", "ghalib", "luayy", "kab", "murrah", "kilab", "qusayy", "abdmanaf", "hashim", "abdulmuttalib", "abdullah", "muhammad"];
const MOTHER = ["kilab", "zuhrah", "manafz", "wahb", "aminah", "muhammad"];
const ids = (g) => Object.values(P).filter((p) => p.group === g).map((p) => p.id);
const chain = (l) => l.slice(1).map((b, i) => [l[i], b]);
export const ORDER = ["hamzah", "abbas", "abutalib", "zubayr", "harith", "hajl", "muqawwim", "dirar", "abulahab"];
export const AUNTS = ids("kin").filter((i) => !ORDER.includes(i));
export const WIVES = ids("wife"), CHILDREN = ids("child");
export const TRUNK = LINE, MOTHERLINE = MOTHER;
export const BLOOD = [
  ["ibrahim", "ismail"], ["ismail", "adnan", "gap"], ...chain(LINE), ...chain(MOTHER),
  ...ids("kin").map((k) => ["abdulmuttalib", k]), ...CHILDREN.map((c) => ["muhammad", c]),
  ["zaynab", "aliz"], ["zaynab", "umamah"], ["ruqayyah", "abdullahu"], ...["hasan", "husayn", "muhsin", "zaynabali", "ummkulthumali"].map((c) => ["fatimah", c]),
];
export const MARRIED = [
  ...WIVES.map((w) => ["muhammad", w]), ["abdullah", "aminah"], ["abdulmuttalib", "fatimaamr"], ["ibrahim", "hajar"],
  ["zaynab", "abualas"], ["ruqayyah", "uthman"], ["ummkulthum", "uthman"], ["fatimah", "ali"],
];

// Close relatives shown as buttons on each card, beyond what the lines above already say.
export const ALSO = {
  muhammad: [["Father", "abdullah"], ["Mother", "aminah"], ["Grandfather", "abdulmuttalib"], ["First wife", "khadijah"], ["Daughter", "fatimah"]],
  hajar: [["Son", "ismail"]], ali: [["Father", "abutalib"]], abutalib: [["Son", "ali"]], umaymah: [["Daughter", "zaynabj"]], zaynabj: [["Mother", "umaymah"]],
  mariyah: [["Son", "ibrahimson"]], ibrahimson: [["Mother", "mariyah"]], khadijah: CHILDREN.filter((c) => c !== "ibrahimson").map((c) => ["Child", c]),
  umamah: [["Later married", "ali"]], ummhakim: [["Grandson", "uthman"]],
};
CHILDREN.filter((c) => c !== "ibrahimson").forEach((c) => { ALSO[c] = [["Mother", "khadijah"]]; });
[["zaynab", "abualas", ["aliz", "umamah"]], ["ruqayyah", "uthman", ["abdullahu"]], ["fatimah", "ali", ["hasan", "husayn", "muhsin", "zaynabali", "ummkulthumali"]]].forEach(([, dad, kids]) => kids.forEach((k) => {
  ALSO[k] = [["Father", dad], ...(ALSO[k] || [])]; ALSO[dad] = [...(ALSO[dad] || []), ["Child", k]];
}));

// A walk through his life, told through the people who were with him.
export const WALK = [
  { t: "Before he was born", at: ["abdullah", "aminah"], x: "Abdullah died on a journey while Aminah was carrying their child.", src: [IH] },
  { t: "An orphan is born", when: "Year of the Elephant", at: ["muhammad", "aminah", "abdulmuttalib"], x: "He was born in Makkah on a Monday. His grandfather Abdul-Muttalib named him Muhammad.", src: ["M 1162e", IH] },
  { t: "He loses his mother", when: "About six years old", at: ["muhammad", "aminah"], x: "On the way home from Yathrib, Aminah fell ill and died at al-Abwa.", src: [IH] },
  { t: "A grandfather, then an uncle", when: "About eight years old", at: ["abdulmuttalib", "abutalib"], x: "Abdul-Muttalib cared for him for two years. When he died, Abu Talib took the boy into his own home.", src: [IH] },
  { t: "A home with Khadijah", when: "About 25 years old", at: ["khadijah", "qasim", "zaynab", "ruqayyah", "ummkulthum", "fatimah", "abdullahson"], x: "They had two sons, who died young, and four daughters.", src: ["B 3818", ZAD] },
  { t: "Revelation", when: "Forty years old", at: ["muhammad", "khadijah"], x: "He came home shaken from the cave of Hira. Khadijah covered him, comforted him and believed.", src: ["B 3", "B 3851"] },
  { t: "The year of grief", when: "Tenth year of prophethood", at: ["khadijah", "abutalib"], x: "He lost Khadijah and Abu Talib close together, about three years before the Hijrah.", src: ["B 3896", "B 3884", IH] },
  { t: "Joy and loss at Badr", when: "{2:624}", at: ["ruqayyah", "uthman", "fatimah", "ali"], x: "Ruqayyah died while the Muslims were at Badr. Not long after the battle, Fatimah married Ali.", src: ["B 3130", ZAD] },
  { t: "Hamzah, and two grandsons", when: "{3} and {4}", at: ["hamzah", "hasan", "husayn"], x: "His uncle Hamzah was killed at Uhud. In these same years al-Hasan and al-Husayn were born.", src: ["B 4072", "B 3753", SAD] },
  { t: "Three more children", when: "{8} to {10}", at: ["zaynab", "ummkulthum", "ibrahimson"], x: "Zaynab died, then Umm Kulthum, then baby Ibrahim. He wept, and said only what pleases Allah.", src: ["B 1303", ZAD] },
  { t: "He returns to his Lord", when: "{11:632}, aged 63", at: ["muhammad", "aisha", "fatimah"], x: "He passed away in the home of Aisha. Fatimah followed him six months later, the first of his family, as he had told her.", src: ["B 4449", "B 4466", "B 3093", "B 4433"] },
];
