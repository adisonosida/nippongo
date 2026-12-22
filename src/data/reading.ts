export interface ReadingQuestion {
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface ReadingPassage {
  key: string;
  title: string;
  text: string;
  translation: string;
  questions: ReadingQuestion[];
}

/** Teks bacaan orisinal level pemula (bukan soal resmi JLPT). */
export const READING_PASSAGES: ReadingPassage[] = [
  {
    key: "reading:kazoku",
    title: "私の家族",
    text: "私の家族は四人です。父と母と妹と私です。父は会社員です。母は先生です。妹は学生です。",
    translation: "Keluarga saya ada empat orang: ayah, ibu, adik perempuan, dan saya. Ayah saya karyawan perusahaan. Ibu saya guru. Adik perempuan saya pelajar.",
    questions: [
      { prompt: "Apa pekerjaan ayah?", options: ["会社員", "先生", "学生", "医者"], answer: "会社員", explain: "Teks: 「父は会社員です」 — ayah adalah karyawan perusahaan." },
      { prompt: "Berapa orang anggota keluarganya?", options: ["四人", "三人", "五人", "二人"], answer: "四人", explain: "Teks: 「私の家族は四人です」." },
    ],
  },
  {
    key: "reading:asa",
    title: "毎朝",
    text: "私は毎朝六時に起きます。七時に朝ご飯を食べます。パンと牛乳です。八時に学校へ行きます。",
    translation: "Setiap pagi saya bangun jam enam. Jam tujuh saya sarapan: roti dan susu. Jam delapan saya pergi ke sekolah.",
    questions: [
      { prompt: "Jam berapa dia bangun?", options: ["六時", "七時", "八時", "五時"], answer: "六時", explain: "Teks: 「六時に起きます」." },
      { prompt: "Apa menu sarapannya?", options: ["パンと牛乳", "ご飯と魚", "パンとコーヒー", "ご飯と卵"], answer: "パンと牛乳", explain: "Teks: 「パンと牛乳です」." },
    ],
  },
  {
    key: "reading:nichiyoubi",
    title: "日曜日",
    text: "日曜日に友達と公園へ行きました。天気がよかったです。公園でサンドイッチを食べました。とても楽しかったです。",
    translation: "Pada hari Minggu saya pergi ke taman bersama teman. Cuacanya bagus. Kami makan sandwich di taman. Sangat menyenangkan.",
    questions: [
      { prompt: "Ke mana dia pergi pada hari Minggu?", options: ["公園", "学校", "駅", "病院"], answer: "公園", explain: "Teks: 「公園へ行きました」." },
      { prompt: "Dengan siapa dia pergi?", options: ["友達", "家族", "先生", "一人"], answer: "友達", explain: "Teks: 「友達と」 — bersama teman." },
    ],
  },
  {
    key: "reading:kaimono",
    title: "かばん",
    text: "昨日、デパートで新しいかばんを買いました。かばんは五千円でした。ちょっと高かったですが、とても好きです。",
    translation: "Kemarin saya membeli tas baru di toserba. Harganya lima ribu yen. Agak mahal, tetapi saya sangat menyukainya.",
    questions: [
      { prompt: "Apa yang dia beli?", options: ["かばん", "靴", "時計", "傘"], answer: "かばん", explain: "Teks: 「新しいかばんを買いました」." },
      { prompt: "Berapa harganya?", options: ["五千円", "五百円", "千円", "五万円"], answer: "五千円", explain: "Teks: 「五千円でした」." },
    ],
  },
  {
    key: "reading:benkyou",
    title: "日本語の勉強",
    text: "私は日本語を勉強しています。毎日一時間、ひらがなとカタカナを書きます。日本語はおもしろいです。",
    translation: "Saya sedang belajar bahasa Jepang. Setiap hari selama satu jam saya menulis hiragana dan katakana. Bahasa Jepang menarik.",
    questions: [
      { prompt: "Apa yang dia tulis setiap hari?", options: ["ひらがなとカタカナ", "漢字だけ", "英語", "手紙"], answer: "ひらがなとカタカナ", explain: "Teks: 「ひらがなとカタカナを書きます」." },
      { prompt: "Bagaimana pendapatnya tentang bahasa Jepang?", options: ["おもしろい", "難しい", "つまらない", "高い"], answer: "おもしろい", explain: "Teks: 「日本語はおもしろいです」." },
    ],
  },
  {
    key: "reading:tenki",
    title: "今日の天気",
    text: "今日は雨です。とても寒いです。私は家で本を読みます。明日は天気がいいです。公園へ行きたいです。",
    translation: "Hari ini hujan dan sangat dingin. Saya membaca buku di rumah. Besok cuacanya bagus. Saya ingin pergi ke taman.",
    questions: [
      { prompt: "Bagaimana cuaca hari ini?", options: ["雨", "晴れ", "雪", "曇り"], answer: "雨", explain: "Teks: 「今日は雨です」." },
      { prompt: "Apa yang ingin dia lakukan besok?", options: ["公園へ行く", "本を読む", "学校へ行く", "寝る"], answer: "公園へ行く", explain: "Teks: 「公園へ行きたいです」." },
    ],
  },
];
