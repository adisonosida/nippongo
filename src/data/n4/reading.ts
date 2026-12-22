import type { ReadingPassage } from "@/data/reading";

/** Teks bacaan orisinal level N4 (dibuat sendiri; bukan soal resmi JLPT). */
export const READING_PASSAGES_N4: ReadingPassage[] = [
  {
    key: "reading:n4:hikkoshi",
    title: "引っ越し",
    text: "来月、私は新しいアパートに引っ越します。今のアパートは駅から遠いので、毎朝三十分歩かなければなりません。新しいアパートは駅から五分です。家賃は少し高いですが、会社にも近いので、便利になると思います。",
    translation: "Bulan depan saya pindah ke apartemen baru. Apartemen sekarang jauh dari stasiun, jadi setiap pagi saya harus berjalan tiga puluh menit. Apartemen baru lima menit dari stasiun. Sewanya agak mahal, tetapi dekat dengan kantor juga, jadi saya kira akan menjadi praktis.",
    questions: [
      { prompt: "Mengapa dia pindah apartemen?", options: ["今のアパートは駅から遠いから", "家賃が安くなるから", "会社を辞めるから", "家が狭いから"], answer: "今のアパートは駅から遠いから", explain: "Teks: 「今のアパートは駅から遠いので…」 — apartemen lama jauh dari stasiun." },
      { prompt: "Bagaimana sewa apartemen baru?", options: ["少し高い", "とても安い", "同じ", "無料"], answer: "少し高い", explain: "Teks: 「家賃は少し高いですが」." },
    ],
  },
  {
    key: "reading:n4:byouin",
    title: "病院で",
    text: "昨日から頭が痛くて、熱もあります。今日は会社を休んで、病院へ行きました。医者は「風邪ですね。薬を飲んで、よく寝たほうがいいですよ」と言いました。今日は早く寝るつもりです。",
    translation: "Sejak kemarin kepala saya sakit dan juga demam. Hari ini saya libur kerja dan pergi ke rumah sakit. Dokter berkata, 「Ini flu. Sebaiknya minum obat dan tidur yang cukup」. Hari ini saya berencana tidur lebih awal.",
    questions: [
      { prompt: "Apa kata dokter?", options: ["薬を飲んでよく寝たほうがいい", "会社へ行ったほうがいい", "運動したほうがいい", "何も食べないほうがいい"], answer: "薬を飲んでよく寝たほうがいい", explain: "Teks: 「薬を飲んで、よく寝たほうがいいですよ」." },
      { prompt: "Apa rencananya hari ini?", options: ["早く寝る", "会社へ行く", "友達に会う", "旅行する"], answer: "早く寝る", explain: "Teks: 「今日は早く寝るつもりです」." },
    ],
  },
  {
    key: "reading:n4:ryokou",
    title: "京都旅行",
    text: "先週の土曜日、友達と京都へ行きました。新幹線で二時間ぐらいかかりました。京都にはお寺がたくさんあります。私たちは歩きながら写真を撮ったり、お茶を飲んだりしました。帰りの電車が少し遅れたので、家に着いたのは夜の十一時でした。",
    translation: "Sabtu minggu lalu saya pergi ke Kyoto bersama teman. Naik shinkansen memakan waktu sekitar dua jam. Di Kyoto ada banyak kuil. Kami berjalan sambil mengambil foto dan minum teh. Kereta pulang agak terlambat, jadi saya tiba di rumah pukul sebelas malam.",
    questions: [
      { prompt: "Berapa lama perjalanan dengan shinkansen?", options: ["二時間ぐらい", "三十分ぐらい", "五時間ぐらい", "十分ぐらい"], answer: "二時間ぐらい", explain: "Teks: 「新幹線で二時間ぐらいかかりました」." },
      { prompt: "Mengapa dia tiba di rumah larut malam?", options: ["帰りの電車が遅れたから", "道に迷ったから", "お寺で寝たから", "買い物をしたから"], answer: "帰りの電車が遅れたから", explain: "Teks: 「帰りの電車が少し遅れたので」." },
    ],
  },
  {
    key: "reading:n4:ryouri",
    title: "料理",
    text: "私は料理を習っています。先週、初めてカレーを作ってみました。材料を切って、炒めて、煮ました。少し辛すぎましたが、友達は「おいしい」と言ってくれました。来週は魚を焼いてみたいです。",
    translation: "Saya belajar memasak. Minggu lalu saya pertama kali mencoba membuat kari. Saya memotong bahan, menumisnya, lalu merebusnya. Agak terlalu pedas, tetapi teman berkata 「enak」. Minggu depan saya ingin mencoba memanggang ikan.",
    questions: [
      { prompt: "Bagaimana rasa karinya?", options: ["少し辛すぎた", "とても甘かった", "味がなかった", "冷たかった"], answer: "少し辛すぎた", explain: "Teks: 「少し辛すぎましたが」." },
      { prompt: "Apa yang ingin dicobanya minggu depan?", options: ["魚を焼く", "ケーキを作る", "野菜を切る", "外食する"], answer: "魚を焼く", explain: "Teks: 「来週は魚を焼いてみたいです」." },
    ],
  },
  {
    key: "reading:n4:ame",
    title: "雨の日",
    text: "今朝は急に雨が降ってきました。傘を持っていなかったので、駅で買いました。電車の中で友達に会いました。友達は「天気予報によると、午後から晴れるそうですよ」と教えてくれました。",
    translation: "Pagi ini tiba-tiba hujan turun. Karena tidak membawa payung, saya membelinya di stasiun. Di dalam kereta saya bertemu teman. Teman memberi tahu, 「Menurut ramalan cuaca, katanya mulai siang akan cerah」.",
    questions: [
      { prompt: "Di mana dia membeli payung?", options: ["駅", "会社", "家", "学校"], answer: "駅", explain: "Teks: 「傘を持っていなかったので、駅で買いました」." },
      { prompt: "Apa kata ramalan cuaca?", options: ["午後から晴れる", "一日中雨", "明日は雪", "午後から曇る"], answer: "午後から晴れる", explain: "Teks: 「午後から晴れるそうですよ」." },
    ],
  },
  {
    key: "reading:n4:shigoto",
    title: "新しい仕事",
    text: "兄は先月、新しい会社に就職しました。仕事は忙しいですが、同僚が親切なので、楽しいと言っています。毎日、夜遅くまで働くことがありますが、週末は必ず休みます。兄は来年、一人暮らしを始めようと思っています。",
    translation: "Bulan lalu kakak laki-laki saya mulai bekerja di perusahaan baru. Pekerjaannya sibuk, tetapi karena rekan kerjanya ramah, katanya menyenangkan. Kadang dia bekerja sampai larut malam, tetapi akhir pekan pasti libur. Tahun depan kakak berpikir untuk mulai hidup sendiri.",
    questions: [
      { prompt: "Mengapa pekerjaan kakak menyenangkan?", options: ["同僚が親切だから", "給料が高いから", "仕事が少ないから", "会社が近いから"], answer: "同僚が親切だから", explain: "Teks: 「同僚が親切なので、楽しい」." },
      { prompt: "Apa yang dipikirkan kakak untuk tahun depan?", options: ["一人暮らしを始める", "会社を辞める", "留学する", "結婚する"], answer: "一人暮らしを始める", explain: "Teks: 「来年、一人暮らしを始めようと思っています」." },
    ],
  },
];
