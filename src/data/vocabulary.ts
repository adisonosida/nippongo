import { toRomaji } from "@/lib/japanese/kana";

export type VocabCategory =
  | "greetings"
  | "introduction"
  | "family"
  | "numbers"
  | "time"
  | "food"
  | "school"
  | "work"
  | "transportation"
  | "places"
  | "shopping"
  | "daily"
  | "travel"
  | "weather"
  | "health";

export const VOCAB_CATEGORIES: { id: VocabCategory; title: string }[] = [
  { id: "greetings", title: "Salam" },
  { id: "introduction", title: "Perkenalan" },
  { id: "family", title: "Keluarga" },
  { id: "numbers", title: "Angka" },
  { id: "time", title: "Waktu" },
  { id: "food", title: "Makanan & Minuman" },
  { id: "school", title: "Sekolah" },
  { id: "work", title: "Pekerjaan" },
  { id: "transportation", title: "Transportasi" },
  { id: "places", title: "Tempat" },
  { id: "shopping", title: "Belanja" },
  { id: "daily", title: "Kegiatan Sehari-hari" },
  { id: "travel", title: "Perjalanan" },
  { id: "weather", title: "Cuaca" },
  { id: "health", title: "Kesehatan" },
];

export interface VocabEntry {
  /** UUID deterministik dibuat oleh skrip seed. */
  key: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  meaning: string;
  example_jp: string;
  example_id: string;
  category: string;
  jlpt_level: "N5" | "N4";
}

/**
 * Format baris: kanji|kana|arti|contoh (Jepang)|contoh (Indonesia)
 * Kolom kanji dikosongkan jika kata ditulis dengan kana saja.
 */
