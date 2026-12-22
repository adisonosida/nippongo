import { toRomaji } from "@/lib/japanese/kana";
import type { VocabEntry } from "@/data/vocabulary";

export const VOCAB_CATEGORIES_N4: { id: string; title: string }[] = [
  { id: "n4-verbs-1", title: "Kata Kerja Penting 1" },
  { id: "n4-verbs-2", title: "Kata Kerja Penting 2" },
  { id: "n4-adjectives", title: "Kata Sifat" },
  { id: "n4-feelings", title: "Perasaan & Sifat Orang" },
  { id: "n4-body", title: "Tubuh & Kesehatan" },
  { id: "n4-home", title: "Rumah & Perabot" },
  { id: "n4-city", title: "Kota & Fasilitas" },
  { id: "n4-work", title: "Kantor & Pekerjaan" },
  { id: "n4-education", title: "Pendidikan" },
  { id: "n4-travel", title: "Perjalanan & Lalu Lintas" },
  { id: "n4-shopping", title: "Belanja & Uang" },
  { id: "n4-nature", title: "Alam & Cuaca" },
  { id: "n4-society", title: "Masyarakat & Acara" },
  { id: "n4-food", title: "Makanan & Memasak" },
  { id: "n4-expressions", title: "Keterangan & Kata Penghubung" },
];

/**
 * Format baris: kanji|kana|arti|contoh (Jepang)|contoh (Indonesia). Kolom kanji kosong jika hanya kana.
 * Daftar ini disusun sendiri untuk level N4 (tidak resmi; JLPT tidak menerbitkan daftar kosakata resmi).
 */
