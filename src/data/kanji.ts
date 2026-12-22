export interface KanjiEntry {
  key: string;
  character: string;
  onyomi: string;
  kunyomi: string;
  meaning: string;
  stroke_count: number;
  example_word: string;
  example_reading: string;
  example_meaning: string;
  example_sentence: string;
  example_sentence_id: string;
  jlpt_level: "N5" | "N4";
}

/**
 * Format: kanji|onyomi|kunyomi|arti|jumlah goresan|kata contoh|bacaan kata|arti kata|kalimat contoh|terjemahan
 * Catatan: daftar ini disusun sebagai kanji dasar level pemula (N5). JLPT tidak lagi merilis daftar
 * kanji resmi, sehingga daftar ini bersifat tidak resmi.
 */
const RAW = `
日|ニチ・ジツ|ひ・か|hari; matahari|4|日本|にほん|Jepang|今日はいい天気です。|Hari ini cuacanya bagus.
月|ゲツ・ガツ|つき|bulan; bulan (kalender)|4|月曜日|げつようび|hari Senin|来月、日本へ行きます。|Bulan depan saya pergi ke Jepang.
火|カ|ひ|api|4|火曜日|かようび|hari Selasa|火に気をつけてください。|Hati-hati dengan api.
水|スイ|みず|air|4|水曜日|すいようび|hari Rabu|水を飲みます。|Saya minum air.
木|モク・ボク|き|pohon; kayu|4|木曜日|もくようび|hari Kamis|大きい木があります。|Ada pohon yang besar.
金|キン・コン|かね|emas; uang|8|金曜日|きんようび|hari Jumat|お金がありません。|Saya tidak punya uang.
土|ド・ト|つち|tanah|3|土曜日|どようび|hari Sabtu|土曜日に友達と会います。|Hari Sabtu saya bertemu teman.
一|イチ・イツ|ひと(つ)|satu|1|一月|いちがつ|Januari|りんごを一つください。|Tolong beri saya satu apel.
二|ニ|ふた(つ)|dua|2|二人|ふたり|dua orang|二人で行きます。|Kami pergi berdua.
三|サン|み(っつ)|tiga|3|三月|さんがつ|Maret|三時に会いましょう。|Mari bertemu jam tiga.
四|シ|よ(っつ)・よん|empat|5|四月|しがつ|April|四人家族です。|Keluarga saya empat orang.
五|ゴ|いつ(つ)|lima|4|五日|いつか|tanggal lima|五人で食べます。|Kami makan berlima.
六|ロク|む(っつ)|enam|4|六月|ろくがつ|Juni|六時に起きます。|Saya bangun jam enam.
七|シチ|なな(つ)|tujuh|2|七時|しちじ|jam tujuh|七時に家を出ます。|Saya keluar rumah jam tujuh.
八|ハチ|や(っつ)|delapan|2|八月|はちがつ|Agustus|八時に学校へ行きます。|Saya pergi ke sekolah jam delapan.
九|キュウ・ク|ここの(つ)|sembilan|2|九月|くがつ|September|九時に寝ます。|Saya tidur jam sembilan.
十|ジュウ|とお|sepuluh|2|十月|じゅうがつ|Oktober|十分待ちました。|Saya menunggu sepuluh menit.
百|ヒャク|—|seratus|6|三百|さんびゃく|tiga ratus|この本は三百円です。|Buku ini tiga ratus yen.
千|セン|ち|seribu|3|千円|せんえん|seribu yen|これは千円です。|Ini seribu yen.
万|マン|—|sepuluh ribu|3|一万円|いちまんえん|sepuluh ribu yen|一万円を持っています。|Saya punya sepuluh ribu yen.
円|エン|まる(い)|yen; bulat|4|百円|ひゃくえん|seratus yen|りんごは百円です。|Apel itu seratus yen.
年|ネン|とし|tahun|6|来年|らいねん|tahun depan|来年、日本へ行きます。|Tahun depan saya pergi ke Jepang.
時|ジ|とき|waktu; jam|10|時間|じかん|waktu|時間がありません。|Saya tidak punya waktu.
分|フン・ブン|わ(ける)|menit; bagian|4|五分|ごふん|lima menit|十分待ってください。|Tolong tunggu sepuluh menit.
半|ハン|なか(ば)|setengah|5|半分|はんぶん|separuh|三時半に会います。|Kita bertemu jam setengah empat.
今|コン・キン|いま|sekarang|4|今日|きょう|hari ini|今、何時ですか。|Sekarang jam berapa?
先|セン|さき|sebelumnya; ujung|6|先生|せんせい|guru|先週、映画を見ました。|Minggu lalu saya menonton film.
週|シュウ|—|minggu|11|今週|こんしゅう|minggu ini|来週テストがあります。|Minggu depan ada ujian.
毎|マイ|—|setiap|6|毎日|まいにち|setiap hari|毎日日本語を勉強します。|Saya belajar bahasa Jepang setiap hari.
人|ジン・ニン|ひと|orang|2|日本人|にほんじん|orang Jepang|あの人は先生です。|Orang itu adalah guru.
男|ダン・ナン|おとこ|laki-laki|7|男の人|おとこのひと|pria|男の子が走っています。|Anak laki-laki sedang berlari.
女|ジョ・ニョ|おんな|perempuan|3|女の人|おんなのひと|wanita|女の人は私の母です。|Wanita itu adalah ibu saya.
子|シ・ス|こ|anak|3|子供|こども|anak-anak|子供が公園で遊んでいます。|Anak-anak bermain di taman.
友|ユウ|とも|teman|4|友達|ともだち|teman|友達と映画を見ます。|Saya menonton film bersama teman.
父|フ|ちち|ayah|4|お父さん|おとうさん|ayah|父は会社員です。|Ayah saya karyawan perusahaan.
母|ボ|はは|ibu|5|お母さん|おかあさん|ibu|母は料理が上手です。|Ibu saya pandai memasak.
大|ダイ・タイ|おお(きい)|besar|3|大学|だいがく|universitas|大きい犬がいます。|Ada anjing yang besar.
小|ショウ|ちい(さい)・こ|kecil|3|小学校|しょうがっこう|sekolah dasar|小さい猫がいます。|Ada kucing yang kecil.
中|チュウ・ジュウ|なか|tengah; dalam|4|中国|ちゅうごく|Tiongkok|かばんの中に本があります。|Ada buku di dalam tas.
高|コウ|たか(い)|tinggi; mahal|10|高校|こうこう|SMA|この山は高いです。|Gunung ini tinggi.
安|アン|やす(い)|murah; aman|6|安心|あんしん|tenang; lega|この店は安いです。|Toko ini murah.
新|シン|あたら(しい)|baru|13|新聞|しんぶん|koran|新しい車を買いました。|Saya membeli mobil baru.
古|コ|ふる(い)|lama; tua|5|古い本|ふるいほん|buku tua|この家は古いです。|Rumah ini tua.
長|チョウ|なが(い)|panjang; kepala|8|社長|しゃちょう|direktur utama|この川は長いです。|Sungai ini panjang.
多|タ|おお(い)|banyak|6|多分|たぶん|mungkin|この町は人が多いです。|Kota ini banyak orangnya.
少|ショウ|すく(ない)・すこ(し)|sedikit|4|少し|すこし|sedikit|少し待ってください。|Tolong tunggu sebentar.
上|ジョウ|うえ・あ(がる)|atas|3|上手|じょうず|pandai|机の上に本があります。|Ada buku di atas meja.
下|カ・ゲ|した・さ(がる)|bawah|3|下手|へた|kurang pandai|椅子の下に猫がいます。|Ada kucing di bawah kursi.
左|サ|ひだり|kiri|5|左手|ひだりて|tangan kiri|左に曲がってください。|Tolong belok kiri.
右|ウ・ユウ|みぎ|kanan|5|右手|みぎて|tangan kanan|右に銀行があります。|Di sebelah kanan ada bank.
前|ゼン|まえ|depan; sebelum|9|午前|ごぜん|pagi (AM)|駅の前で会いましょう。|Mari bertemu di depan stasiun.
後|ゴ・コウ|あと・うし(ろ)|belakang; sesudah|9|午後|ごご|siang-sore (PM)|食事の後で薬を飲みます。|Saya minum obat setelah makan.
外|ガイ・ゲ|そと|luar|5|外国|がいこく|negara asing|外は雨です。|Di luar hujan.
東|トウ|ひがし|timur|8|東京|とうきょう|Tokyo|東京に住んでいます。|Saya tinggal di Tokyo.
西|セイ・サイ|にし|barat|6|西口|にしぐち|pintu barat|西の空が赤いです。|Langit di barat berwarna merah.
南|ナン|みなみ|selatan|9|南口|みなみぐち|pintu selatan|南に行きます。|Saya pergi ke selatan.
北|ホク|きた|utara|5|北海道|ほっかいどう|Hokkaido|北は寒いです。|Di utara dingin.
国|コク|くに|negara|8|外国|がいこく|negara asing|私の国は暑いです。|Negara saya panas.
学|ガク|まな(ぶ)|belajar|8|学生|がくせい|pelajar|学校で日本語を勉強します。|Saya belajar bahasa Jepang di sekolah.
校|コウ|—|sekolah|10|学校|がっこう|sekolah|私の学校は駅の近くです。|Sekolah saya dekat stasiun.
生|セイ・ショウ|い(きる)・う(まれる)・なま|hidup; lahir; mentah|5|学生|がくせい|pelajar|私は東京で生まれました。|Saya lahir di Tokyo.
本|ホン|もと|buku; asal|5|日本|にほん|Jepang|この本はおもしろいです。|Buku ini menarik.
見|ケン|み(る)|melihat|7|見物|けんぶつ|melihat-lihat; tamasya|映画を見ます。|Saya menonton film.
行|コウ・ギョウ|い(く)・おこな(う)|pergi|6|旅行|りょこう|perjalanan|学校へ行きます。|Saya pergi ke sekolah.
来|ライ|く(る)|datang|7|来年|らいねん|tahun depan|友達が来ます。|Teman saya datang.
出|シュツ|で(る)・だ(す)|keluar|5|出口|でぐち|pintu keluar|七時に家を出ます。|Saya keluar rumah jam tujuh.
入|ニュウ|い(る)・はい(る)|masuk|2|入口|いりぐち|pintu masuk|部屋に入ります。|Saya masuk ke kamar.
食|ショク|た(べる)|makan|9|食べ物|たべもの|makanan|朝ご飯を食べます。|Saya sarapan.
飲|イン|の(む)|minum|12|飲み物|のみもの|minuman|お茶を飲みます。|Saya minum teh.
話|ワ|はな(す)|berbicara; cerita|13|会話|かいわ|percakapan|友達と話します。|Saya berbicara dengan teman.
聞|ブン|き(く)|mendengar; bertanya|14|新聞|しんぶん|koran|音楽を聞きます。|Saya mendengarkan musik.
読|ドク|よ(む)|membaca|14|読書|どくしょ|membaca (buku)|本を読みます。|Saya membaca buku.
書|ショ|か(く)|menulis|10|辞書|じしょ|kamus|手紙を書きます。|Saya menulis surat.
買|バイ|か(う)|membeli|12|買い物|かいもの|belanja|かばんを買います。|Saya membeli tas.
休|キュウ|やす(む)|istirahat; libur|6|休み|やすみ|libur|日曜日は休みです。|Hari Minggu libur.
立|リツ|た(つ)|berdiri|5|国立|こくりつ|nasional (negeri)|ここに立ってください。|Tolong berdiri di sini.
白|ハク・ビャク|しろ(い)|putih|5|白い花|しろいはな|bunga putih|白い猫がいます。|Ada kucing putih.
赤|セキ|あか(い)|merah|7|赤ちゃん|あかちゃん|bayi|赤い車が好きです。|Saya suka mobil merah.
青|セイ|あお(い)|biru; hijau|8|青空|あおぞら|langit biru|空が青いです。|Langitnya biru.
山|サン|やま|gunung|3|富士山|ふじさん|Gunung Fuji|山に登ります。|Saya mendaki gunung.
川|セン|かわ|sungai|3|小川|おがわ|sungai kecil|川で魚を見ました。|Saya melihat ikan di sungai.
田|デン|た|sawah|5|田んぼ|たんぼ|sawah|田中さんは先生です。|Tanaka-san adalah guru.
天|テン|あめ・あま|langit; surga|4|天気|てんき|cuaca|今日は天気がいいです。|Hari ini cuacanya bagus.
雨|ウ|あめ|hujan|8|大雨|おおあめ|hujan lebat|雨が降っています。|Sedang hujan.
気|キ・ケ|—|semangat; udara; perasaan|6|元気|げんき|sehat; semangat|元気ですか。|Apa kabar?
花|カ|はな|bunga|7|花火|はなび|kembang api|花がきれいです。|Bunganya indah.
車|シャ|くるま|mobil; kendaraan|7|電車|でんしゃ|kereta listrik|車で行きます。|Saya pergi naik mobil.
電|デン|—|listrik|13|電話|でんわ|telepon|電車に乗ります。|Saya naik kereta.
店|テン|みせ|toko|8|店員|てんいん|pegawai toko|あの店は安いです。|Toko itu murah.
名|メイ・ミョウ|な|nama|6|名前|なまえ|nama|お名前は何ですか。|Siapa nama Anda?
何|カ|なに・なん|apa|7|何時|なんじ|jam berapa|何を食べますか。|Makan apa?
語|ゴ|かた(る)|bahasa; kata|14|日本語|にほんご|bahasa Jepang|日本語を勉強します。|Saya belajar bahasa Jepang.
口|コウ・ク|くち|mulut; pintu|3|出口|でぐち|pintu keluar|口を開けてください。|Tolong buka mulut Anda.
目|モク|め|mata|5|目|め|mata|目が痛いです。|Mata saya sakit.
耳|ジ|みみ|telinga|6|耳|みみ|telinga|耳が痛いです。|Telinga saya sakit.
手|シュ|て|tangan|4|手紙|てがみ|surat|手を洗ってください。|Tolong cuci tangan.
足|ソク|あし・た(りる)|kaki; cukup|7|足|あし|kaki|足が長いです。|Kakinya panjang.
午|ゴ|—|siang|4|午前|ごぜん|pagi (AM)|午前九時に会います。|Kita bertemu jam sembilan pagi.
会|カイ・エ|あ(う)|bertemu; pertemuan|6|会社|かいしゃ|perusahaan|友達に会います。|Saya bertemu teman.
間|カン・ケン|あいだ・ま|antara; ruang|12|時間|じかん|waktu|学校と駅の間に店があります。|Ada toko di antara sekolah dan stasiun.
`;

export const KANJI: KanjiEntry[] = RAW.split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((l) => {
    const [character, onyomi, kunyomi, meaning, strokes, word, reading, wmeaning, sentence, sid] = l.split("|");
    if (!character || !sid) throw new Error(`Baris kanji tidak valid: ${l}`);
    return {
      key: `kanji:${character}`,
      character,
      onyomi,
      kunyomi,
      meaning,
      stroke_count: Number(strokes),
      example_word: word,
      example_reading: reading,
      example_meaning: wmeaning,
      example_sentence: sentence,
      example_sentence_id: sid,
      jlpt_level: "N5" as const,
    };
  });
