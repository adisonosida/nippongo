export interface GrammarExample {
  /** kalimat Jepang dengan penanda potongan kata "|" (dipakai untuk latihan menyusun kalimat) */
  tokens: string[];
  jp: string;
  id: string;
}

export interface GrammarEntry {
  key: string;
  slug: string;
  title: string;
  pattern: string;
  explanation: string;
  notes: string;
  examples: GrammarExample[];
  fill: { q: string; options: string[]; answer: string; explain: string };
  correction: { prompt: string; correct: string; wrong: [string, string]; explain: string };
  jlpt_level: "N5" | "N4";
}

export const ex = (tokenized: string, id: string): GrammarExample => {
  const tokens = tokenized.split("|");
  return { tokens, jp: tokens.join(""), id };
};

export interface GrammarDef {
  slug: string;
  title: string;
  pattern: string;
  explanation: string;
  notes?: string;
  examples: GrammarExample[];
  fill: GrammarEntry["fill"];
  correction: GrammarEntry["correction"];
}

const DEFS: GrammarDef[] = [
  {
    slug: "desu",
    title: "です dan ではありません (kalimat nominal)",
    pattern: "A は B です / A は B ではありません",
    explanation:
      "です menutup kalimat sopan yang menyatakan 「A adalah B」. Bentuk negatifnya adalah ではありません (dalam percakapan sering じゃありません). Bentuk lampau: でした / ではありませんでした.",
    notes: "です tidak berubah menurut subjek (saya, kamu, dia) maupun jumlah.",
    examples: [
      ex("私|は|学生|です。", "Saya adalah pelajar."),
      ex("田中さん|は|先生|では|ありません。", "Tanaka-san bukan guru."),
      ex("これ|は|本|です。", "Ini adalah buku."),
    ],
    fill: { q: "私は日本人＿＿＿。（Saya bukan orang Jepang.）", options: ["ではありません", "です", "ですか", "でした"], answer: "ではありません", explain: "Kalimat negatif untuk kata benda memakai ではありません." },
    correction: { prompt: "Pilih kalimat yang benar untuk 「Saya bukan guru.」", correct: "私は先生ではありません。", wrong: ["私は先生ありません。", "私は先生ではありました。"], explain: "Negatif です adalah ではありません. ありません saja tidak dapat langsung mengikuti kata benda." },
  },
  {
    slug: "wa",
    title: "は (partikel topik)",
    pattern: "A は ...",
    explanation:
      "Partikel は (dibaca 「wa」, bukan 「ha」) menandai topik, yaitu hal yang sedang dibicarakan. Bagian setelahnya memberi informasi tentang topik itu.",
    examples: [
      ex("私|は|インドネシア人|です。", "Saya orang Indonesia."),
      ex("今日|は|暑い|です。", "Hari ini panas."),
      ex("山田さん|は|会社員|です。", "Yamada-san adalah karyawan perusahaan."),
    ],
    fill: { q: "私＿＿学生です。（Saya adalah pelajar.）", options: ["は", "を", "に", "で"], answer: "は", explain: "は menandai topik kalimat, 「私」." },
    correction: { prompt: "Pilih kalimat yang benar.", correct: "私は先生です。", wrong: ["私わ先生です。", "私は先生をです。"], explain: "Partikel topik selalu ditulis は meskipun dibaca 「wa」." },
  },
  {
    slug: "ka",
    title: "か (partikel tanya)",
    pattern: "Kalimat + か",
    explanation:
      "Menambahkan か di akhir kalimat mengubahnya menjadi pertanyaan ya/tidak. Tanda tanya tidak wajib. Kata tanya seperti 何 (apa), 誰 (siapa), どこ (di mana) juga diakhiri か.",
    examples: [
      ex("あなた|は|学生|です|か。", "Apakah Anda pelajar?"),
      ex("これ|は|何|です|か。", "Apa ini?"),
      ex("田中さん|は|どこ|に|います|か。", "Di mana Tanaka-san berada?"),
    ],
    fill: { q: "あなたは学生です＿＿。（Apakah Anda pelajar?）", options: ["か", "よ", "ね", "を"], answer: "か", explain: "か di akhir kalimat membentuk pertanyaan." },
    correction: { prompt: "Pilih kalimat tanya yang benar: 「Siapa nama Anda?」", correct: "お名前は何ですか。", wrong: ["お名前は何ですね。", "お名前は何かです。"], explain: "Pertanyaan diakhiri か. ね dipakai untuk meminta persetujuan, bukan bertanya." },
  },
  {
    slug: "no",
    title: "の (kepemilikan dan keterangan)",
    pattern: "A の B",
    explanation:
      "の menghubungkan dua kata benda: A menerangkan B. Paling sering menyatakan kepemilikan (「milik A」), tetapi juga asal, kategori, atau bahan.",
    examples: [
      ex("これ|は|私|の|本|です。", "Ini adalah buku saya."),
      ex("あれ|は|先生|の|車|です。", "Itu adalah mobil guru."),
      ex("山田さん|は|日本語|の|先生|です。", "Yamada-san adalah guru bahasa Jepang."),
    ],
    fill: { q: "これは＿＿＿本です。（Ini buku saya.）", options: ["私の", "私は", "私を", "私に"], answer: "私の", explain: "の menyatakan kepemilikan: 「buku milik saya」." },
    correction: { prompt: "Pilih kalimat yang benar: 「Ini payung saya.」", correct: "これは私の傘です。", wrong: ["これは私は傘です。", "これは私傘です。"], explain: "Kepemilikan dinyatakan dengan の di antara pemilik dan benda." },
  },
  {
    slug: "mo",
    title: "も (juga)",
    pattern: "A も ...",
    explanation:
      "も berarti 「juga」. Partikel ini menggantikan は, が, atau を, bukan ditambahkan di sebelahnya.",
    examples: [
      ex("私|も|学生|です。", "Saya juga pelajar."),
      ex("田中さん|も|日本人|です。", "Tanaka-san juga orang Jepang."),
      ex("コーヒー|も|飲み|ます。", "Saya juga minum kopi."),
    ],
    fill: { q: "私は学生です。田中さん＿＿学生です。（Tanaka-san juga pelajar.）", options: ["も", "は", "を", "の"], answer: "も", explain: "も = 「juga」, menggantikan は." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya juga makan roti.」", correct: "私もパンを食べます。", wrong: ["私はもパンを食べます。", "私もパンもを食べます。"], explain: "も menggantikan は; tidak digabung dengan partikel lain pada kata yang sama." },
  },
  {
    slug: "to",
    title: "と (dan / bersama)",
    pattern: "A と B / 人 と V",
    explanation:
      "と menghubungkan benda secara lengkap (「A dan B」) atau menyatakan teman beraktivitas (「bersama A」).",
    examples: [
      ex("パン|と|牛乳|を|買い|ます。", "Saya membeli roti dan susu."),
      ex("友達|と|学校|に|行き|ます。", "Saya pergi ke sekolah bersama teman."),
      ex("母|と|父|は|医者|です。", "Ibu dan ayah saya adalah dokter."),
    ],
    fill: { q: "友達＿＿＿映画を見ます。（Saya menonton film bersama teman.）", options: ["と", "を", "が", "の"], answer: "と", explain: "と menyatakan teman beraktivitas: 「bersama teman」." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya membeli apel dan jeruk mandarin.」", correct: "りんごとみかんを買います。", wrong: ["りんごをみかんを買います。", "りんごとみかんと買います。"], explain: "Gunakan と di antara benda, dan を hanya sekali setelah benda terakhir." },
  },
  {
    slug: "ga",
    title: "が (subjek dan objek perasaan)",
    pattern: "A が ...",
    explanation:
      "が menandai subjek baru atau yang ditonjolkan, dan dipakai dengan kata sifat/kata kerja perasaan seperti 好き (suka), 嫌い (tidak suka), ある/いる (ada), わかる (mengerti).",
    examples: [
      ex("雨|が|降って|います。", "Hujan sedang turun."),
      ex("私|は|猫|が|好き|です。", "Saya suka kucing."),
      ex("あそこ|に|犬|が|います。", "Di sana ada anjing."),
    ],
    fill: { q: "私は音楽＿＿好きです。（Saya suka musik.）", options: ["が", "を", "に", "で"], answer: "が", explain: "好き memakai が untuk hal yang disukai." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya suka ikan.」", correct: "私は魚が好きです。", wrong: ["私は魚を好きです。", "私は魚に好きです。"], explain: "Objek yang disukai ditandai が, bukan を." },
  },
  {
    slug: "wo",
    title: "を (partikel objek)",
    pattern: "Objek を Kata kerja",
    explanation:
      "を menandai objek langsung dari kata kerja transitif (benda yang dimakan, dibaca, dibeli, dst.). Ditulis を tetapi dibaca 「o」.",
    examples: [
      ex("パン|を|食べ|ます。", "Saya makan roti."),
      ex("水|を|飲み|ます。", "Saya minum air."),
      ex("日本語|を|勉強し|ます。", "Saya belajar bahasa Jepang."),
    ],
    fill: { q: "毎日水＿＿飲みます。（Setiap hari saya minum air.）", options: ["を", "が", "に", "へ"], answer: "を", explain: "水 adalah objek dari 飲みます, ditandai を." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya membaca buku.」", correct: "本を読みます。", wrong: ["本が読みます。", "本に読みます。"], explain: "Objek langsung kata kerja memakai を." },
  },
  {
    slug: "ni",
    title: "に (waktu, tujuan, dan lokasi keberadaan)",
    pattern: "Waktu に V / Tempat に V / Tempat に Benda が ある",
    explanation:
      "に menandai titik waktu yang pasti (jam, tanggal), tujuan pergerakan (行く, 来る, 帰る), dan lokasi keberadaan dengan あります/います.",
    examples: [
      ex("七時|に|起き|ます。", "Saya bangun jam tujuh."),
      ex("学校|に|行き|ます。", "Saya pergi ke sekolah."),
      ex("机|の|上|に|本|が|あります。", "Ada buku di atas meja."),
    ],
    fill: { q: "八時＿＿＿学校へ行きます。（Saya pergi ke sekolah jam delapan.）", options: ["に", "を", "で", "と"], answer: "に", explain: "Titik waktu yang pasti ditandai に." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya bangun jam enam.」", correct: "六時に起きます。", wrong: ["六時で起きます。", "六時を起きます。"], explain: "Jam yang pasti memakai に." },
  },
  {
    slug: "de-tempat",
    title: "で (tempat berlangsungnya kegiatan)",
    pattern: "Tempat で Kegiatan",
    explanation:
      "で menandai tempat di mana suatu kegiatan berlangsung. Bandingkan: に untuk tempat keberadaan/tujuan, で untuk tempat beraktivitas.",
    examples: [
      ex("図書館|で|本|を|読み|ます。", "Saya membaca buku di perpustakaan."),
      ex("レストラン|で|昼ご飯|を|食べ|ます。", "Saya makan siang di restoran."),
      ex("公園|で|友達|と|遊び|ます。", "Saya bermain dengan teman di taman."),
    ],
    fill: { q: "図書館＿＿本を読みます。（Saya membaca buku di perpustakaan.）", options: ["で", "に", "を", "が"], answer: "で", explain: "Tempat kegiatan membaca ditandai で." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya makan di restoran.」", correct: "レストランで食べます。", wrong: ["レストランに食べます。", "レストランを食べます。"], explain: "Tempat berlangsungnya kegiatan memakai で." },
  },
  {
    slug: "de-alat",
    title: "で (alat, cara, dan bahasa)",
    pattern: "Alat で V",
    explanation:
      "で juga menandai alat atau cara (naik apa, dengan apa) dan bahasa yang dipakai.",
    examples: [
      ex("バス|で|学校|に|行き|ます。", "Saya pergi ke sekolah naik bus."),
      ex("箸|で|ご飯|を|食べ|ます。", "Saya makan nasi dengan sumpit."),
      ex("日本語|で|話し|ます。", "Saya berbicara dalam bahasa Jepang."),
    ],
    fill: { q: "ペン＿＿＿名前を書きます。（Saya menulis nama dengan pena.）", options: ["で", "を", "に", "と"], answer: "で", explain: "で menandai alat: 「dengan pena」." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya pergi ke kantor naik kereta.」", correct: "電車で会社に行きます。", wrong: ["電車を会社に行きます。", "電車に会社に行きます。"], explain: "Kendaraan/alat ditandai で." },
  },
  {
    slug: "he",
    title: "へ (arah)",
    pattern: "Tempat へ 行く / 来る / 帰る",
    explanation:
      "へ menyatakan arah pergerakan. Ditulis へ tetapi dibaca 「e」. Dengan kata kerja gerak, へ dan に dapat saling menggantikan.",
    examples: [
      ex("明日|東京|へ|行き|ます。", "Besok saya pergi ke Tokyo."),
      ex("家|へ|帰り|ます。", "Saya pulang ke rumah."),
      ex("日本|へ|来|ました。", "Saya datang ke Jepang."),
    ],
    fill: { q: "友達は日本＿＿来ました。（Teman saya datang ke Jepang.）", options: ["へ", "を", "で", "が"], answer: "へ", explain: "へ menyatakan arah kedatangan." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya pulang ke rumah.」", correct: "家へ帰ります。", wrong: ["家をへ帰ります。", "家へを帰ります。"], explain: "Arah ditandai へ saja; tidak digabung dengan を." },
  },
  {
    slug: "kara-made",
    title: "から dan まで (dari dan sampai)",
    pattern: "A から B まで",
    explanation:
      "から menandai titik awal (waktu/tempat) dan まで titik akhir. Keduanya sering dipakai berpasangan.",
    examples: [
      ex("九時|から|五時|まで|働き|ます。", "Saya bekerja dari jam sembilan sampai jam lima."),
      ex("東京|から|大阪|まで|三時間|です。", "Dari Tokyo sampai Osaka tiga jam."),
      ex("月曜日|から|金曜日|まで|学校|です。", "Sekolah dari hari Senin sampai Jumat."),
    ],
    fill: { q: "九時＿＿五時まで働きます。（Saya bekerja dari jam sembilan sampai jam lima.）", options: ["から", "まで", "に", "で"], answer: "から", explain: "から = titik awal." },
    correction: { prompt: "Pilih kalimat yang benar: 「Dari rumah sampai stasiun lima menit.」", correct: "家から駅まで五分です。", wrong: ["家まで駅から五分です。", "家に駅まで五分です。"], explain: "から untuk awal, まで untuk akhir." },
  },
  {
    slug: "kosoado",
    title: "これ・それ・あれ・どれ (kata tunjuk benda)",
    pattern: "これ / それ / あれ / どれ",
    explanation:
      "これ = ini (dekat pembicara). それ = itu (dekat lawan bicara). あれ = itu (jauh dari keduanya). どれ = yang mana. Pola yang sama: ここ/そこ/あそこ/どこ (tempat), この/その/あの/どの (sebelum kata benda).",
    examples: [
      ex("これ|は|私|の|かばん|です。", "Ini adalah tas saya."),
      ex("それ|は|何|です|か。", "Apa itu? (dekat lawan bicara)"),
      ex("あれ|は|学校|です。", "Itu (di kejauhan) adalah sekolah."),
    ],
    fill: { q: "（Jauh dari pembicara dan lawan bicara）＿＿は駅です。", options: ["あれ", "これ", "それ", "どれ"], answer: "あれ", explain: "あれ dipakai untuk benda yang jauh dari kedua orang." },
    correction: { prompt: "Anda menunjuk benda yang dekat dengan lawan bicara: 「Apa itu?」", correct: "それは何ですか。", wrong: ["これは何ですか。", "あれは何ですか。"], explain: "それ dipakai untuk benda yang dekat dengan lawan bicara." },
  },
  {
    slug: "arimasu-imasu",
    title: "あります dan います (ada)",
    pattern: "Tempat に Benda が あります / Makhluk hidup が います",
    explanation:
      "あります dipakai untuk benda mati (termasuk tumbuhan) dan います untuk makhluk hidup (manusia, hewan). Lokasi ditandai に dan hal yang ada ditandai が.",
    examples: [
      ex("部屋|に|机|が|あります。", "Di kamar ada meja."),
      ex("公園|に|子供|が|います。", "Di taman ada anak-anak."),
      ex("私|は|兄|が|二人|います。", "Saya punya dua kakak laki-laki."),
    ],
    fill: { q: "庭に猫＿＿＿。（Di halaman ada kucing.）", options: ["います", "あります", "です", "します"], answer: "います", explain: "Kucing adalah makhluk hidup, jadi memakai います." },
    correction: { prompt: "Pilih kalimat yang benar: 「Ada buku di atas meja.」", correct: "机の上に本があります。", wrong: ["机の上に本がいます。", "机の上で本があります。"], explain: "Buku adalah benda mati (あります), dan lokasi keberadaan memakai に." },
  },
  {
    slug: "masu-form",
    title: "Bentuk ます (kata kerja sopan)",
    pattern: "V (bentuk ます)",
    explanation:
      "Bentuk sopan kata kerja untuk kejadian sekarang/akan datang. Golongan 1: ubah akhiran u menjadi i + ます (のむ → のみます). Golongan 2: buang る + ます (たべる → たべます). Golongan 3: する → します, くる → きます.",
    examples: [
      ex("毎日|朝ご飯|を|食べ|ます。", "Setiap hari saya sarapan."),
      ex("私|は|七時|に|起き|ます。", "Saya bangun jam tujuh."),
      ex("友達|と|映画|を|見|ます。", "Saya menonton film bersama teman."),
    ],
    fill: { q: "毎日コーヒーを飲み＿＿。（Setiap hari saya minum kopi.）", options: ["ます", "ません", "ました", "でした"], answer: "ます", explain: "のむ → のみ + ます." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya makan roti.」", correct: "パンを食べます。", wrong: ["パンを食べるます。", "パンを食べいます。"], explain: "Golongan 2: buang る dari 食べる lalu tambah ます." },
  },
  {
    slug: "masen-mashita",
    title: "ません, ました, ませんでした",
    pattern: "ます → ません (negatif) / ました (lampau) / ませんでした (negatif lampau)",
    explanation:
      "Dari bentuk ます: ません (tidak), ました (sudah), ませんでした (tidak/belum pernah di masa lalu).",
    examples: [
      ex("私|は|肉|を|食べ|ません。", "Saya tidak makan daging."),
      ex("昨日|映画|を|見|ました。", "Kemarin saya menonton film."),
      ex("朝ご飯|を|食べ|ませんでした。", "Saya tidak sarapan."),
    ],
    fill: { q: "昨日は学校に行き＿＿＿＿。（Kemarin saya tidak pergi ke sekolah.）", options: ["ませんでした", "ません", "ました", "ます"], answer: "ませんでした", explain: "Negatif + lampau = ませんでした." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kemarin saya makan sushi.」", correct: "昨日、寿司を食べました。", wrong: ["昨日、寿司を食べます。", "昨日、寿司を食べません。"], explain: "「Kemarin」 menandakan lampau, sehingga memakai ました." },
  },
  {
    slug: "i-adj",
    title: "Kata sifat-い",
    pattern: "Adj-い です / ～くないです / ～かったです",
    explanation:
      "Kata sifat-い berakhiran い (おもしろい, 高い, 寒い). Negatif: い → くない. Lampau: い → かった. Untuk sopan tambahkan です. Pengecualian: いい (bagus) menjadi よくない / よかった.",
    examples: [
      ex("この|本|は|おもしろい|です。", "Buku ini menarik."),
      ex("この|店|は|安く|ないです。", "Toko ini tidak murah."),
      ex("昨日|は|寒かった|です。", "Kemarin dingin."),
    ],
    fill: { q: "この映画はおもしろ＿＿ないです。（Film ini tidak menarik.）", options: ["く", "かっ", "では", "に"], answer: "く", explain: "Negatif kata sifat-い: い → く + ない." },
    correction: { prompt: "Pilih kalimat yang benar: 「Kemarin dingin.」", correct: "昨日は寒かったです。", wrong: ["昨日は寒いでした。", "昨日は寒かったでした。"], explain: "Lampau kata sifat-い: い → かった, lalu です (bukan でした)." },
  },
  {
    slug: "na-adj",
    title: "Kata sifat-な",
    pattern: "Adj-な + Benda / Adj-な です",
    explanation:
      "Kata sifat-な tidak berakhir い (静か, きれい, 元気, 有名). Sebelum kata benda ditambah な. Negatif: ではありません, lampau: でした.",
    notes: "きれい dan きらい berakhiran い, tetapi termasuk kata sifat-な.",
    examples: [
      ex("東京|は|にぎやか|です。", "Tokyo ramai."),
      ex("静かな|町|です。", "Ini kota yang tenang."),
      ex("この|部屋|は|きれい|では|ありません。", "Kamar ini tidak bersih."),
    ],
    fill: { q: "＿＿＿町です。（Ini kota yang tenang.）", options: ["静かな", "静かい", "静かの", "静かに"], answer: "静かな", explain: "Sebelum kata benda, kata sifat-な memakai な." },
    correction: { prompt: "Pilih kalimat yang benar: 「Ini kamar yang bersih.」", correct: "きれいな部屋です。", wrong: ["きれいい部屋です。", "きれいの部屋です。"], explain: "きれい adalah kata sifat-な, sehingga menjadi きれいな + benda." },
  },
  {
    slug: "te-form",
    title: "Bentuk て",
    pattern: "V て + ...",
    explanation:
      "Bentuk て menyambung beberapa kegiatan (「lalu」). Golongan 1: う・つ・る → って; む・ぶ・ぬ → んで; く → いて (行く → 行って); ぐ → いで; す → して. Golongan 2: buang る + て. Golongan 3: して, きて.",
    examples: [
      ex("朝|起きて、|顔を|洗います。", "Setelah bangun pagi, saya mencuci muka."),
      ex("本|を|読んで、|寝ます。", "Saya membaca buku lalu tidur."),
      ex("友達|に|会って、|映画|を|見ます。", "Saya bertemu teman lalu menonton film."),
    ],
    fill: { q: "本を読＿＿＿、寝ます。（Saya membaca buku lalu tidur.）", options: ["んで", "って", "いて", "して"], answer: "んで", explain: "Golongan 1 berakhiran む → んで." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya minum teh lalu tidur.」", correct: "お茶を飲んで寝ます。", wrong: ["お茶を飲みて寝ます。", "お茶を飲って寝ます。"], explain: "飲む (akhiran む) berubah menjadi 飲んで." },
  },
  {
    slug: "te-kudasai",
    title: "～てください (permintaan)",
    pattern: "V て + ください",
    explanation:
      "Dipakai untuk meminta atau menyuruh dengan sopan: 「Tolong ...」.",
    examples: [
      ex("ここ|に|名前|を|書いて|ください。", "Tolong tulis nama di sini."),
      ex("ちょっと|待って|ください。", "Tolong tunggu sebentar."),
      ex("もう|一度|言って|ください。", "Tolong katakan sekali lagi."),
    ],
    fill: { q: "少し待＿＿＿ください。（Tolong tunggu sebentar.）", options: ["って", "んで", "いて", "して"], answer: "って", explain: "待つ (akhiran つ) → 待って." },
    correction: { prompt: "Pilih kalimat yang benar: 「Tolong baca buku ini.」", correct: "この本を読んでください。", wrong: ["この本を読みてください。", "この本を読むください。"], explain: "読む → 読んで + ください." },
  },
  {
    slug: "te-imasu",
    title: "～ています (sedang / keadaan)",
    pattern: "V て + います",
    explanation:
      "Menyatakan kegiatan yang sedang berlangsung (「sedang ...」) atau keadaan yang berlangsung terus (tinggal, bekerja, menikah).",
    examples: [
      ex("今、|勉強して|います。", "Sekarang saya sedang belajar."),
      ex("東京|に|住んで|います。", "Saya tinggal di Tokyo."),
      ex("雨|が|降って|います。", "Hujan sedang turun."),
    ],
    fill: { q: "いま、テレビを見て＿＿＿。（Sekarang saya sedang menonton TV.）", options: ["います", "あります", "です", "ます"], answer: "います", explain: "～ています = sedang melakukan." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya tinggal di Osaka.」", correct: "大阪に住んでいます。", wrong: ["大阪に住みています。", "大阪を住んでいます。"], explain: "住む → 住んで + います; tempat tinggal ditandai に." },
  },
  {
    slug: "nai-form",
    title: "Bentuk ない (negatif non-formal)",
    pattern: "V ない",
    explanation:
      "Negatif non-formal. Golongan 1: akhiran u → a + ない (のむ → のまない; khusus かう → かわない). Golongan 2: buang る + ない (たべない). する → しない, くる → こない.",
    examples: [
      ex("私|は|肉|を|食べ|ない。", "Saya tidak makan daging."),
      ex("明日|は|学校|に|行か|ない。", "Besok saya tidak pergi ke sekolah."),
      ex("今日|は|何|も|飲ま|ない。", "Hari ini saya tidak minum apa pun."),
    ],
    fill: { q: "明日は学校に行＿＿＿。（Besok saya tidak pergi ke sekolah.）", options: ["かない", "きない", "くない", "けない"], answer: "かない", explain: "行く → 行か + ない." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya tidak minum kopi.」", correct: "コーヒーを飲まない。", wrong: ["コーヒーを飲みない。", "コーヒーを飲むない。"], explain: "飲む → 飲ま + ない." },
  },
  {
    slug: "naide-kudasai",
    title: "～ないでください (larangan sopan)",
    pattern: "V ない + でください",
    explanation:
      "Dipakai untuk meminta orang lain tidak melakukan sesuatu: 「Tolong jangan ...」.",
    examples: [
      ex("ここ|で|写真|を|撮ら|ない|で|ください。", "Tolong jangan mengambil foto di sini."),
      ex("遅れ|ない|で|ください。", "Tolong jangan terlambat."),
      ex("心配し|ない|で|ください。", "Tolong jangan khawatir."),
    ],
    fill: { q: "ここで走ら＿＿＿＿ください。（Tolong jangan berlari di sini.）", options: ["ないで", "なくて", "ません", "ない"], answer: "ないで", explain: "Larangan sopan = bentuk ない + でください." },
    correction: { prompt: "Pilih kalimat yang benar: 「Tolong jangan masuk.」", correct: "入らないでください。", wrong: ["入るないでください。", "入りないでください。"], explain: "入る → 入ら + ないでください." },
  },
  {
    slug: "ta-form",
    title: "Bentuk た (lampau non-formal)",
    pattern: "V た",
    explanation:
      "Bentuk lampau non-formal. Dibentuk dengan pola yang sama seperti bentuk て, hanya て → た dan で → だ.",
    examples: [
      ex("昨日|映画|を|見|た。", "Kemarin saya menonton film."),
      ex("朝ご飯|を|食べ|た。", "Saya sudah sarapan."),
      ex("友達|に|会っ|た。", "Saya bertemu teman."),
    ],
    fill: { q: "昨日、友達と話＿＿。（Kemarin saya berbicara dengan teman.）", options: ["した", "して", "さない", "します"], answer: "した", explain: "話す → 話した." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya sudah minum air.」", correct: "水を飲んだ。", wrong: ["水を飲った。", "水を飲みた。"], explain: "飲む → 飲んだ (akhiran む → んだ)." },
  },
  {
    slug: "jisho-form",
    title: "Bentuk kamus (辞書形)",
    pattern: "V (bentuk kamus)",
    explanation:
      "Bentuk dasar kata kerja yang tercantum di kamus; juga dipakai sebagai bentuk sekarang/akan datang non-formal. Golongan 1 berakhiran -u (かく, のむ, はなす), golongan 2 berakhiran -iru/-eru (たべる, みる), golongan 3: する, くる.",
    examples: [
      ex("私|は|毎日|本|を|読む。", "Saya membaca buku setiap hari."),
      ex("夏|は|海|に|行く。", "Saat musim panas saya pergi ke laut."),
      ex("朝|は|パン|を|食べる。", "Pagi hari saya makan roti."),
    ],
    fill: { q: "「食べます」の辞書形は＿＿＿です。（Bentuk kamus dari 食べます.）", options: ["食べる", "食べない", "食べた", "食べて"], answer: "食べる", explain: "Bentuk kamus dari 食べます adalah 食べる." },
    correction: { prompt: "Pilih kalimat non-formal yang benar: 「Saya minum air setiap hari.」", correct: "毎日水を飲む。", wrong: ["毎日水を飲みる。", "毎日水を飲ます。"], explain: "Bentuk kamus dari 飲みます adalah 飲む." },
  },
  {
    slug: "tai",
    title: "～たいです (ingin melakukan)",
    pattern: "V (bentuk ます tanpa ます) + たい",
    explanation:
      "Menyatakan keinginan pembicara: 「ingin ...」. Objek dapat ditandai を atau が. たい berubah seperti kata sifat-い: たくない, たかった.",
    examples: [
      ex("日本|へ|行き|たい|です。", "Saya ingin pergi ke Jepang."),
      ex("水|が|飲み|たい|です。", "Saya ingin minum air."),
      ex("何|を|食べ|たい|です|か。", "Ingin makan apa?"),
    ],
    fill: { q: "日本へ行き＿＿＿です。（Saya ingin pergi ke Jepang.）", options: ["たい", "たく", "たかった", "ます"], answer: "たい", explain: "行きます → 行き + たい." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya ingin makan sushi.」", correct: "寿司を食べたいです。", wrong: ["寿司を食べるたいです。", "寿司を食べますたいです。"], explain: "たい menempel pada bentuk ます tanpa ます: 食べ + たい." },
  },
  {
    slug: "mashou",
    title: "～ましょう (ajakan)",
    pattern: "V (ます) → ましょう",
    explanation:
      "Mengajak: 「Mari ...」. Bentuk ませんか lebih halus: 「Maukah Anda ...?」.",
    examples: [
      ex("一緒|に|行き|ましょう。", "Mari pergi bersama."),
      ex("少し|休み|ましょう。", "Mari istirahat sebentar."),
      ex("駅|で|会い|ましょう。", "Mari bertemu di stasiun."),
    ],
    fill: { q: "一緒に昼ご飯を食べ＿＿＿＿。（Mari makan siang bersama.）", options: ["ましょう", "ません", "ました", "ます"], answer: "ましょう", explain: "Ajakan = ます → ましょう." },
    correction: { prompt: "Pilih kalimat yang benar: 「Mari belajar.」", correct: "勉強しましょう。", wrong: ["勉強しますしょう。", "勉強するましょう。"], explain: "します → しましょう." },
  },
  {
    slug: "suki-jouzu",
    title: "～が好き / 上手 / 下手",
    pattern: "A は B が 好き / 上手 / 下手 です",
    explanation:
      "Menyatakan suka (好き), pandai (上手), atau kurang pandai (下手). Hal yang disukai atau dikuasai ditandai が.",
    examples: [
      ex("私|は|料理|が|好き|です。", "Saya suka memasak."),
      ex("妹|は|歌|が|上手|です。", "Adik perempuan saya pandai menyanyi."),
      ex("私|は|運動|が|下手|です。", "Saya kurang pandai berolahraga."),
    ],
    fill: { q: "姉は料理＿＿＿上手です。（Kakak perempuan saya pandai memasak.）", options: ["が", "を", "に", "で"], answer: "が", explain: "上手 memakai が untuk keterampilan." },
    correction: { prompt: "Pilih kalimat yang benar: 「Saya pandai bahasa Inggris.」", correct: "私は英語が上手です。", wrong: ["私は英語を上手です。", "私は英語で上手です。"], explain: "Keterampilan ditandai が dengan 上手/下手." },
  },
  {
    slug: "kara-alasan",
    title: "から (alasan)",
    pattern: "Alasan から、Akibat",
    explanation:
      "Kalimat alasan diakhiri から (「karena ...」), lalu kalimat akibat. Jangan tertukar dengan から yang berarti 「dari」: letaknya di akhir kalimat alasan.",
    examples: [
      ex("雨です|から、|家に|います。", "Karena hujan, saya di rumah."),
      ex("忙しいです|から、|行きません。", "Karena sibuk, saya tidak pergi."),
      ex("安いです|から、|買います。", "Karena murah, saya membelinya."),
    ],
    fill: { q: "寒いです＿＿＿、コートを着ます。（Karena dingin, saya memakai mantel.）", options: ["から", "まで", "より", "へ"], answer: "から", explain: "から di akhir klausa alasan berarti 「karena」." },
    correction: { prompt: "Pilih kalimat yang benar: 「Karena sakit, saya libur.」", correct: "病気ですから、休みます。", wrong: ["病気ですまで、休みます。", "病気ですを、休みます。"], explain: "Klausa alasan diakhiri から." },
  },
];

export const GRAMMAR: GrammarEntry[] = DEFS.map((d) => ({
  key: `grammar:${d.slug}`,
  slug: d.slug,
  title: d.title,
  pattern: d.pattern,
  explanation: d.explanation,
  notes: d.notes ?? "",
  examples: d.examples,
  fill: d.fill,
  correction: d.correction,
  jlpt_level: "N5" as const,
}));
