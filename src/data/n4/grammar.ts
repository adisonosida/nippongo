import { ex, type GrammarDef, type GrammarEntry } from "@/data/grammar";

/**
 * Tata bahasa N4. Disusun sendiri untuk aplikasi ini (tidak resmi) mengikuti pola yang lazim
 * diajarkan pada level N4. Urutan DEFS menentukan pembagian unit (4 pola per unit).
 */
const DEFS: GrammarDef[] = [
  /* ---------- Unit 1: izin, larangan, kewajiban ---------- */
  {
    slug: "n4-temo-ii",
    title: "〜てもいいです (izin)",
    pattern: "Kata kerja bentuk て + もいいです",
    explanation: "Dipakai untuk meminta atau memberi izin: 「boleh ...」. Dalam pertanyaan, 〜てもいいですか berarti 「bolehkah saya ...?」.",
    notes: "Menolak izin secara sopan bisa dengan 〜てはいけません atau cukup 「ちょっと…」.",
    examples: [
      ex("ここ|で|写真|を|撮っても|いいです|か。", "Bolehkah saya mengambil foto di sini?"),
      ex("窓|を|開けても|いいです。", "Boleh membuka jendela."),
      ex("この|本|を|借りても|いいです|か。", "Bolehkah saya meminjam buku ini?"),
    ],
    fill: { q: "ここで食べ＿＿＿いいですか。（Bolehkah makan di sini?）", options: ["ても", "ては", "ないで", "たら"], answer: "ても", explain: "Izin dinyatakan dengan bentuk て + もいいです." },
    correction: { prompt: "Pilih kalimat yang benar: 「Bolehkah saya duduk di sini?」", correct: "ここに座ってもいいですか。", wrong: ["ここに座るもいいですか。", "ここに座ってはいいですか。"], explain: "Izin memakai bentuk て + もいいですか." },
  },
  {
    slug: "n4-tewa-ikenai",
    title: "〜てはいけません (larangan)",
    pattern: "Kata kerja bentuk て + はいけません",
    explanation: "Menyatakan larangan: 「tidak boleh ...」. Sering muncul pada rambu dan aturan. Dalam percakapan sering disingkat menjadi 〜ちゃいけない.",
    examples: [
      ex("ここ|で|たばこ|を|吸っては|いけません。", "Dilarang merokok di sini."),
      ex("廊下|を|走っては|いけません。", "Dilarang berlari di lorong."),
      ex("授業中|に|寝ては|いけません。", "Tidak boleh tidur saat pelajaran."),
    ],
    fill: { q: "図書館で大きい声で話し＿＿＿いけません。（Dilarang bicara keras di perpustakaan.）", options: ["ては", "ても", "たら", "ないで"], answer: "ては", explain: "Larangan memakai bentuk て + はいけません." },
    correction: { prompt: "Pilih kalimat yang benar: 「Dilarang masuk.」", correct: "入ってはいけません。", wrong: ["入るはいけません。", "入ってもいけません。"], explain: "Larangan: bentuk て + はいけません." },
  },
  {
    slug: "n4-nakereba-naranai",
    title: "〜なければなりません (kewajiban)",
    pattern: "Bentuk ない (tanpa い) + ければなりません",
    explanation: "Menyatakan kewajiban: 「harus ...」. Caranya: ubah bentuk ない menjadi なければ lalu tambahkan なりません. Dalam percakapan sering 〜なきゃ atau 〜なければいけません.",
    examples: [
      ex("毎日|薬|を|飲ま|なければ|なりません。", "Saya harus minum obat setiap hari."),
      ex("明日|は|早く|起き|なければ|なりません。", "Besok saya harus bangun pagi."),
      ex("宿題|を|し|なければ|なりません。", "Saya harus mengerjakan PR."),
    ],
    fill: { q: "明日までにレポートを出さ＿＿＿なりません。（Saya harus mengumpulkan laporan sebelum besok.）", options: ["なければ", "なくても", "ないで", "なくて"], answer: "なければ", explain: "Kewajiban: 〜なければなりません." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya harus pergi.」", correct: "行かなければなりません。", wrong: ["行くなければなりません。", "行きなければなりません。"], explain: "Dasarnya bentuk ない: 行か + なければなりません." },
  },
  {
    slug: "n4-nakutemo-ii",
    title: "〜なくてもいいです (tidak perlu)",
    pattern: "Bentuk ない (tanpa い) + くてもいいです",
    explanation: "Menyatakan 「tidak perlu ...」 atau 「tidak apa-apa meski tidak ...」.",
    examples: [
      ex("明日|は|来なくても|いいです。", "Besok Anda tidak perlu datang."),
      ex("靴|を|脱がなくても|いいです。", "Tidak perlu melepas sepatu."),
      ex("急が|なくても|いいです|よ。", "Tidak perlu terburu-buru."),
    ],
    fill: { q: "日曜日は働か＿＿＿いいです。（Hari Minggu tidak perlu bekerja.）", options: ["なくても", "なければ", "ないで", "ても"], answer: "なくても", explain: "Tidak perlu = bentuk ない → なくてもいい." },
    correction: { prompt: "Pilih kalimat yang benar: 「Tidak perlu membayar.」", correct: "払わなくてもいいです。", wrong: ["払うなくてもいいです。", "払いなくてもいいです。"], explain: "Gunakan dasar bentuk ない: 払わ + なくてもいい." },
  },

  /* ---------- Unit 2: kemampuan dan pengalaman ---------- */
  {
    slug: "n4-koto-ga-dekiru",
    title: "〜ことができます (bisa)",
    pattern: "Bentuk kamus + ことができます",
    explanation: "Menyatakan kemampuan atau kemungkinan: 「bisa ...」. Kata benda dapat memakai 名詞 + ができます (mis. 日本語ができます).",
    examples: [
      ex("私|は|日本語|を|話す|こと|が|できます。", "Saya bisa berbicara bahasa Jepang."),
      ex("ここ|で|泳ぐ|こと|が|できません。", "Di sini tidak bisa berenang."),
      ex("漢字|を|読む|こと|が|できます|か。", "Apakah Anda bisa membaca kanji?"),
    ],
    fill: { q: "ピアノを弾く＿＿＿ができます。（Saya bisa bermain piano.）", options: ["こと", "もの", "とき", "ところ"], answer: "こと", explain: "Pola: bentuk kamus + ことができます." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya bisa berenang.」", correct: "泳ぐことができます。", wrong: ["泳ぎことができます。", "泳ぐをことができます。"], explain: "Gunakan bentuk kamus sebelum こと." },
  },
  {
    slug: "n4-potential",
    title: "Bentuk potensial (〜れる / 〜られる)",
    pattern: "Gol.1: u → eru (読む→読める) / Gol.2: 〜る → 〜られる / する→できる / 来る→来られる",
    explanation: "Bentuk potensial menyatakan 「bisa melakukan」. Objek biasanya ditandai が (bukan を). Bentuk potensial berubah seperti kata kerja golongan 2.",
    notes: "Dalam percakapan, 見られる/食べられる sering diucapkan 見れる/食べれる, tetapi bentuk baku tetap 〜られる.",
    examples: [
      ex("私|は|漢字|が|読めます。", "Saya bisa membaca kanji."),
      ex("納豆|が|食べられます|か。", "Apakah Anda bisa makan natto?"),
      ex("明日|は|来られません。", "Besok saya tidak bisa datang."),
    ],
    fill: { q: "私は泳＿＿＿ます。（Saya bisa berenang.）", options: ["げ", "ぐ", "ぎ", "ごう"], answer: "げ", explain: "泳ぐ (gol.1) → 泳げる: ぐ berubah menjadi げ." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya bisa makan sashimi.」", correct: "刺身が食べられます。", wrong: ["刺身が食べるできます。", "刺身が食べえます。"], explain: "食べる (gol.2) → 食べられる; objek memakai が." },
  },
  {
    slug: "n4-ta-koto-ga-aru",
    title: "〜たことがあります (pengalaman)",
    pattern: "Bentuk た + ことがあります",
    explanation: "Menyatakan pengalaman yang pernah dilakukan: 「pernah ...」. Negatifnya 〜たことがありません (「belum pernah」).",
    examples: [
      ex("私|は|富士山|に|登った|こと|が|あります。", "Saya pernah mendaki Gunung Fuji."),
      ex("日本|に|行った|こと|が|ありません。", "Saya belum pernah pergi ke Jepang."),
      ex("寿司|を|食べた|こと|が|あります|か。", "Apakah Anda pernah makan sushi?"),
    ],
    fill: { q: "沖縄へ行っ＿＿＿ことがあります。（Saya pernah pergi ke Okinawa.）", options: ["た", "て", "ない", "る"], answer: "た", explain: "Pengalaman memakai bentuk た." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya pernah naik shinkansen.」", correct: "新幹線に乗ったことがあります。", wrong: ["新幹線に乗るたことがあります。", "新幹線に乗ってことがあります。"], explain: "Bentuk た + ことがあります." },
  },
  {
    slug: "n4-tari-tari",
    title: "〜たり〜たりします (menyebut contoh kegiatan)",
    pattern: "Bentuk た + り、Bentuk た + り + します",
    explanation: "Menyebutkan beberapa contoh kegiatan (tidak lengkap, tanpa urutan): 「ada kalanya ... ada kalanya ...」. Kata kerja terakhir dalam rangkaian ditutup dengan します.",
    examples: [
      ex("日曜日|は|映画|を|見たり、|本|を|読んだり|します。", "Hari Minggu saya menonton film, membaca buku, dan sebagainya."),
      ex("週末|は|掃除|を|したり、|洗濯|を|したり|します。", "Saat akhir pekan saya membersihkan rumah, mencuci, dan sebagainya."),
      ex("休み|の|日|は|友達|と|話したり、|歩いたり|しました。", "Saat libur saya mengobrol dengan teman, berjalan-jalan, dan sebagainya."),
    ],
    fill: { q: "週末は買い物に行っ＿＿＿、映画を見たりします。", options: ["たり", "て", "ても", "たら"], answer: "たり", explain: "Pola berpasangan: 〜たり、〜たりします." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saat libur saya tidur dan menonton TV, dan sebagainya.」", correct: "休みの日は寝たり、テレビを見たりします。", wrong: ["休みの日は寝りたり、テレビを見たりします。", "休みの日は寝るたり、テレビを見たりします。"], explain: "Bentuk た + り: 寝た + り → 寝たり." },
  },

  /* ---------- Unit 3: rencana, pendapat, kutipan ---------- */
  {
    slug: "n4-tsumori",
    title: "〜つもりです (rencana)",
    pattern: "Bentuk kamus / ない + つもりです",
    explanation: "Menyatakan niat atau rencana: 「berencana ...」. Untuk negatif: 〜ないつもりです (「berniat tidak ...」).",
    examples: [
      ex("来年|日本|へ|行く|つもり|です。", "Tahun depan saya berencana pergi ke Jepang."),
      ex("明日|は|どこ|にも|行かない|つもり|です。", "Besok saya berniat tidak pergi ke mana-mana."),
      ex("大学|を|卒業したら、|働く|つもり|です。", "Setelah lulus kuliah, saya berencana bekerja."),
    ],
    fill: { q: "夏休みに旅行する＿＿＿です。（Saya berencana bepergian saat liburan musim panas.）", options: ["つもり", "ために", "ことが", "ように"], answer: "つもり", explain: "Rencana: 〜つもりです." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya berniat tidak membeli.」", correct: "買わないつもりです。", wrong: ["買うないつもりです。", "買いないつもりです。"], explain: "Bentuk negatif ない + つもり: 買わない + つもり." },
  },
  {
    slug: "n4-volitional",
    title: "Bentuk ajakan/niat (〜よう・〜おう) + と思っています",
    pattern: "Gol.1: u → ou (飲む→飲もう) / Gol.2: 〜る → 〜よう / する→しよう / 来る→来よう",
    explanation: "Bentuk volisional (意向形) menyatakan niat atau ajakan akrab. Dengan と思っています, artinya 「saya sedang berpikir untuk ...」.",
    examples: [
      ex("今晩|は|早く|寝よう|と|思って|います。", "Malam ini saya berpikir untuk tidur lebih awal."),
      ex("週末|に|友達|と|会おう|と|思います。", "Akhir pekan ini saya berniat bertemu teman."),
      ex("新しい|車|を|買おう|と|思って|います。", "Saya berpikir untuk membeli mobil baru."),
    ],
    fill: { q: "来年は日本語を勉強し＿＿＿と思っています。", options: ["よう", "おう", "る", "ない"], answer: "よう", explain: "する → しよう (bentuk volisional)." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya berniat mengirim surat.」", correct: "手紙を送ろうと思います。", wrong: ["手紙を送るようと思います。", "手紙を送ろうを思います。"], explain: "送る → 送ろう; kutipan niat memakai と思います." },
  },
  {
    slug: "n4-plain-to-omou",
    title: "Bentuk biasa + と思います (pendapat)",
    pattern: "Bentuk biasa (kamus / ない / た) + と思います",
    explanation: "Menyatakan dugaan atau pendapat: 「saya kira ...」. Bagian sebelum と memakai bentuk biasa (futsuukei). Kata benda dan kata sifat-な memakai だ (mis. 先生だと思います).",
    examples: [
      ex("明日|は|雨|が|降る|と|思います。", "Saya kira besok akan hujan."),
      ex("田中さん|は|もう|帰った|と|思います。", "Saya kira Tanaka-san sudah pulang."),
      ex("この|問題|は|難しくない|と|思います。", "Saya kira soal ini tidak sulit."),
    ],
    fill: { q: "彼は先生だ＿＿＿思います。（Saya kira dia guru.）", options: ["と", "が", "を", "に"], answer: "と", explain: "Isi pikiran dikutip dengan と." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya kira dia tidak datang.」", correct: "彼は来ないと思います。", wrong: ["彼は来ませんと思います。", "彼は来ないが思います。"], explain: "Sebelum と memakai bentuk biasa (来ない), dan と menandai kutipan." },
  },
  {
    slug: "n4-to-iu",
    title: "〜と言いました (kutipan langsung/tak langsung)",
    pattern: "「Kalimat」と言いました / Bentuk biasa + と言いました",
    explanation: "Mengutip ucapan seseorang: 「dia bilang ...」. Kutipan langsung memakai 「 」, kutipan tak langsung memakai bentuk biasa.",
    examples: [
      ex("先生|は|「明日|テスト|が|あります」|と|言いました。", "Guru berkata, 「Besok ada ujian」."),
      ex("彼|は|日本|へ|行く|と|言って|いました。", "Dia bilang akan pergi ke Jepang."),
      ex("母|は|元気|だ|と|言って|いました。", "Ibu bilang dia sehat."),
    ],
    fill: { q: "田中さんは明日来る＿＿＿言いました。", options: ["と", "で", "に", "は"], answer: "と", explain: "Isi ucapan dikutip dengan と." },
    correction: { prompt: "Pilih kalimat yang benar: 「Dia bilang tidak mau pergi.」", correct: "彼は行きたくないと言いました。", wrong: ["彼は行きたくないを言いました。", "彼は行きたくないで言いました。"], explain: "Kutipan memakai と + 言いました." },
  },

  /* ---------- Unit 4: saran dan bentuk て lanjutan ---------- */
  {
    slug: "n4-ta-hou-ga-ii",
    title: "〜たほうがいいです (saran)",
    pattern: "Bentuk た + ほうがいいです / Bentuk ない + ほうがいいです",
    explanation: "Memberi saran: 「sebaiknya ...」. Untuk saran negatif, pakai bentuk ない: 〜ないほうがいいです (「sebaiknya tidak ...」).",
    examples: [
      ex("早く|病院|へ|行った|ほうが|いいです。", "Sebaiknya Anda segera pergi ke rumah sakit."),
      ex("薬|を|飲んだ|ほうが|いいです。", "Sebaiknya Anda minum obat."),
      ex("無理|を|しない|ほうが|いいです。", "Sebaiknya jangan memaksakan diri."),
    ],
    fill: { q: "熱があるから、休ん＿＿＿ほうがいいです。", options: ["だ", "で", "る", "ない"], answer: "だ", explain: "Saran positif memakai bentuk た (休んだ)." },
    correction: { prompt: "Pilih kalimat yang benar: 「Sebaiknya Anda tidur lebih awal.」", correct: "早く寝たほうがいいです。", wrong: ["早く寝るたほうがいいです。", "早く寝てほうがいいです。"], explain: "Bentuk た + ほうがいい: 寝た + ほうがいい." },
  },
  {
    slug: "n4-te-miru",
    title: "〜てみます (mencoba)",
    pattern: "Bentuk て + みます",
    explanation: "Melakukan sesuatu untuk mencoba atau melihat hasilnya: 「mencoba ...」. Beda dengan 〜ようとする (berusaha).",
    examples: [
      ex("この|料理|を|食べて|みます。", "Saya akan mencoba makan masakan ini."),
      ex("日本語|で|話して|みて|ください。", "Silakan coba berbicara dalam bahasa Jepang."),
      ex("新しい|靴|を|履いて|みました。", "Saya mencoba memakai sepatu baru."),
    ],
    fill: { q: "このお菓子を食べ＿＿＿みてください。（Silakan coba kue ini.）", options: ["て", "た", "る", "ない"], answer: "て", explain: "Mencoba: bentuk て + みる." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya akan mencoba memakai baju ini.」", correct: "この服を着てみます。", wrong: ["この服を着るみます。", "この服を着てみえます。"], explain: "Bentuk て + みます." },
  },
  {
    slug: "n4-te-shimau",
    title: "〜てしまいます (selesai / terlanjur)",
    pattern: "Bentuk て + しまいます",
    explanation: "Dua makna: (1) tindakan selesai sepenuhnya; (2) menyesal atau tidak sengaja (「terlanjur ...」). Dalam percakapan 〜ちゃう/〜じゃう.",
    examples: [
      ex("宿題|を|忘れて|しまいました。", "Saya terlanjur lupa mengerjakan PR."),
      ex("財布|を|落として|しまいました。", "Saya menjatuhkan dompet (tanpa sengaja)."),
      ex("ケーキ|を|全部|食べて|しまいました。", "Saya menghabiskan semua kue."),
    ],
    fill: { q: "電車の中にかばんを忘れ＿＿＿しまいました。", options: ["て", "た", "る", "ない"], answer: "て", explain: "Bentuk て + しまう." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya terlanjur memecahkan gelas.」", correct: "コップを割ってしまいました。", wrong: ["コップを割るしまいました。", "コップを割ってしました。"], explain: "Bentuk て + しまいました." },
  },
  {
    slug: "n4-te-oku",
    title: "〜ておきます (persiapan)",
    pattern: "Bentuk て + おきます",
    explanation: "Melakukan sesuatu terlebih dahulu sebagai persiapan, atau membiarkan sesuatu dalam keadaan tertentu: 「... dulu」.",
    examples: [
      ex("旅行|の|前|に|ホテル|を|予約して|おきます。", "Sebelum bepergian saya memesan hotel terlebih dahulu."),
      ex("友達|が|来る|から、|掃除して|おきます。", "Karena teman akan datang, saya membersihkan terlebih dahulu."),
      ex("窓|を|開けて|おいて|ください。", "Tolong biarkan jendelanya terbuka."),
    ],
    fill: { q: "会議の前に資料を読ん＿＿＿おきます。", options: ["で", "て", "た", "る"], answer: "で", explain: "読む → 読んで (bentuk て) + おく." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya akan membeli tiket terlebih dahulu.」", correct: "切符を買っておきます。", wrong: ["切符を買うおきます。", "切符を買ってあきます。"], explain: "Persiapan: bentuk て + おきます." },
  },

  /* ---------- Unit 5: memberi-menerima, pasif, kausatif ---------- */
  {
    slug: "n4-giving",
    title: "あげる・くれる・もらう (memberi dan menerima)",
    pattern: "A は B に 〜て あげる / くれる / もらう",
    explanation: "あげる: saya/seseorang memberi kepada orang lain. くれる: orang lain memberi kepada saya (atau pihak saya). もらう: menerima dari seseorang. Dengan bentuk て, artinya melakukan sesuatu sebagai kebaikan.",
    examples: [
      ex("私|は|友達|に|本|を|貸して|あげました。", "Saya meminjamkan buku kepada teman."),
      ex("友達|が|私|に|地図|を|書いて|くれました。", "Teman menggambarkan peta untuk saya."),
      ex("私|は|先生|に|日本語|を|教えて|もらいました。", "Saya diajari bahasa Jepang oleh guru."),
    ],
    fill: { q: "母は私に弁当を作っ＿＿＿くれました。", options: ["て", "た", "で", "ない"], answer: "て", explain: "Bentuk て + くれる: orang lain berbuat sesuatu untuk saya." },
    correction: { prompt: "Pilih kalimat yang benar: 「Ibu membelikan sepatu untuk saya.」", correct: "母が私に靴を買ってくれました。", wrong: ["母が私に靴を買ってあげました。", "母が私に靴を買ってもらいました。"], explain: "Dari orang lain ke saya = くれる. あげる arahnya dari saya ke orang lain; もらう subjeknya penerima." },
  },
  {
    slug: "n4-passive",
    title: "Bentuk pasif (〜れる / 〜られる)",
    pattern: "Gol.1: u → areru (しかる→しかられる) / Gol.2: 〜る → 〜られる / する→される / 来る→来られる",
    explanation: "Subjek mengalami tindakan: 「di-...」. Pelaku ditandai に. Bisa juga bermakna 「terkena dampak buruk」 (mis. kakinya terinjak).",
    examples: [
      ex("私|は|母|に|しかられました。", "Saya dimarahi ibu."),
      ex("この|歌|は|多く|の|人|に|歌われて|います。", "Lagu ini dinyanyikan banyak orang."),
      ex("電車|で|足|を|踏まれました。", "Di kereta kaki saya terinjak."),
    ],
    fill: { q: "私は犬にかま＿＿＿ました。（Saya digigit anjing.）", options: ["れ", "られ", "せ", "させ"], answer: "れ", explain: "かむ (gol.1) → かまれる." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya dimarahi guru.」", correct: "先生にしかられました。", wrong: ["先生がしかられました。", "先生にしかりました。"], explain: "Pasif: subjek (saya) + pelaku に + bentuk pasif (しかられる)." },
  },
  {
    slug: "n4-causative",
    title: "Bentuk kausatif (〜せる / 〜させる)",
    pattern: "Gol.1: u → aseru (書く→書かせる) / Gol.2: 〜る → 〜させる / する→させる / 来る→来させる",
    explanation: "Menyatakan 「menyuruh / membiarkan seseorang melakukan」. Orang yang disuruh ditandai に (atau を bila kata kerjanya tidak berobjek).",
    examples: [
      ex("母|は|子ども|に|野菜|を|食べさせます。", "Ibu menyuruh anak makan sayur."),
      ex("先生|は|学生|に|作文|を|書かせました。", "Guru menyuruh siswa menulis karangan."),
      ex("部長|は|私|を|出張|に|行かせました。", "Kepala bagian mengirim saya dinas."),
    ],
    fill: { q: "先生は学生に本を読ま＿＿＿ました。（Guru menyuruh siswa membaca buku.）", options: ["せ", "れ", "さ", "し"], answer: "せ", explain: "読む (gol.1) → 読ませる." },
    correction: { prompt: "Pilih kalimat yang benar: 「Ibu menyuruh anak membersihkan kamar.」", correct: "母は子どもに部屋を掃除させます。", wrong: ["母は子どもに部屋を掃除されます。", "母は子どもに部屋を掃除せます。"], explain: "する → させる (kausatif). 〜される adalah pasif." },
  },
  {
    slug: "n4-mae-ato",
    title: "〜前に / 〜あとで (urutan waktu)",
    pattern: "Bentuk kamus + 前に / Bentuk た + あとで",
    explanation: "前に: 「sebelum ...」 (kata kerja selalu bentuk kamus). あとで: 「setelah ...」 (kata kerja bentuk た). Kata benda: 名詞の前に / 名詞のあとで.",
    examples: [
      ex("寝る|前に、|歯|を|磨きます。", "Sebelum tidur saya menyikat gigi."),
      ex("食事|の|後で、|薬|を|飲みます。", "Setelah makan saya minum obat."),
      ex("日本|へ|来る|前に、|日本語|を|勉強しました。", "Sebelum datang ke Jepang saya belajar bahasa Jepang."),
    ],
    fill: { q: "食べた＿＿＿、歯を磨きます。（Setelah makan, saya menyikat gigi.）", options: ["あとで", "まえに", "ながら", "ので"], answer: "あとで", explain: "Bentuk た + あとで = setelah." },
    correction: { prompt: "Pilih kalimat yang benar: 「Sebelum tidur saya mandi.」", correct: "寝る前に、お風呂に入ります。", wrong: ["寝た前に、お風呂に入ります。", "寝るあとに、お風呂に入ります。"], explain: "前に selalu didahului bentuk kamus." },
  },

  /* ---------- Unit 6: pengandaian dan syarat ---------- */
  {
    slug: "n4-ba",
    title: "〜ば (syarat: jika)",
    pattern: "Gol.1: u → eba (行く→行けば) / Gol.2: 〜る → 〜れば / Kata sifat-い: 〜ければ / Kata benda: 〜なら(ば)",
    explanation: "Menyatakan syarat: 「jika ..., maka ...」. Hasil biasanya berupa dugaan, saran, atau fakta; kurang cocok untuk hasil yang berupa permintaan.",
    examples: [
      ex("安ければ、|買います。", "Kalau murah, saya beli."),
      ex("時間|が|あれば、|手伝います。", "Kalau ada waktu, saya akan membantu."),
      ex("雨|が|降れば、|行きません。", "Kalau hujan, saya tidak pergi."),
    ],
    fill: { q: "天気がよけ＿＿＿、散歩に行きます。（Kalau cuacanya bagus, saya jalan-jalan.）", options: ["れば", "たら", "ると", "なら"], answer: "れば", explain: "よい → よければ (kata sifat-い: い → ければ)." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kalau murah, saya beli.」", correct: "安ければ買います。", wrong: ["安いれば買います。", "安くければ買います。"], explain: "Kata sifat-い: ubah い menjadi ければ." },
  },
  {
    slug: "n4-tara",
    title: "〜たら (jika / setelah)",
    pattern: "Bentuk た + ら",
    explanation: "Syarat atau urutan: 「kalau / jika / setelah ...」. Paling fleksibel; hasil boleh berupa permintaan, ajakan, atau harapan.",
    examples: [
      ex("雨|が|降ったら、|行きません。", "Kalau hujan, saya tidak pergi."),
      ex("家|に|着いたら、|電話して|ください。", "Setelah sampai di rumah, tolong telepon."),
      ex("お金|が|あったら、|車|を|買いたい|です。", "Kalau punya uang, saya ingin membeli mobil."),
    ],
    fill: { q: "駅に着い＿＿＿、電話します。（Setelah tiba di stasiun, saya akan menelepon.）", options: ["たら", "ば", "ても", "ので"], answer: "たら", explain: "Bentuk た + ら." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kalau besok cerah, mari pergi ke laut.」", correct: "明日晴れたら、海へ行きましょう。", wrong: ["明日晴れるたら、海へ行きましょう。", "明日晴れだら、海へ行きましょう。"], explain: "晴れる → 晴れた + ら." },
  },
  {
    slug: "n4-to-jouken",
    title: "〜と (akibat alami)",
    pattern: "Bentuk kamus + と",
    explanation: "Menyatakan akibat yang pasti/alami atau kebiasaan: 「kalau ..., (pasti) ...」. Misalnya hukum alam, petunjuk jalan, mesin. Hasilnya tidak boleh berupa permintaan atau ajakan.",
    examples: [
      ex("春|に|なると、|暖かく|なります。", "Kalau musim semi tiba, menjadi hangat."),
      ex("この|ボタン|を|押すと、|ドア|が|開きます。", "Kalau tombol ini ditekan, pintu terbuka."),
      ex("まっすぐ|行くと、|駅|が|あります。", "Kalau terus lurus, ada stasiun."),
    ],
    fill: { q: "冬になる＿＿＿、雪が降ります。（Kalau musim dingin tiba, turun salju.）", options: ["と", "たら", "ば", "ても"], answer: "と", explain: "Akibat alami memakai bentuk kamus + と." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kalau belok kanan, ada bank.」", correct: "右へ曲がると、銀行があります。", wrong: ["右へ曲がるば、銀行があります。", "右へ曲がるたら、銀行があります。"], explain: "Bentuk kamus + と (bukan ば/たら yang bentuknya berbeda)." },
  },
  {
    slug: "n4-nara",
    title: "〜なら (kalau begitu / jika memang)",
    pattern: "Bentuk biasa + なら",
    explanation: "Menanggapi topik atau informasi: 「kalau (soal) ...」. Banyak dipakai untuk memberi saran: 「Kalau mau ..., sebaiknya ...」.",
    examples: [
      ex("京都|へ|行く|なら、|新幹線|が|便利|です。", "Kalau mau ke Kyoto, shinkansen praktis."),
      ex("日本語|を|習う|なら、|この|学校|が|いい|です。", "Kalau mau belajar bahasa Jepang, sekolah ini bagus."),
      ex("安い|店|を|探して|いる|なら、|駅前|が|いい|です|よ。", "Kalau mencari toko murah, di depan stasiun bagus."),
    ],
    fill: { q: "旅行に行く＿＿＿、京都がいいですよ。（Kalau mau bepergian, Kyoto bagus.）", options: ["なら", "ので", "のに", "と"], answer: "なら", explain: "なら menanggapi topik dan dipakai untuk saran." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kalau mau beli kamera, toko ini bagus.」", correct: "カメラを買うなら、この店がいいです。", wrong: ["カメラを買うなる、この店がいいです。", "カメラを買うならに、この店がいいです。"], explain: "Bentuk biasa + なら." },
  },

  /* ---------- Unit 7: bersamaan, tampak, kabar ---------- */
  {
    slug: "n4-nagara",
    title: "〜ながら (sambil)",
    pattern: "Bentuk ます (tanpa ます) + ながら",
    explanation: "Dua tindakan oleh orang yang sama berlangsung bersamaan: 「sambil ...」. Tindakan utama berada di bagian akhir kalimat.",
    examples: [
      ex("音楽|を|聞き|ながら、|勉強します。", "Saya belajar sambil mendengarkan musik."),
      ex("歩き|ながら|話しましょう。", "Mari kita mengobrol sambil berjalan."),
      ex("テレビ|を|見|ながら|ご飯|を|食べます。", "Saya makan sambil menonton TV."),
    ],
    fill: { q: "歌い＿＿＿掃除します。（Saya membersihkan sambil bernyanyi.）", options: ["ながら", "たり", "たら", "ても"], answer: "ながら", explain: "Bentuk ます (tanpa ます) + ながら." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya makan sambil menonton TV.」", correct: "テレビを見ながら食べます。", wrong: ["テレビを見るながら食べます。", "テレビを見てながら食べます。"], explain: "ながら menempel pada bentuk ます tanpa ます: 見 + ながら." },
  },
  {
    slug: "n4-sou-appearance",
    title: "〜そうです (tampaknya / hampir)",
    pattern: "Kata kerja (stem ます) / kata sifat (tanpa い・な) + そうです",
    explanation: "Menyatakan kesan dari penampilan atau tanda-tanda: 「kelihatannya ...」, 「sepertinya akan ...」. Contoh: おいしそう, 降りそう. Pengecualian: いい → よさそう, ない → なさそう.",
    examples: [
      ex("雨|が|降りそう|です。", "Sepertinya akan hujan."),
      ex("この|ケーキ|は|おいしそう|です。", "Kue ini kelihatannya enak."),
      ex("彼|は|元気そう|です。", "Dia kelihatannya sehat."),
    ],
    fill: { q: "このケーキは美味し＿＿＿ですね。（Kue ini kelihatannya enak ya.）", options: ["そう", "よう", "らしい", "みたい"], answer: "そう", explain: "Kata sifat-い (tanpa い) + そう = kelihatannya." },
    correction: { prompt: "Pilih kalimat yang berarti 「Sepertinya akan hujan.」", correct: "雨が降りそうです。", wrong: ["雨が降るそうです。", "雨が降りそうなです。"], explain: "降りそう (stem ます + そう) = kelihatannya akan. 降るそうです berarti 「katanya akan hujan」." },
  },
  {
    slug: "n4-sou-hearsay",
    title: "〜そうです (katanya)",
    pattern: "Bentuk biasa + そうです",
    explanation: "Menyampaikan kabar dari orang lain atau sumber: 「katanya ...」. Sering dengan 〜によると (menurut ...). Berbeda dengan そう yang berarti 「tampaknya」.",
    examples: [
      ex("天気予報|に|よると、|明日|は|雨|だ|そうです。", "Menurut ramalan cuaca, katanya besok hujan."),
      ex("田中さん|は|来月|結婚する|そうです。", "Katanya Tanaka-san akan menikah bulan depan."),
      ex("この|店|の|ラーメン|は|おいしい|そうです。", "Katanya ramen di toko ini enak."),
    ],
    fill: { q: "友達の話では、あの店は安い＿＿＿です。（Kata teman, toko itu murah.）", options: ["そう", "よう", "らしく", "ため"], answer: "そう", explain: "Bentuk biasa + そうです = katanya." },
    correction: { prompt: "Pilih kalimat yang berarti 「Katanya dia akan pulang ke negerinya.」", correct: "彼は国へ帰るそうです。", wrong: ["彼は国へ帰りそうです。", "彼は国へ帰るのそうです。"], explain: "Kabar dari orang lain: bentuk biasa (帰る) + そうです. 帰りそう berarti 「kelihatannya akan pulang」." },
  },
  {
    slug: "n4-you-mitai",
    title: "〜ようです / 〜みたいです (sepertinya)",
    pattern: "Bentuk biasa + ようです / みたいです (kata benda: 名詞 + の + ようです; kata sifat-な: 〜な + ようです)",
    explanation: "Dugaan berdasarkan pengamatan sendiri: 「sepertinya ...」. みたい lebih santai.",
    examples: [
      ex("あの|人|は|日本人|の|ようです。", "Orang itu sepertinya orang Jepang."),
      ex("外|は|雨|が|降って|いる|ようです。", "Di luar sepertinya sedang hujan."),
      ex("彼|は|疲れて|いる|みたいです。", "Dia sepertinya lelah."),
    ],
    fill: { q: "あの人は先生＿＿＿ようです。（Orang itu sepertinya guru.）", options: ["の", "な", "だ", "い"], answer: "の", explain: "Kata benda + の + ようです." },
    correction: { prompt: "Pilih kalimat yang benar: 「Sepertinya dia demam.」", correct: "熱があるようです。", wrong: ["熱があるのようです。", "熱がありようです。"], explain: "Kata kerja bentuk biasa + ようです (tanpa の)." },
  },

  /* ---------- Unit 8: terlalu, mudah/sulit, sebab, dugaan ---------- */
  {
    slug: "n4-sugiru",
    title: "〜すぎます (terlalu)",
    pattern: "Kata kerja (stem ます) / kata sifat (tanpa い・な) + すぎます",
    explanation: "Menyatakan sesuatu yang berlebihan: 「terlalu ...」. Biasanya bernada kurang baik.",
    examples: [
      ex("昨日|は|食べ|すぎました。", "Kemarin saya makan terlalu banyak."),
      ex("この|部屋|は|暑|すぎます。", "Kamar ini terlalu panas."),
      ex("この|問題|は|難し|すぎます。", "Soal ini terlalu sulit."),
    ],
    fill: { q: "この靴は小さ＿＿＿ます。（Sepatu ini terlalu kecil.）", options: ["すぎ", "そう", "やすい", "たい"], answer: "すぎ", explain: "Kata sifat (tanpa い) + すぎる." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kemarin saya minum terlalu banyak.」", correct: "昨日は飲みすぎました。", wrong: ["昨日は飲むすぎました。", "昨日は飲んですぎました。"], explain: "Stem ます (飲み) + すぎる." },
  },
  {
    slug: "n4-yasui-nikui",
    title: "〜やすい / 〜にくい (mudah / sulit)",
    pattern: "Kata kerja (stem ます) + やすい / にくい",
    explanation: "やすい: mudah dilakukan atau cenderung terjadi. にくい: sulit dilakukan. Keduanya berubah seperti kata sifat-い.",
    examples: [
      ex("この|ペン|は|書き|やすい|です。", "Pena ini mudah dipakai menulis."),
      ex("この|漢字|は|覚え|にくい|です。", "Kanji ini sulit dihafal."),
      ex("読み|やすい|本|を|探して|います。", "Saya mencari buku yang mudah dibaca."),
    ],
    fill: { q: "この靴は歩き＿＿＿です。（Sepatu ini mudah dipakai berjalan.）", options: ["やすい", "すぎ", "そう", "たい"], answer: "やすい", explain: "Stem ます + やすい = mudah ...." },
    correction: { prompt: "Pilih kalimat yang benar: 「Tulisan ini sulit dibaca.」", correct: "この字は読みにくいです。", wrong: ["この字は読むにくいです。", "この字は読んでにくいです。"], explain: "Stem ます (読み) + にくい." },
  },
  {
    slug: "n4-node",
    title: "〜ので (karena)",
    pattern: "Bentuk biasa + ので (kata benda / kata sifat-な: 〜なので)",
    explanation: "Menyatakan sebab dengan nada objektif dan sopan: 「karena ...」. Lebih lembut daripada から, cocok untuk alasan permintaan maaf atau penolakan.",
    examples: [
      ex("雨|が|降って|いる|ので、|家|に|います。", "Karena sedang hujan, saya di rumah."),
      ex("疲れた|ので、|早く|寝ます。", "Karena lelah, saya tidur lebih awal."),
      ex("日曜日|な|ので、|店|は|込んで|います。", "Karena hari Minggu, tokonya ramai."),
    ],
    fill: { q: "病気＿＿＿、学校を休みました。（Karena sakit, saya tidak masuk sekolah.）", options: ["なので", "だので", "でので", "のでは"], answer: "なので", explain: "Kata benda + なので." },
    correction: { prompt: "Pilih kalimat yang benar: 「Karena sibuk, saya tidak bisa pergi.」", correct: "忙しいので、行けません。", wrong: ["忙しいなので、行けません。", "忙しくので、行けません。"], explain: "Kata sifat-い + ので (tanpa な)." },
  },
  {
    slug: "n4-hazu",
    title: "〜はずです (seharusnya)",
    pattern: "Bentuk biasa + はずです (kata benda: の / kata sifat-な: な)",
    explanation: "Dugaan kuat berdasarkan alasan yang masuk akal: 「seharusnya ...」. Negatif: 〜はずがありません (「tidak mungkin ...」).",
    examples: [
      ex("田中さん|は|もうすぐ|来る|はず|です。", "Tanaka-san seharusnya sebentar lagi datang."),
      ex("彼|は|日本語|が|話せる|はず|です。", "Dia seharusnya bisa berbahasa Jepang."),
      ex("この|店|は|安い|はず|です。", "Toko ini seharusnya murah."),
    ],
    fill: { q: "彼は今日、家にいる＿＿＿です。（Dia seharusnya ada di rumah hari ini.）", options: ["はず", "つもり", "よう", "こと"], answer: "はず", explain: "Dugaan beralasan: 〜はずです." },
    correction: { prompt: "Pilih kalimat yang benar: 「Seharusnya dia sudah tahu.」", correct: "彼はもう知っているはずです。", wrong: ["彼はもう知っているはずがです。", "彼はもう知っているはずなです。"], explain: "Bentuk biasa + はずです; tidak ada が atau な setelah はず." },
  },
];

export const GRAMMAR_N4: GrammarEntry[] = DEFS.map((d) => ({
  key: `grammar:${d.slug}`,
  slug: d.slug,
  title: d.title,
  pattern: d.pattern,
  explanation: d.explanation,
  notes: d.notes ?? "",
  examples: d.examples,
  fill: d.fill,
  correction: d.correction,
  jlpt_level: "N4" as const,
}));