const RAW = `
# n4-verbs-1
使う|つかう|menggunakan|このペンを使ってもいいですか。|Bolehkah saya memakai pena ini?
持つ|もつ|membawa; memegang|重い荷物を持ちます。|Saya membawa barang yang berat.
待つ|まつ|menunggu|駅で友達を待っています。|Saya menunggu teman di stasiun.
呼ぶ|よぶ|memanggil|タクシーを呼んでください。|Tolong panggilkan taksi.
比べる|くらべる|membandingkan|二つの店の値段を比べます。|Saya membandingkan harga dua toko.
変える|かえる|mengubah|予定を変えてもいいですか。|Bolehkah saya mengubah rencana?
借りる|かりる|meminjam|図書館で本を借りました。|Saya meminjam buku di perpustakaan.
貸す|かす|meminjamkan|友達に傘を貸しました。|Saya meminjamkan payung kepada teman.
教える|おしえる|mengajar; memberi tahu|兄は私に英語を教えます。|Kakak laki-laki mengajari saya bahasa Inggris.
習う|ならう|belajar (dari guru)|ピアノを習っています。|Saya belajar piano.
覚える|おぼえる|mengingat; menghafal|新しい言葉を覚えます。|Saya menghafal kata-kata baru.
忘れる|わすれる|lupa|宿題を忘れてしまいました。|Saya lupa mengerjakan PR.
思い出す|おもいだす|teringat|昔のことを思い出します。|Saya teringat hal-hal di masa lalu.
考える|かんがえる|memikirkan|もう少し考えさせてください。|Biarkan saya berpikir sedikit lagi.
知る|しる|mengetahui|彼の住所を知っていますか。|Apakah Anda tahu alamatnya?
分かる|わかる|mengerti|日本語が少し分かります。|Saya sedikit mengerti bahasa Jepang.
決める|きめる|memutuskan|旅行の日を決めましょう。|Mari kita tentukan tanggal perjalanan.
始める|はじめる|memulai|九時に会議を始めます。|Rapat dimulai pukul sembilan.
終わる|おわる|selesai|授業は五時に終わります。|Pelajaran selesai pukul lima.
続ける|つづける|melanjutkan|毎日、日本語の勉強を続けています。|Saya terus belajar bahasa Jepang setiap hari.
# n4-verbs-2
集める|あつめる|mengumpulkan|切手を集めるのが趣味です。|Hobi saya mengumpulkan perangko.
集まる|あつまる|berkumpul|みんな駅の前に集まりました。|Semua orang berkumpul di depan stasiun.
運ぶ|はこぶ|mengangkut|荷物を二階へ運びます。|Saya mengangkut barang ke lantai dua.
届ける|とどける|mengantarkan|この荷物を会社に届けてください。|Tolong antarkan barang ini ke kantor.
送る|おくる|mengirim|母に手紙を送りました。|Saya mengirim surat kepada ibu.
直す|なおす|memperbaiki|兄が自転車を直してくれました。|Kakak memperbaiki sepeda untuk saya.
治る|なおる|sembuh|風邪はもうすぐ治るでしょう。|Flu itu mungkin sebentar lagi sembuh.
壊れる|こわれる|rusak|パソコンが壊れてしまいました。|Komputer saya rusak.
割れる|われる|pecah|コップが割れました。|Gelasnya pecah.
落ちる|おちる|jatuh|財布が床に落ちています。|Dompet terjatuh di lantai.
落とす|おとす|menjatuhkan|携帯電話を落としてしまいました。|Saya menjatuhkan ponsel.
無くす|なくす|menghilangkan|鍵を無くしました。|Saya menghilangkan kunci.
見つかる|みつかる|ditemukan|かばんが見つかりました。|Tasnya sudah ditemukan.
見つける|みつける|menemukan|いい店を見つけました。|Saya menemukan toko yang bagus.
片付ける|かたづける|membereskan|部屋を片付けてから出かけます。|Saya membereskan kamar lalu pergi.
掃除する|そうじする|membersihkan|土曜日に部屋を掃除します。|Saya membersihkan kamar pada hari Sabtu.
洗濯する|せんたくする|mencuci pakaian|毎週、日曜日に洗濯します。|Saya mencuci pakaian setiap hari Minggu.
準備する|じゅんびする|mempersiapkan|旅行の準備をしています。|Saya sedang mempersiapkan perjalanan.
練習する|れんしゅうする|berlatih|毎日、発音を練習します。|Saya berlatih pelafalan setiap hari.
連絡する|れんらくする|menghubungi|着いたら連絡してください。|Tolong hubungi saya kalau sudah sampai.
# n4-adjectives
重い|おもい|berat|このかばんは重いです。|Tas ini berat.
軽い|かるい|ringan|このパソコンは軽いです。|Laptop ini ringan.
明るい|あかるい|terang|この部屋は明るいです。|Kamar ini terang.
暗い|くらい|gelap|夜の道は暗いです。|Jalan malam hari gelap.
広い|ひろい|luas|新しい家の庭は広いです。|Halaman rumah baru itu luas.
狭い|せまい|sempit|私の部屋は狭いです。|Kamar saya sempit.
深い|ふかい|dalam|この川は深いです。|Sungai ini dalam.
浅い|あさい|dangkal|海は浅いです。|Lautnya dangkal.
太い|ふとい|besar (batang); gemuk|この木は太いです。|Pohon ini batangnya besar.
細い|ほそい|ramping; kurus|細い道を歩きます。|Saya berjalan di jalan yang sempit.
厚い|あつい|tebal|厚い本を読んでいます。|Saya sedang membaca buku tebal.
薄い|うすい|tipis; encer|このコーヒーは薄いです。|Kopi ini encer.
濃い|こい|pekat; kuat|濃いお茶が好きです。|Saya suka teh yang pekat.
硬い|かたい|keras|このパンは硬いです。|Roti ini keras.
柔らかい|やわらかい|lembut|柔らかいベッドで寝ます。|Saya tidur di kasur yang empuk.
汚い|きたない|kotor|汚い手で食べないでください。|Jangan makan dengan tangan kotor.
危ない|あぶない|berbahaya|道で遊ぶのは危ないです。|Bermain di jalan itu berbahaya.
正しい|ただしい|benar|あなたの答えは正しいです。|Jawaban Anda benar.
珍しい|めずらしい|langka; aneh|珍しい花を見つけました。|Saya menemukan bunga yang langka.
詳しい|くわしい|rinci; paham betul|詳しい説明をお願いします。|Mohon penjelasan yang rinci.
# n4-feelings
嬉しい|うれしい|senang|合格して嬉しいです。|Saya senang karena lulus.
悲しい|かなしい|sedih|悲しい映画を見ました。|Saya menonton film yang sedih.
寂しい|さびしい|kesepian|一人で住むと寂しいです。|Tinggal sendirian itu terasa sepi.
恥ずかしい|はずかしい|malu|人の前で話すのは恥ずかしいです。|Saya malu bicara di depan orang.
怖い|こわい|menakutkan; takut|犬が怖いです。|Saya takut anjing.
眠い|ねむい|mengantuk|昨日あまり寝なかったので眠いです。|Saya mengantuk karena kemarin kurang tidur.
羨ましい|うらやましい|iri|あなたの生活が羨ましいです。|Saya iri dengan kehidupanmu.
優しい|やさしい|baik hati; lembut|田中先生は優しいです。|Pak Tanaka itu baik hati.
厳しい|きびしい|tegas; ketat|父は厳しい人です。|Ayah saya orang yang tegas.
偉い|えらい|hebat; terhormat|毎日勉強して偉いですね。|Hebat ya, kamu belajar setiap hari.
真面目|まじめ|serius; rajin|彼は真面目な学生です。|Dia adalah pelajar yang rajin.
退屈|たいくつ|bosan|退屈な映画でした。|Filmnya membosankan.
大切|たいせつ|penting; berharga|家族は大切です。|Keluarga itu berharga.
大変|たいへん|repot; gawat; susah payah|今週の仕事は大変です。|Pekerjaan minggu ini berat.
無理|むり|mustahil; terlalu dipaksakan|一人で運ぶのは無理です。|Mengangkutnya sendirian itu mustahil.
心配|しんぱい|khawatir|試験が心配です。|Saya khawatir soal ujian.
安心|あんしん|lega; tenang|無事に着いて安心しました。|Saya lega karena tiba dengan selamat.
残念|ざんねん|disayangkan|行けなくて残念です。|Sayang sekali saya tidak bisa pergi.
親切|しんせつ|ramah; baik|駅員さんは親切でした。|Petugas stasiun itu ramah.
我慢する|がまんする|menahan diri; bersabar|痛いけれど我慢します。|Walau sakit, saya bertahan.
# n4-body
腰|こし|pinggang|腰が痛いです。|Pinggang saya sakit.
肌|はだ|kulit|冬は肌が乾燥します。|Kulit menjadi kering saat musim dingin.
首|くび|leher|首が痛くて動かせません。|Leher saya sakit sehingga tidak bisa digerakkan.
肩|かた|bahu|肩が凝っています。|Bahu saya pegal.
背中|せなか|punggung|背中がかゆいです。|Punggung saya gatal.
胃|い|lambung|胃が痛いです。|Lambung saya sakit.
指|ゆび|jari|指を怪我しました。|Jari saya terluka.
爪|つめ|kuku|爪を切ります。|Saya memotong kuku.
髪|かみ|rambut|髪が長くなりました。|Rambut saya sudah panjang.
肘|ひじ|siku|肘が痛いです。|Siku saya sakit.
血|ち|darah|指から血が出ています。|Darah keluar dari jari saya.
咳|せき|batuk|咳が止まりません。|Batuk saya tidak berhenti.
眼鏡|めがね|kacamata|眼鏡をかけて本を読みます。|Saya membaca buku dengan memakai kacamata.
注射|ちゅうしゃ|suntikan|注射は痛くありませんでした。|Suntikannya tidak sakit.
汗|あせ|keringat|運動して汗をかきました。|Saya berkeringat setelah berolahraga.
睡眠|すいみん|tidur; waktu tidur|睡眠は大切です。|Tidur yang cukup itu penting.
入院する|にゅういんする|dirawat inap|先週から入院しています。|Sejak minggu lalu dia dirawat inap.
退院する|たいいんする|keluar dari rumah sakit|来週、退院できます。|Minggu depan dia bisa keluar dari rumah sakit.
健康|けんこう|kesehatan|健康のために歩いています。|Saya berjalan demi kesehatan.
お見舞い|おみまい|menjenguk orang sakit|友達のお見舞いに行きます。|Saya pergi menjenguk teman yang sakit.
# n4-home
引っ越す|ひっこす|pindah rumah|来月、東京に引っ越します。|Bulan depan saya pindah ke Tokyo.
家賃|やちん|uang sewa|この部屋の家賃は高いです。|Sewa kamar ini mahal.
隣|となり|sebelah; tetangga|隣の人はとても静かです。|Tetangga sebelah sangat tenang.
玄関|げんかん|pintu masuk (genkan)|玄関で靴を脱ぎます。|Saya melepas sepatu di genkan.
廊下|ろうか|lorong|廊下を走らないでください。|Tolong jangan berlari di lorong.
居間|いま|ruang keluarga|家族は居間でテレビを見ています。|Keluarga menonton TV di ruang keluarga.
寝室|しんしつ|kamar tidur|寝室にはベッドがあります。|Di kamar tidur ada tempat tidur.
階段|かいだん|tangga|階段で二階へ行きます。|Saya naik ke lantai dua lewat tangga.
屋根|やね|atap|屋根に雪が積もっています。|Salju menumpuk di atap.
壁|かべ|dinding|壁に絵をかけました。|Saya menggantung lukisan di dinding.
床|ゆか|lantai|床を掃除しました。|Saya membersihkan lantai.
窓|まど|jendela|窓を開けてもいいですか。|Bolehkah saya membuka jendela?
鍵|かぎ|kunci|鍵をかけるのを忘れました。|Saya lupa mengunci pintu.
電気|でんき|listrik; lampu|電気を消してください。|Tolong matikan lampunya.
冷蔵庫|れいぞうこ|kulkas|冷蔵庫にジュースが入っています。|Ada jus di dalam kulkas.
洗濯機|せんたくき|mesin cuci|洗濯機が壊れました。|Mesin cuci rusak.
掃除機|そうじき|penyedot debu|掃除機で部屋をきれいにします。|Saya membersihkan kamar dengan penyedot debu.
布団|ふとん|kasur lipat (futon)|布団を敷いて寝ます。|Saya menggelar futon lalu tidur.
棚|たな|rak|本を棚に並べます。|Saya menata buku di rak.
引き出し|ひきだし|laci|引き出しにはさみが入っています。|Ada gunting di dalam laci.
# n4-city
市役所|しやくしょ|kantor balai kota|市役所で書類をもらいました。|Saya mengambil dokumen di balai kota.
警察|けいさつ|polisi|警察に電話しました。|Saya menelepon polisi.
交番|こうばん|pos polisi|交番で道を聞きました。|Saya menanyakan jalan di pos polisi.
消防署|しょうぼうしょ|kantor pemadam kebakaran|消防署は駅の近くです。|Kantor pemadam kebakaran dekat stasiun.
市場|いちば|pasar|市場で魚を買いました。|Saya membeli ikan di pasar.
商店街|しょうてんがい|kawasan pertokoan|商店街はいつも賑やかです。|Jalan pertokoan selalu ramai.
港|みなと|pelabuhan|港に大きい船があります。|Ada kapal besar di pelabuhan.
工場|こうじょう|pabrik|父は工場で働いています。|Ayah bekerja di pabrik.
会場|かいじょう|tempat acara|会場はどこですか。|Di mana tempat acaranya?
美術館|びじゅつかん|museum seni|美術館で絵を見ました。|Saya melihat lukisan di museum seni.
博物館|はくぶつかん|museum sejarah/umum|博物館は月曜日が休みです。|Museum libur pada hari Senin.
動物園|どうぶつえん|kebun binatang|日曜日に動物園へ行きました。|Hari Minggu saya pergi ke kebun binatang.
遊園地|ゆうえんち|taman hiburan|遊園地で子どもが遊んでいます。|Anak-anak bermain di taman hiburan.
銭湯|せんとう|pemandian umum|銭湯でゆっくりしました。|Saya bersantai di pemandian umum.
お寺|おてら|kuil Buddha|京都にはお寺がたくさんあります。|Di Kyoto ada banyak kuil Buddha.
広場|ひろば|lapangan|広場で子どもが遊んでいます。|Anak-anak bermain di lapangan.
交差点|こうさてん|persimpangan|次の交差点を右へ曲がってください。|Belok kanan di persimpangan berikutnya.
踏切|ふみきり|perlintasan kereta|踏切の前で止まります。|Saya berhenti di depan perlintasan kereta.
通り|とおり|jalan raya|この通りはいつも賑やかです。|Jalan ini selalu ramai.
駐車場|ちゅうしゃじょう|tempat parkir|駐車場に車を止めます。|Saya memarkir mobil di tempat parkir.
# n4-work
打ち合わせ|うちあわせ|pertemuan koordinasi|明日、打ち合わせがあります。|Besok ada pertemuan koordinasi.
資料|しりょう|materi; dokumen|会議の資料をコピーします。|Saya memfotokopi materi rapat.
予定|よてい|rencana; jadwal|明日の予定を教えてください。|Tolong beri tahu jadwal besok.
約束|やくそく|janji|友達と約束があります。|Saya punya janji dengan teman.
締め切り|しめきり|batas waktu|レポートの締め切りは金曜日です。|Batas waktu laporan adalah hari Jumat.
残業|ざんぎょう|lembur|今日は残業しなければなりません。|Hari ini saya harus lembur.
転勤|てんきん|dimutasi|来月、大阪に転勤します。|Bulan depan saya dimutasi ke Osaka.
|ボーナス|bonus|夏にボーナスをもらいました。|Saya menerima bonus di musim panas.
経営|けいえい|manajemen; mengelola|父は小さい店を経営しています。|Ayah mengelola sebuah toko kecil.
上司|じょうし|atasan|上司に報告します。|Saya melapor kepada atasan.
部長|ぶちょう|kepala bagian|部長に相談します。|Saya berkonsultasi dengan kepala bagian.
課長|かちょう|kepala seksi|課長は会議中です。|Kepala seksi sedang rapat.
同僚|どうりょう|rekan kerja|同僚と昼ご飯を食べます。|Saya makan siang dengan rekan kerja.
お客さん|おきゃくさん|tamu; pelanggan|お客さんが来ました。|Pelanggan sudah datang.
受付|うけつけ|resepsionis; penerimaan|受付で名前を書いてください。|Tolong tulis nama Anda di resepsionis.
契約|けいやく|kontrak|新しい契約を結びました。|Kami membuat kontrak baru.
就職する|しゅうしょくする|mendapat pekerjaan|来年、会社に就職します。|Tahun depan saya mulai bekerja di perusahaan.
辞める|やめる|berhenti; mengundurkan diri|先月、会社を辞めました。|Bulan lalu saya keluar dari perusahaan.
申し込む|もうしこむ|mendaftar; mengajukan|コースに申し込みました。|Saya mendaftar kursus.
参加する|さんかする|berpartisipasi|パーティーに参加します。|Saya ikut pesta itu.
# n4-education
講義|こうぎ|kuliah|午後の講義は眠くなります。|Kuliah siang membuat mengantuk.
課題|かだい|tugas|課題を提出しました。|Saya mengumpulkan tugas.
受験|じゅけん|mengikuti ujian masuk|来年、大学を受験します。|Tahun depan saya mengikuti ujian masuk universitas.
合格する|ごうかくする|lulus ujian|試験に合格しました。|Saya lulus ujian.
成績|せいせき|nilai; prestasi|成績が上がりました。|Nilai saya naik.
説明|せつめい|penjelasan|先生が文法を説明しました。|Guru menjelaskan tata bahasa.
答え|こたえ|jawaban|答えを書いてください。|Tolong tuliskan jawabannya.
問題|もんだい|soal; masalah|この問題は難しいです。|Soal ini sulit.
意味|いみ|arti|この言葉の意味が分かりません。|Saya tidak mengerti arti kata ini.
教科書|きょうかしょ|buku pelajaran|教科書の三ページを開いてください。|Tolong buka halaman tiga buku pelajaran.
文法|ぶんぽう|tata bahasa|日本語の文法は難しいですか。|Apakah tata bahasa Jepang sulit?
発音|はつおん|pelafalan|発音を直してもらいました。|Pelafalan saya dikoreksi.
作文|さくぶん|karangan|日本語で作文を書きました。|Saya menulis karangan dalam bahasa Jepang.
翻訳|ほんやく|terjemahan|この小説は翻訳で読みました。|Saya membaca novel ini dalam terjemahan.
通訳|つうやく|penerjemah lisan|彼女は通訳の仕事をしています。|Dia bekerja sebagai penerjemah lisan.
留学|りゅうがく|belajar di luar negeri|来年、日本へ留学します。|Tahun depan saya belajar ke Jepang.
卒業する|そつぎょうする|lulus (dari sekolah)|三月に大学を卒業します。|Bulan Maret saya lulus kuliah.
入学する|にゅうがくする|masuk sekolah|四月に大学に入学しました。|Bulan April saya masuk universitas.
大学院|だいがくいん|pascasarjana|大学院で経済を勉強したいです。|Saya ingin belajar ekonomi di pascasarjana.
研究|けんきゅう|penelitian|彼は環境の研究をしています。|Dia melakukan penelitian tentang lingkungan.
# n4-travel
日帰り|ひがえり|pulang pergi di hari yang sama|京都へ日帰りで行きました。|Saya pergi ke Kyoto pulang pergi di hari yang sama.
出発する|しゅっぱつする|berangkat|電車は八時に出発します。|Kereta berangkat pukul delapan.
到着する|とうちゃくする|tiba|飛行機は十時に到着します。|Pesawat tiba pukul sepuluh.
運転|うんてん|mengemudi|父は毎日、車を運転します。|Ayah mengemudi mobil setiap hari.
座席|ざせき|tempat duduk|座席を予約しました。|Saya memesan tempat duduk.
定期券|ていきけん|kartu langganan|定期券を買いました。|Saya membeli kartu langganan.
片道|かたみち|sekali jalan|片道で千円です。|Sekali jalan seribu yen.
往復|おうふく|pulang pergi|往復の切符をください。|Tolong berikan tiket pulang pergi.
特急|とっきゅう|kereta ekspres terbatas|特急で一時間かかります。|Naik kereta ekspres terbatas memakan waktu satu jam.
急行|きゅうこう|kereta ekspres|急行は小さい駅に止まりません。|Kereta ekspres tidak berhenti di stasiun kecil.
新幹線|しんかんせん|kereta peluru|新幹線で京都へ行きます。|Saya pergi ke Kyoto naik shinkansen.
遅れる|おくれる|terlambat|電車が十分遅れました。|Kereta terlambat sepuluh menit.
間に合う|まにあう|keburu|急げば間に合います。|Kalau bergegas, akan keburu.
渋滞|じゅうたい|kemacetan|道が渋滞しています。|Jalan sedang macet.
迷う|まよう|tersesat; bimbang|山で道に迷いました。|Saya tersesat di gunung.
案内する|あんないする|memandu; menunjukkan|町を案内します。|Saya akan memandu Anda berkeliling kota.
方向|ほうこう|arah|駅はどちらの方向ですか。|Stasiun ke arah mana?
改札|かいさつ|gerbang tiket|改札で待っています。|Saya menunggu di gerbang tiket.
泊まる|とまる|menginap|ホテルに二日泊まりました。|Saya menginap dua hari di hotel.
税関|ぜいかん|bea cukai|税関で荷物を調べます。|Barang bawaan diperiksa di bea cukai.
# n4-shopping
税金|ぜいきん|pajak|税金が上がりました。|Pajak naik.
割引|わりびき|diskon|今日は十パーセントの割引です。|Hari ini ada diskon sepuluh persen.
払う|はらう|membayar|現金で払います。|Saya membayar tunai.
お釣り|おつり|uang kembalian|お釣りをもらいました。|Saya menerima uang kembalian.
現金|げんきん|uang tunai|現金は持っていません。|Saya tidak membawa uang tunai.
領収書|りょうしゅうしょ|kuitansi|領収書をください。|Tolong berikan kuitansi.
預ける|あずける|menitipkan|荷物をロッカーに預けます。|Saya menitipkan barang di loker.
貯金する|ちょきんする|menabung|毎月、少しずつ貯金します。|Saya menabung sedikit demi sedikit tiap bulan.
下ろす|おろす|menarik (uang)|銀行でお金を下ろします。|Saya menarik uang di bank.
両替する|りょうがえする|menukar uang|空港で円に両替しました。|Saya menukar ke yen di bandara.
計算する|けいさんする|menghitung|合計を計算してください。|Tolong hitung totalnya.
合計|ごうけい|total|合計で五千円です。|Totalnya lima ribu yen.
|レシート|struk|レシートをもらってください。|Tolong ambil strukmu.
商品|しょうひん|produk|新しい商品が届きました。|Produk baru telah datang.
包む|つつむ|membungkus|プレゼントを包んでください。|Tolong bungkuskan hadiahnya.
値上げ|ねあげ|kenaikan harga|来月から値上げします。|Mulai bulan depan harga naik.
品物|しなもの|barang; produk|品物が届きました。|Barangnya sudah datang.
|サイズ|ukuran|もう少し大きいサイズはありますか。|Apakah ada ukuran yang sedikit lebih besar?
試着する|しちゃくする|mencoba pakaian|この服を試着してもいいですか。|Bolehkah saya mencoba baju ini?
無料|むりょう|gratis|入場は無料です。|Masuknya gratis.
# n4-nature
景色|けしき|pemandangan|山の景色がきれいです。|Pemandangan gunung itu indah.
波|なみ|ombak|今日は波が高いです。|Ombak hari ini tinggi.
谷|たに|lembah|谷に川が流れています。|Sungai mengalir di lembah.
森|もり|hutan|森の中を散歩しました。|Saya berjalan-jalan di dalam hutan.
湖|みずうみ|danau|湖できれいな景色を見ました。|Saya melihat pemandangan indah di danau.
島|しま|pulau|あの島には人が住んでいません。|Pulau itu tidak berpenghuni.
夕日|ゆうひ|matahari terbenam|夕日がとてもきれいでした。|Matahari terbenam sangat indah.
洪水|こうずい|banjir|大雨で洪水になりました。|Karena hujan lebat terjadi banjir.
地震|じしん|gempa bumi|昨日、大きい地震がありました。|Kemarin terjadi gempa besar.
雷|かみなり|petir|雷が鳴っています。|Petir sedang menyambar.
虹|にじ|pelangi|雨のあとで虹が出ました。|Setelah hujan muncul pelangi.
太陽|たいよう|matahari|太陽が昇ります。|Matahari terbit.
光|ひかり|cahaya|窓から光が入ります。|Cahaya masuk dari jendela.
影|かげ|bayangan|木の影で休みます。|Saya beristirahat di bawah bayangan pohon.
湿度|しつど|kelembapan|夏は湿度が高いです。|Kelembapan tinggi saat musim panas.
気温|きおん|suhu udara|今日の気温は三十度です。|Suhu hari ini tiga puluh derajat.
蒸し暑い|むしあつい|panas dan lembap|今日は蒸し暑いです。|Hari ini panas dan lembap.
肌寒い|はだざむい|dingin menusuk|朝は肌寒いです。|Pagi hari terasa dingin menusuk.
晴れる|はれる|menjadi cerah|午後から晴れるでしょう。|Sepertinya mulai siang akan cerah.
曇る|くもる|berawan|明日は曇るそうです。|Katanya besok berawan.
# n4-society
|ニュース|berita|朝、ニュースを見ます。|Pagi hari saya menonton berita.
新聞|しんぶん|koran|父は毎朝新聞を読みます。|Ayah membaca koran setiap pagi.
雑誌|ざっし|majalah|美容院で雑誌を読みました。|Saya membaca majalah di salon.
放送|ほうそう|siaran|このラジオ放送は夜十時からです。|Siaran radio ini mulai pukul sepuluh malam.
番組|ばんぐみ|acara (TV)|好きな番組がありますか。|Apakah ada acara favoritmu?
事故|じこ|kecelakaan|駅の前で事故がありました。|Terjadi kecelakaan di depan stasiun.
火事|かじ|kebakaran|昨日の夜、火事がありました。|Tadi malam terjadi kebakaran.
泥棒|どろぼう|pencuri|家に泥棒が入りました。|Pencuri masuk ke rumah.
法律|ほうりつ|hukum; undang-undang|法律を守りましょう。|Mari patuhi hukum.
政治|せいじ|politik|政治のニュースは難しいです。|Berita politik itu sulit.
経済|けいざい|ekonomi|大学で経済を勉強しています。|Saya belajar ekonomi di universitas.
社会|しゃかい|masyarakat|社会のルールを守ります。|Saya menaati aturan masyarakat.
文化|ぶんか|budaya|日本の文化に興味があります。|Saya tertarik pada budaya Jepang.
習慣|しゅうかん|kebiasaan|早く起きるのはいい習慣です。|Bangun pagi adalah kebiasaan yang baik.
祭り|まつり|festival|夏に町で祭りがあります。|Saat musim panas ada festival di kota.
結婚する|けっこんする|menikah|姉は来年結婚します。|Kakak perempuan saya akan menikah tahun depan.
お祝い|おいわい|perayaan; hadiah selamat|結婚のお祝いを送りました。|Saya mengirim hadiah selamat pernikahan.
葬式|そうしき|upacara pemakaman|祖父の葬式に出ました。|Saya menghadiri pemakaman kakek.
招待する|しょうたいする|mengundang|友達を誕生日に招待しました。|Saya mengundang teman ke acara ulang tahun.
挨拶する|あいさつする|memberi salam|近所の人に挨拶します。|Saya memberi salam kepada tetangga.
# n4-food
食器|しょっき|peralatan makan|食器を洗います。|Saya mencuci peralatan makan.
材料|ざいりょう|bahan|料理の材料を買いに行きます。|Saya pergi membeli bahan masakan.
味|あじ|rasa|この料理は味が薄いです。|Masakan ini rasanya hambar.
甘い|あまい|manis|甘いお菓子が好きです。|Saya suka kue yang manis.
辛い|からい|pedas|このカレーは辛いです。|Kari ini pedas.
苦い|にがい|pahit|コーヒーが苦いです。|Kopinya pahit.
酸っぱい|すっぱい|asam|このみかんは酸っぱいです。|Jeruk ini asam.
塩|しお|garam|スープに塩を入れます。|Saya menambahkan garam ke sup.
砂糖|さとう|gula|コーヒーに砂糖を入れません。|Saya tidak memasukkan gula ke kopi.
醤油|しょうゆ|kecap asin|刺身に醤油をつけます。|Saya mencocol sashimi dengan kecap asin.
焼く|やく|memanggang; membakar|魚を焼きます。|Saya memanggang ikan.
煮る|にる|merebus dengan bumbu|野菜を煮ます。|Saya merebus sayuran.
茹でる|ゆでる|merebus dalam air saja|卵を茹でます。|Saya merebus telur.
炒める|いためる|menumis|野菜を炒めます。|Saya menumis sayuran.
切る|きる|memotong|玉ねぎを切ります。|Saya memotong bawang bombai.
冷める|さめる|menjadi dingin|スープが冷めてしまいました。|Supnya sudah menjadi dingin.
温める|あたためる|menghangatkan|ご飯を温めて食べます。|Saya menghangatkan nasi lalu memakannya.
外食する|がいしょくする|makan di luar|週末は外食します。|Akhir pekan saya makan di luar.
予約する|よやくする|memesan tempat|レストランを予約しました。|Saya memesan tempat di restoran.
お弁当|おべんとう|bekal makan|毎日、お弁当を作ります。|Saya membuat bekal setiap hari.
# n4-expressions
必ず|かならず|tanpa kecuali; wajib|明日は必ず来てください。|Besok pastikan Anda datang.
きっと|きっと|pasti (dugaan kuat)|彼はきっと来ます。|Dia pasti akan datang.
多分|たぶん|mungkin|多分、雨が降るでしょう。|Mungkin akan hujan.
もし|もし|seandainya|もし時間があれば、手伝います。|Kalau ada waktu, saya akan membantu.
たとえば|たとえば|misalnya|たとえば、寿司や天ぷらです。|Misalnya sushi dan tempura.
ずっと|ずっと|terus-menerus; jauh lebih|ずっと日本に住みたいです。|Saya ingin terus tinggal di Jepang.
もうすぐ|もうすぐ|sebentar lagi|もうすぐ夏休みです。|Sebentar lagi liburan musim panas.
急に|きゅうに|tiba-tiba|急に雨が降ってきました。|Tiba-tiba hujan turun.
だんだん|だんだん|berangsur-angsur|だんだん暖かくなりました。|Cuaca berangsur menjadi hangat.
やっと|やっと|akhirnya|やっと宿題が終わりました。|Akhirnya PR saya selesai.
とうとう|とうとう|pada akhirnya|とうとう試験に合格しました。|Pada akhirnya saya lulus ujian.
まるで|まるで|seolah-olah|まるで夢のようです。|Seperti mimpi saja.
特に|とくに|terutama|特に果物が好きです。|Saya terutama suka buah.
実は|じつは|sebenarnya|実は、まだ食べていません。|Sebenarnya saya belum makan.
|ちょうど|tepat; pas|ちょうど十時です。|Sekarang tepat pukul sepuluh.
それで|それで|karena itu; lalu|雨でした。それで、行きませんでした。|Hujan. Karena itu saya tidak pergi.
ところで|ところで|ngomong-ngomong|ところで、明日は空いていますか。|Ngomong-ngomong, apakah besok Anda luang?
しかし|しかし|akan tetapi|高いです。しかし、品質はいいです。|Mahal. Akan tetapi kualitasnya bagus.
それでも|それでも|walaupun begitu|疲れていました。それでも、仕事を続けました。|Saya lelah. Meski begitu, saya melanjutkan pekerjaan.
すると|すると|lalu; kemudian|ドアを開けました。すると、猫がいました。|Saya membuka pintu. Lalu ada seekor kucing.
`;

function parse(): VocabEntry[] {
  const out: VocabEntry[] = [];
  let cat = "";
  for (const raw of RAW.split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith("#")) {
      cat = l.slice(1).trim();
      continue;
    }
    const [kanji, hiragana, meaning, example_jp, example_id] = l.split("|");
    if (!cat || !hiragana || !meaning || !example_jp || !example_id) throw new Error(`Baris kosakata N4 tidak valid: ${l}`);
    out.push({
      key: `vocab:${cat}:${kanji || hiragana}:${hiragana}`,
      kanji,
      hiragana,
      romaji: toRomaji(hiragana),
      meaning,
      example_jp,
      example_id,
      category: cat,
      jlpt_level: "N4",
    });
  }
  return out;
}

export const VOCABULARY_N4: VocabEntry[] = parse();