const RAW = `
# greetings
|おはよう|selamat pagi (akrab)|おはよう、元気ですか。|Selamat pagi, apa kabar?
|おはようございます|selamat pagi (sopan)|おはようございます、先生。|Selamat pagi, Pak/Bu guru.
|こんにちは|selamat siang / halo|こんにちは、田中さん。|Selamat siang, Tanaka-san.
|こんばんは|selamat malam|こんばんは、お元気ですか。|Selamat malam, apa kabar?
|おやすみなさい|selamat tidur|おやすみなさい、また明日。|Selamat tidur, sampai besok.
|さようなら|selamat tinggal|さようなら、また会いましょう。|Selamat tinggal, mari bertemu lagi.
|ありがとう|terima kasih (akrab)|プレゼントをありがとう。|Terima kasih atas hadiahnya.
|ありがとうございます|terima kasih (sopan)|手伝ってくれてありがとうございます。|Terima kasih sudah membantu.
|どういたしまして|sama-sama|ありがとう。――どういたしまして。|Terima kasih. — Sama-sama.
|すみません|permisi / maaf|すみません、駅はどこですか。|Permisi, di mana stasiun?
|ごめんなさい|maafkan saya|遅れてごめんなさい。|Maaf, saya terlambat.
|いただきます|selamat makan (sebelum makan)|いただきます。おいしそうですね。|Selamat makan. Kelihatannya enak ya.
|ごちそうさまでした|terima kasih atas makanannya|ごちそうさまでした。おいしかったです。|Terima kasih atas makanannya. Enak sekali.
|いってきます|saya berangkat dulu|いってきます、お母さん。|Aku berangkat, Bu.
|いってらっしゃい|hati-hati di jalan|いってらっしゃい。気をつけて。|Hati-hati di jalan. Jaga diri ya.
|ただいま|aku pulang|ただいま、お母さん。|Aku pulang, Bu.
|おかえりなさい|selamat datang kembali|おかえりなさい。今日はどうでしたか。|Selamat datang kembali. Bagaimana hari ini?
|はじめまして|senang berkenalan|はじめまして、山田です。|Senang berkenalan, saya Yamada.
よろしくお願いします|よろしくおねがいします|mohon bantuannya / salam kenal|どうぞよろしくお願いします。|Mohon bantuannya.
お元気ですか|おげんきですか|apa kabar? (sopan)|田中さん、お元気ですか。|Tanaka-san, apa kabar?
# introduction
私|わたし|saya|私は学生です。|Saya adalah pelajar.
|あなた|kamu / Anda|あなたは先生ですか。|Apakah Anda guru?
人|ひと|orang|あの人は誰ですか。|Siapa orang itu?
名前|なまえ|nama|お名前は何ですか。|Siapa nama Anda?
学生|がくせい|pelajar / mahasiswa|彼は大学の学生です。|Dia mahasiswa universitas.
先生|せんせい|guru / dosen|山田先生は日本人です。|Guru Yamada adalah orang Jepang.
会社員|かいしゃいん|karyawan perusahaan|父は会社員です。|Ayah saya karyawan perusahaan.
医者|いしゃ|dokter|姉は医者です。|Kakak perempuan saya adalah dokter.
日本人|にほんじん|orang Jepang|田中さんは日本人です。|Tanaka-san orang Jepang.
国|くに|negara / kampung halaman|私の国はインドネシアです。|Negara saya adalah Indonesia.
歳|さい|tahun (usia)|私は二十五歳です。|Usia saya 25 tahun.
趣味|しゅみ|hobi|趣味は音楽です。|Hobi saya adalah musik.
誰|だれ|siapa|これは誰の本ですか。|Ini buku siapa?
何|なに|apa|何を食べますか。|Makan apa?
友達|ともだち|teman|友達と学校に行きます。|Saya pergi ke sekolah bersama teman.
|はい|ya|はい、そうです。|Ya, benar.
|いいえ|tidak|いいえ、違います。|Tidak, bukan.
彼|かれ|dia (laki-laki) / pacar|彼は私の兄です。|Dia adalah kakak laki-laki saya.
彼女|かのじょ|dia (perempuan) / pacar|彼女は先生です。|Dia (perempuan) adalah guru.
皆さん|みなさん|semuanya / hadirin|皆さん、こんにちは。|Halo semuanya.
# family
家族|かぞく|keluarga|私の家族は四人です。|Keluarga saya ada empat orang.
父|ちち|ayah (milik sendiri)|父は会社で働いています。|Ayah saya bekerja di perusahaan.
母|はは|ibu (milik sendiri)|母は料理が上手です。|Ibu saya pandai memasak.
お父さん|おとうさん|ayah (orang lain / panggilan)|お父さんは何をしていますか。|Ayah Anda bekerja sebagai apa?
お母さん|おかあさん|ibu (orang lain / panggilan)|お母さん、ただいま。|Ibu, aku pulang.
兄|あに|kakak laki-laki (milik sendiri)|兄は大学生です。|Kakak laki-laki saya mahasiswa.
姉|あね|kakak perempuan (milik sendiri)|姉は東京に住んでいます。|Kakak perempuan saya tinggal di Tokyo.
弟|おとうと|adik laki-laki|弟は中学生です。|Adik laki-laki saya siswa SMP.
妹|いもうと|adik perempuan|妹はピアノが好きです。|Adik perempuan saya suka piano.
お兄さん|おにいさん|kakak laki-laki (orang lain)|お兄さんはどこにいますか。|Di mana kakak laki-laki Anda?
お姉さん|おねえさん|kakak perempuan (orang lain)|お姉さんは優しいです。|Kakak perempuan itu baik hati.
兄弟|きょうだい|saudara kandung|兄弟は何人いますか。|Berapa saudara kandung Anda?
両親|りょうしん|kedua orang tua|両親は今、国にいます。|Kedua orang tua saya sekarang di kampung halaman.
おじいさん|おじいさん|kakek / pria tua|おじいさんは九十歳です。|Kakek berusia sembilan puluh tahun.
おばあさん|おばあさん|nenek / wanita tua|おばあさんは毎朝散歩します。|Nenek berjalan-jalan setiap pagi.
子供|こども|anak|子供が公園で遊んでいます。|Anak-anak bermain di taman.
赤ちゃん|あかちゃん|bayi|赤ちゃんが寝ています。|Bayi sedang tidur.
夫|おっと|suami (milik sendiri)|夫は医者です。|Suami saya adalah dokter.
妻|つま|istri (milik sendiri)|妻は先生です。|Istri saya adalah guru.
|いとこ|sepupu|いとこは大阪に住んでいます。|Sepupu saya tinggal di Osaka.
# numbers
|ゼロ|nol|電話番号はゼロ、きゅう、ゼロです。|Nomor teleponnya nol, sembilan, nol.
一|いち|satu|一は最初の数字です。|Satu adalah angka pertama.
二|に|dua|二と三で五です。|Dua dan tiga menjadi lima.
三|さん|tiga|三時に会いましょう。|Mari bertemu jam tiga.
四|よん|empat|四は「よん」とも「し」とも言います。|Empat bisa dibaca "yon" maupun "shi".
五|ご|lima|五分待ってください。|Tolong tunggu lima menit.
六|ろく|enam|六時に起きます。|Saya bangun jam enam.
七|なな|tujuh|七時に朝ご飯を食べます。|Saya sarapan jam tujuh.
八|はち|delapan|八時に学校へ行きます。|Saya pergi ke sekolah jam delapan.
九|きゅう|sembilan|九時に寝ます。|Saya tidur jam sembilan.
十|じゅう|sepuluh|十人の学生がいます。|Ada sepuluh pelajar.
百|ひゃく|seratus|このペンは百円です。|Pena ini seratus yen.
千|せん|seribu|りんごは千円です。|Apel itu seribu yen.
万|まん|sepuluh ribu|一万円を持っています。|Saya punya sepuluh ribu yen.
一つ|ひとつ|satu buah|りんごを一つください。|Tolong beri saya satu apel.
二つ|ふたつ|dua buah|コーヒーを二つください。|Tolong beri saya dua kopi.
三つ|みっつ|tiga buah|パンを三つ買いました。|Saya membeli tiga roti.
四つ|よっつ|empat buah|卵が四つあります。|Ada empat telur.
五つ|いつつ|lima buah|みかんを五つ食べました。|Saya makan lima jeruk mandarin.
|いくつ|berapa buah|りんごはいくつありますか。|Ada berapa apel?
# time
時間|じかん|waktu / jam|時間がありません。|Saya tidak punya waktu.
今|いま|sekarang|今、何時ですか。|Sekarang jam berapa?
朝|あさ|pagi|朝は六時に起きます。|Saya bangun jam enam pagi.
昼|ひる|siang|昼にラーメンを食べます。|Saya makan ramen saat siang.
夜|よる|malam|夜は早く寝ます。|Saya tidur lebih awal di malam hari.
午前|ごぜん|pagi (sebelum tengah hari)|午前九時に会います。|Kita bertemu jam sembilan pagi.
午後|ごご|sore (setelah tengah hari)|午後は暇です。|Siang hingga sore saya senggang.
今日|きょう|hari ini|今日は月曜日です。|Hari ini adalah hari Senin.
昨日|きのう|kemarin|昨日、映画を見ました。|Kemarin saya menonton film.
明日|あした|besok|明日、友達に会います。|Besok saya bertemu teman.
毎日|まいにち|setiap hari|毎日日本語を勉強します。|Saya belajar bahasa Jepang setiap hari.
今週|こんしゅう|minggu ini|今週は忙しいです。|Minggu ini saya sibuk.
来週|らいしゅう|minggu depan|来週テストがあります。|Minggu depan ada ujian.
先週|せんしゅう|minggu lalu|先週、東京へ行きました。|Minggu lalu saya pergi ke Tokyo.
今月|こんげつ|bulan ini|今月は寒いです。|Bulan ini dingin.
来月|らいげつ|bulan depan|来月、日本へ行きます。|Bulan depan saya pergi ke Jepang.
今年|ことし|tahun ini|今年は二〇二六年です。|Tahun ini adalah tahun 2026.
来年|らいねん|tahun depan|来年、大学に入ります。|Tahun depan saya masuk universitas.
去年|きょねん|tahun lalu|去年、京都へ行きました。|Tahun lalu saya pergi ke Kyoto.
何時|なんじ|jam berapa|学校は何時に始まりますか。|Sekolah dimulai jam berapa?
# food
ご飯|ごはん|nasi / makan|ご飯を食べます。|Saya makan nasi.
|パン|roti|朝はパンを食べます。|Saya makan roti saat pagi.
肉|にく|daging|肉が好きです。|Saya suka daging.
魚|さかな|ikan|魚を焼きます。|Saya memanggang ikan.
野菜|やさい|sayuran|野菜をたくさん食べます。|Saya makan banyak sayuran.
果物|くだもの|buah-buahan|果物は体にいいです。|Buah-buahan baik untuk tubuh.
卵|たまご|telur|卵を二つ買いました。|Saya membeli dua telur.
牛乳|ぎゅうにゅう|susu sapi|毎朝牛乳を飲みます。|Setiap pagi saya minum susu.
水|みず|air|水をください。|Tolong beri saya air.
お茶|おちゃ|teh (Jepang)|お茶を飲みませんか。|Mau minum teh?
|コーヒー|kopi|コーヒーはいかがですか。|Bagaimana kalau kopi?
|ジュース|jus|オレンジジュースをください。|Tolong beri saya jus jeruk.
|ビール|bir|ビールを一杯ください。|Tolong beri saya segelas bir.
お酒|おさけ|minuman beralkohol / sake|お酒は飲みません。|Saya tidak minum alkohol.
料理|りょうり|masakan / memasak|母の料理はおいしいです。|Masakan ibu saya enak.
朝ご飯|あさごはん|sarapan|朝ご飯は七時です。|Sarapan jam tujuh.
昼ご飯|ひるごはん|makan siang|昼ご飯はどこで食べますか。|Di mana Anda makan siang?
晩ご飯|ばんごはん|makan malam|晩ご飯は何がいいですか。|Makan malam enaknya apa?
食べ物|たべもの|makanan|好きな食べ物は何ですか。|Apa makanan kesukaan Anda?
飲み物|のみもの|minuman|飲み物は何がいいですか。|Mau minuman apa?
# school
学校|がっこう|sekolah|学校は八時に始まります。|Sekolah dimulai jam delapan.
大学|だいがく|universitas|兄は大学に行っています。|Kakak laki-laki saya kuliah di universitas.
教室|きょうしつ|ruang kelas|教室に学生が十人います。|Ada sepuluh pelajar di kelas.
授業|じゅぎょう|pelajaran / kelas|授業は九時からです。|Pelajaran dimulai dari jam sembilan.
宿題|しゅくだい|pekerjaan rumah|宿題をしました。|Saya sudah mengerjakan PR.
試験|しけん|ujian|来週、試験があります。|Minggu depan ada ujian.
勉強|べんきょう|belajar|毎日勉強します。|Saya belajar setiap hari.
本|ほん|buku|この本はおもしろいです。|Buku ini menarik.
辞書|じしょ|kamus|辞書を引きます。|Saya membuka kamus.
鉛筆|えんぴつ|pensil|鉛筆で書いてください。|Tolong tulis dengan pensil.
|ペン|pena|ペンを貸してください。|Tolong pinjamkan pena.
|ノート|buku catatan|ノートに名前を書きます。|Saya menulis nama di buku catatan.
紙|かみ|kertas|紙をください。|Tolong beri saya kertas.
机|つくえ|meja|机の上に本があります。|Ada buku di atas meja.
椅子|いす|kursi|椅子に座ってください。|Silakan duduk di kursi.
黒板|こくばん|papan tulis|先生が黒板に書きます。|Guru menulis di papan tulis.
図書館|としょかん|perpustakaan|図書館で本を借ります。|Saya meminjam buku di perpustakaan.
日本語|にほんご|bahasa Jepang|日本語は難しいですが、おもしろいです。|Bahasa Jepang sulit tetapi menarik.
英語|えいご|bahasa Inggris|英語を話せますか。|Bisakah Anda berbicara bahasa Inggris?
質問|しつもん|pertanyaan|質問があります。|Saya punya pertanyaan.
# work
仕事|しごと|pekerjaan|仕事は九時から五時までです。|Pekerjaan dari jam sembilan sampai jam lima.
会社|かいしゃ|perusahaan|会社は駅の近くです。|Perusahaan itu dekat stasiun.
社員|しゃいん|pegawai perusahaan|この会社の社員は百人です。|Pegawai perusahaan ini seratus orang.
社長|しゃちょう|direktur utama|社長は今、出張中です。|Direktur sedang dinas luar.
店員|てんいん|pegawai toko|店員は親切です。|Pegawai tokonya ramah.
看護師|かんごし|perawat|姉は看護師です。|Kakak perempuan saya perawat.
警察官|けいさつかん|polisi|警察官に道を聞きます。|Saya bertanya jalan kepada polisi.
運転手|うんてんしゅ|pengemudi|タクシーの運転手は親切でした。|Sopir taksinya ramah.
|エンジニア|insinyur / engineer|兄はエンジニアです。|Kakak laki-laki saya adalah engineer.
|アルバイト|kerja paruh waktu|週末にアルバイトをします。|Saya kerja paruh waktu saat akhir pekan.
会議|かいぎ|rapat|会議は三時からです。|Rapat dimulai jam tiga.
事務所|じむしょ|kantor (administrasi)|事務所は二階です。|Kantornya ada di lantai dua.
電話|でんわ|telepon|電話をかけます。|Saya menelepon.
|メール|surel / email|メールを送りました。|Saya sudah mengirim email.
給料|きゅうりょう|gaji|今日は給料日です。|Hari ini hari gajian.
休み|やすみ|libur / istirahat|日曜日は休みです。|Hari Minggu libur.
出張|しゅっちょう|dinas luar|来週、大阪へ出張します。|Minggu depan saya dinas ke Osaka.
働く|はたらく|bekerja|これから会社で働く。|Mulai sekarang saya akan bekerja di perusahaan.
忙しい|いそがしい|sibuk|今日は忙しいです。|Hari ini saya sibuk.
お仕事|おしごと|pekerjaan (hormat)|お仕事は何ですか。|Apa pekerjaan Anda?
# transportation
電車|でんしゃ|kereta listrik|電車で会社に行きます。|Saya pergi ke kantor naik kereta.
|バス|bus|バスは十分に来ます。|Busnya datang sepuluh menit lagi.
|タクシー|taksi|タクシーを呼びます。|Saya memanggil taksi.
地下鉄|ちかてつ|kereta bawah tanah|地下鉄は便利です。|Kereta bawah tanah itu praktis.
飛行機|ひこうき|pesawat terbang|飛行機で日本へ行きます。|Saya pergi ke Jepang naik pesawat.
船|ふね|kapal|船で島へ行きます。|Saya pergi ke pulau naik kapal.
自転車|じてんしゃ|sepeda|自転車で学校に行きます。|Saya pergi ke sekolah naik sepeda.
車|くるま|mobil|父は車で会社に行きます。|Ayah pergi ke kantor naik mobil.
駅|えき|stasiun|駅で友達に会います。|Saya bertemu teman di stasiun.
空港|くうこう|bandara|空港は遠いです。|Bandaranya jauh.
切符|きっぷ|tiket|切符を買います。|Saya membeli tiket.
バス停|バスてい|halte bus|バス停はあそこです。|Halte busnya di sana.
道|みち|jalan|道を教えてください。|Tolong tunjukkan jalan.
信号|しんごう|lampu lalu lintas|信号が赤です。|Lampu lalu lintasnya merah.
橋|はし|jembatan|橋を渡ります。|Saya menyeberangi jembatan.
乗る|のる|naik (kendaraan)|ここでバスに乗る。|Saya naik bus di sini.
降りる|おりる|turun (kendaraan)|次の駅で降りる。|Saya turun di stasiun berikutnya.
歩く|あるく|berjalan kaki|駅まで歩く。|Saya berjalan kaki sampai stasiun.
走る|はしる|berlari|公園で走る。|Saya berlari di taman.
乗り換える|のりかえる|berpindah (kereta/bus)|新宿で電車を乗り換える。|Saya berpindah kereta di Shinjuku.
# places
家|いえ|rumah|私の家は駅の近くです。|Rumah saya dekat stasiun.
部屋|へや|kamar / ruangan|部屋はきれいです。|Kamarnya bersih.
台所|だいどころ|dapur|母は台所にいます。|Ibu ada di dapur.
|トイレ|toilet|トイレはどこですか。|Di mana toilet?
庭|にわ|halaman / kebun|庭に花があります。|Ada bunga di halaman.
町|まち|kota kecil / kota|この町は静かです。|Kota ini tenang.
公園|こうえん|taman|公園で散歩します。|Saya berjalan-jalan di taman.
銀行|ぎんこう|bank|銀行でお金をおろします。|Saya mengambil uang di bank.
郵便局|ゆうびんきょく|kantor pos|郵便局は駅の前です。|Kantor pos ada di depan stasiun.
病院|びょういん|rumah sakit|病院に行きます。|Saya pergi ke rumah sakit.
|レストラン|restoran|レストランで食べます。|Saya makan di restoran.
|ホテル|hotel|ホテルを予約しました。|Saya sudah memesan hotel.
映画館|えいがかん|bioskop|映画館で映画を見ます。|Saya menonton film di bioskop.
神社|じんじゃ|kuil Shinto|神社でお祈りします。|Saya berdoa di kuil Shinto.
寺|てら|kuil Buddha|京都にはお寺がたくさんあります。|Di Kyoto ada banyak kuil.
山|やま|gunung|山に登ります。|Saya mendaki gunung.
川|かわ|sungai|川で魚を見ました。|Saya melihat ikan di sungai.
海|うみ|laut|夏は海に行きます。|Saat musim panas saya pergi ke laut.
ここ|ここ|di sini|ここに座ってください。|Silakan duduk di sini.
どこ|どこ|di mana|トイレはどこですか。|Di mana toilet?
# shopping
店|みせ|toko|あの店は安いです。|Toko itu murah.
|スーパー|supermarket|スーパーで野菜を買います。|Saya membeli sayur di supermarket.
|デパート|toserba|デパートで服を買いました。|Saya membeli pakaian di toserba.
買い物|かいもの|belanja|日曜日に買い物をします。|Saya berbelanja pada hari Minggu.
買う|かう|membeli|新しい靴を買う。|Saya membeli sepatu baru.
売る|うる|menjual|この店は野菜を売る。|Toko ini menjual sayuran.
値段|ねだん|harga|値段が高いです。|Harganya mahal.
お金|おかね|uang|お金がありません。|Saya tidak punya uang.
円|えん|yen|これは千円です。|Ini seribu yen.
高い|たかい|mahal / tinggi|この時計は高いです。|Jam tangan ini mahal.
安い|やすい|murah|この店の野菜は安いです。|Sayuran di toko ini murah.
財布|さいふ|dompet|財布を忘れました。|Saya lupa membawa dompet.
袋|ふくろ|kantong / tas plastik|袋をください。|Tolong beri saya kantong.
服|ふく|pakaian|新しい服を買いました。|Saya membeli pakaian baru.
靴|くつ|sepatu|靴を脱いでください。|Tolong lepaskan sepatu.
かばん|かばん|tas|かばんの中に本があります。|Ada buku di dalam tas.
時計|とけい|jam tangan / jam|時計を買いました。|Saya membeli jam tangan.
傘|かさ|payung|傘を持っていますか。|Apakah Anda membawa payung?
|いくら|berapa harganya|これはいくらですか。|Berapa harga ini?
|これ|ini|これは私のペンです。|Ini adalah pena saya.
# daily
起きる|おきる|bangun|毎朝六時に起きる。|Setiap pagi saya bangun jam enam.
寝る|ねる|tidur|十一時に寝る。|Saya tidur jam sebelas.
食べる|たべる|makan|朝ご飯を食べる。|Saya sarapan.
飲む|のむ|minum|毎日水を飲む。|Saya minum air setiap hari.
見る|みる|melihat / menonton|夜、テレビを見る。|Malam hari saya menonton televisi.
聞く|きく|mendengar / bertanya|音楽を聞く。|Saya mendengarkan musik.
読む|よむ|membaca|毎晩本を読む。|Setiap malam saya membaca buku.
書く|かく|menulis|手紙を書く。|Saya menulis surat.
話す|はなす|berbicara|友達と日本語で話す。|Saya berbicara dalam bahasa Jepang dengan teman.
行く|いく|pergi|明日、学校に行く。|Besok saya pergi ke sekolah.
来る|くる|datang|友達が家に来る。|Teman datang ke rumah.
帰る|かえる|pulang|六時に家に帰る。|Saya pulang ke rumah jam enam.
|する|melakukan|毎日勉強をする。|Saya belajar setiap hari.
洗う|あらう|mencuci|手を洗う。|Saya mencuci tangan.
掃除|そうじ|bersih-bersih|日曜日に部屋の掃除をします。|Hari Minggu saya membersihkan kamar.
洗濯|せんたく|mencuci pakaian|毎日洗濯をします。|Saya mencuci pakaian setiap hari.
遊ぶ|あそぶ|bermain|公園で友達と遊ぶ。|Saya bermain dengan teman di taman.
休む|やすむ|beristirahat / libur|今日は会社を休む。|Hari ini saya libur dari kantor.
会う|あう|bertemu|駅で友達に会う。|Saya bertemu teman di stasiun.
お風呂|おふろ|mandi berendam / bak mandi|夜、お風呂に入ります。|Malam hari saya mandi berendam.
# travel
旅行|りょこう|perjalanan / wisata|夏に日本を旅行します。|Saat musim panas saya bepergian ke Jepang.
荷物|にもつ|barang bawaan|荷物が重いです。|Barang bawaan saya berat.
|パスポート|paspor|パスポートを見せてください。|Tolong tunjukkan paspor Anda.
地図|ちず|peta|地図を見ます。|Saya melihat peta.
写真|しゃしん|foto|写真を撮ってもいいですか。|Bolehkah saya mengambil foto?
観光|かんこう|wisata|京都を観光します。|Saya berwisata di Kyoto.
お土産|おみやげ|oleh-oleh|友達にお土産を買いました。|Saya membeli oleh-oleh untuk teman.
予約|よやく|reservasi|ホテルを予約しました。|Saya sudah memesan hotel.
旅館|りょかん|penginapan tradisional Jepang|旅館に泊まります。|Saya menginap di penginapan tradisional.
外国|がいこく|negara asing|外国に行ったことがありません。|Saya belum pernah ke luar negeri.
日本|にほん|Jepang|日本の食べ物が好きです。|Saya suka makanan Jepang.
東京|とうきょう|Tokyo|東京に住んでいます。|Saya tinggal di Tokyo.
京都|きょうと|Kyoto|京都は古い町です。|Kyoto adalah kota tua.
東|ひがし|timur|東に海があります。|Di sebelah timur ada laut.
西|にし|barat|西の空が赤いです。|Langit di barat berwarna merah.
南|みなみ|selatan|南は暖かいです。|Di selatan hangat.
北|きた|utara|北は寒いです。|Di utara dingin.
右|みぎ|kanan|右に銀行があります。|Di sebelah kanan ada bank.
左|ひだり|kiri|左に曲がってください。|Tolong belok kiri.
|まっすぐ|lurus|まっすぐ行ってください。|Tolong jalan lurus.
# weather
天気|てんき|cuaca|今日はいい天気です。|Hari ini cuacanya bagus.
雨|あめ|hujan|雨が降っています。|Sedang hujan.
雪|ゆき|salju|冬は雪が降ります。|Saat musim dingin turun salju.
風|かぜ|angin|今日は風が強いです。|Hari ini anginnya kencang.
雲|くも|awan|空に雲があります。|Ada awan di langit.
空|そら|langit|空が青いです。|Langitnya biru.
晴れ|はれ|cerah|明日は晴れです。|Besok cerah.
曇り|くもり|berawan|今日は曇りです。|Hari ini berawan.
暑い|あつい|panas (cuaca)|夏は暑いです。|Musim panas itu panas.
寒い|さむい|dingin|今日はとても寒いです。|Hari ini sangat dingin.
涼しい|すずしい|sejuk|朝は涼しいです。|Pagi hari sejuk.
暖かい|あたたかい|hangat|春は暖かいです。|Musim semi itu hangat.
春|はる|musim semi|春は花がきれいです。|Bunga pada musim semi indah.
夏|なつ|musim panas|夏は海に行きます。|Saat musim panas saya pergi ke laut.
秋|あき|musim gugur|秋は涼しいです。|Musim gugur itu sejuk.
冬|ふゆ|musim dingin|冬は雪が降ります。|Saat musim dingin turun salju.
月|つき|bulan (benda langit)|今夜は月がきれいです。|Malam ini bulannya indah.
星|ほし|bintang|空に星が見えます。|Bintang terlihat di langit.
台風|たいふう|topan|台風が来ます。|Topan akan datang.
季節|きせつ|musim|好きな季節は春です。|Musim kesukaan saya adalah musim semi.
# health
体|からだ|tubuh|体に気をつけてください。|Jagalah kesehatan tubuh Anda.
頭|あたま|kepala|頭が痛いです。|Kepala saya sakit.
顔|かお|wajah|顔を洗います。|Saya mencuci muka.
目|め|mata|目が痛いです。|Mata saya sakit.
耳|みみ|telinga|耳がいいです。|Pendengarannya bagus.
口|くち|mulut|口を開けてください。|Tolong buka mulut Anda.
鼻|はな|hidung|鼻が高いです。|Hidungnya mancung.
歯|は|gigi|毎日歯を磨きます。|Saya menyikat gigi setiap hari.
手|て|tangan|手を洗ってください。|Tolong cuci tangan.
足|あし|kaki|足が長いです。|Kakinya panjang.
お腹|おなか|perut|お腹が痛いです。|Perut saya sakit.
喉|のど|tenggorokan|喉が痛いです。|Tenggorokan saya sakit.
病気|びょうき|sakit / penyakit|病気で学校を休みました。|Saya tidak masuk sekolah karena sakit.
風邪|かぜ|flu / masuk angin|風邪をひきました。|Saya terkena flu.
熱|ねつ|demam / panas|熱があります。|Saya demam.
薬|くすり|obat|薬を飲みます。|Saya minum obat.
痛い|いたい|sakit / nyeri|歯が痛いです。|Gigi saya sakit.
元気|げんき|sehat / bersemangat|おかげさまで元気です。|Berkat Anda, saya sehat.
怪我|けが|luka / cedera|足に怪我をしました。|Kaki saya terluka.
疲れる|つかれる|lelah|今日はとても疲れました。|Hari ini saya sangat lelah.
`;

function parse(): VocabEntry[] {
  const out: VocabEntry[] = [];
  let cat: VocabCategory | null = null;
  for (const line of RAW.split("\n")) {
    const l = line.trim();
    if (!l) continue;
    if (l.startsWith("#")) {
      cat = l.slice(1).trim() as VocabCategory;
      continue;
    }
    const [kanji, hiragana, meaning, example_jp, example_id] = l.split("|");
    if (!cat || !hiragana || !meaning || !example_jp || !example_id) {
      throw new Error(`Baris kosakata tidak valid: ${l}`);
    }
    out.push({
      key: `vocab:${cat}:${kanji || hiragana}:${hiragana}`,
      kanji,
      hiragana,
      romaji: toRomaji(hiragana),
      meaning,
      example_jp,
      example_id,
      category: cat,
      jlpt_level: "N5",
    });
  }
  return out;
}

export const VOCABULARY: VocabEntry[] = parse();

/** Bentuk tulisan yang ditampilkan: kanji jika ada, kalau tidak hiragana. */
export const vocabSurface = (v: Pick<VocabEntry, "kanji" | "hiragana">) => v.kanji || v.hiragana;
