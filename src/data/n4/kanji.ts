import type { KanjiEntry } from "@/data/kanji";

/**
 * Format: kanji|onyomi|kunyomi|arti|jumlah goresan|kata contoh|bacaan kata|arti kata|kalimat contoh|terjemahan
 * Daftar kanji dasar untuk level N4 (tidak resmi; JLPT tidak lagi menerbitkan daftar kanji resmi).
 */
const RAW = `
事|ジ|こと|hal; urusan|8|仕事|しごと|pekerjaan|仕事が忙しいです。|Pekerjaan saya sibuk.
社|シャ|やしろ|perusahaan; kuil|7|会社|かいしゃ|perusahaan|兄は会社で働いています。|Kakak saya bekerja di perusahaan.
自|ジ・シ|みずか(ら)|diri sendiri|6|自分|じぶん|diri sendiri|自分で作りました。|Saya membuatnya sendiri.
同|ドウ|おな(じ)|sama|6|同じ|おなじ|sama|私たちは同じ学校です。|Kami bersekolah di sekolah yang sama.
者|シャ|もの|orang|8|学者|がくしゃ|cendekiawan|あの人は有名な学者です。|Orang itu adalah cendekiawan terkenal.
地|チ・ジ|—|tanah; tempat|6|地図|ちず|peta|地図で道を調べます。|Saya mencari jalan di peta.
業|ギョウ|わざ|usaha; bisnis|13|授業|じゅぎょう|pelajaran|授業は九時に始まります。|Pelajaran dimulai pukul sembilan.
方|ホウ|かた|arah; cara; orang (sopan)|4|読み方|よみかた|cara membaca|この漢字の読み方を教えてください。|Tolong ajari cara membaca kanji ini.
場|ジョウ|ば|tempat|12|駐車場|ちゅうしゃじょう|tempat parkir|駐車場は無料です。|Tempat parkirnya gratis.
員|イン|—|anggota; petugas|10|店員|てんいん|pegawai toko|店員は親切でした。|Pegawai tokonya ramah.
開|カイ|あ(く)・ひら(く)|membuka|12|開く|あく|terbuka|店は九時に開きます。|Toko buka pukul sembilan.
閉|ヘイ|し(める)・と(じる)|menutup|11|閉める|しめる|menutup|窓を閉めてください。|Tolong tutup jendelanya.
家|カ・ケ|いえ・うち|rumah; keluarga|10|家族|かぞく|keluarga|家族と一緒に住んでいます。|Saya tinggal bersama keluarga.
室|シツ|むろ|ruangan|9|教室|きょうしつ|ruang kelas|教室に学生が十人います。|Di ruang kelas ada sepuluh pelajar.
院|イン|—|institusi; rumah sakit|10|病院|びょういん|rumah sakit|病院は駅の近くにあります。|Rumah sakit ada dekat stasiun.
病|ビョウ|や(む)|sakit|10|病気|びょうき|penyakit|病気のとき、薬を飲みます。|Saat sakit, saya minum obat.
医|イ|—|dokter; pengobatan|7|医者|いしゃ|dokter|医者に相談します。|Saya berkonsultasi dengan dokter.
薬|ヤク|くすり|obat|16|薬局|やっきょく|apotek|薬局で薬を買います。|Saya membeli obat di apotek.
体|タイ|からだ|tubuh|7|体育|たいいく|olahraga (pelajaran)|体育の授業は楽しいです。|Pelajaran olahraga menyenangkan.
頭|トウ・ズ|あたま|kepala|16|頭痛|ずつう|sakit kepala|頭痛がするので休みます。|Karena sakit kepala, saya beristirahat.
顔|ガン|かお|wajah|18|笑顔|えがお|wajah tersenyum|彼女はいつも笑顔です。|Dia selalu tersenyum.
声|セイ|こえ|suara|7|大声|おおごえ|suara keras|大声で話さないでください。|Tolong jangan bicara dengan suara keras.
心|シン|こころ|hati; perasaan|4|安心|あんしん|lega|無事で安心しました。|Saya lega karena selamat.
思|シ|おも(う)|berpikir; merasa|9|思う|おもう|berpikir|明日は雨だと思います。|Saya kira besok hujan.
考|コウ|かんが(える)|memikirkan|6|考え|かんがえ|pemikiran|あなたの考えを聞かせてください。|Tolong ceritakan pendapat Anda.
知|チ|し(る)|mengetahui|8|知らせ|しらせ|kabar; pemberitahuan|いい知らせがあります。|Ada kabar baik.
教|キョウ|おし(える)|mengajar|11|教室|きょうしつ|ruang kelas|教室で日本語を教えます。|Saya mengajar bahasa Jepang di ruang kelas.
習|シュウ|なら(う)|belajar; berlatih|11|練習|れんしゅう|latihan|毎日ピアノを練習します。|Saya berlatih piano setiap hari.
勉|ベン|—|berusaha; rajin|10|勉強|べんきょう|belajar|図書館で勉強します。|Saya belajar di perpustakaan.
強|キョウ・ゴウ|つよ(い)|kuat|11|強い|つよい|kuat|今日は風が強いです。|Hari ini anginnya kencang.
研|ケン|と(ぐ)|mengasah; meneliti|9|研究|けんきゅう|penelitian|大学で研究をしています。|Saya melakukan penelitian di universitas.
究|キュウ|きわ(める)|menyelidiki sampai tuntas|7|研究室|けんきゅうしつ|laboratorium|先生は研究室にいます。|Guru ada di laboratorium.
質|シツ|—|mutu; sifat|15|質問|しつもん|pertanyaan|質問に答えてください。|Tolong jawab pertanyaannya.
問|モン|と(う)|bertanya; soal|11|問題|もんだい|soal; masalah|問題は三つあります。|Ada tiga soal.
題|ダイ|—|judul; tema|18|宿題|しゅくだい|PR|宿題を出してください。|Tolong kumpulkan PR.
答|トウ|こた(える)|menjawab|12|答え|こたえ|jawaban|正しい答えを選びます。|Saya memilih jawaban yang benar.
試|シ|ため(す)|mencoba; menguji|13|試験|しけん|ujian|試験は来週です。|Ujiannya minggu depan.
験|ケン|—|uji; bukti|18|経験|けいけん|pengalaman|日本で働いた経験があります。|Saya punya pengalaman bekerja di Jepang.
道|ドウ|みち|jalan; cara|12|歩道|ほどう|trotoar|歩道を歩いてください。|Tolong berjalan di trotoar.
町|チョウ|まち|kota kecil; kota|7|町|まち|kota|私の町は小さいです。|Kota saya kecil.
駅|エキ|—|stasiun|14|駅員|えきいん|petugas stasiun|駅員に道を聞きました。|Saya menanyakan jalan kepada petugas stasiun.
屋|オク|や|toko; atap|9|本屋|ほんや|toko buku|本屋で雑誌を買いました。|Saya membeli majalah di toko buku.
公|コウ|おおやけ|umum|4|公園|こうえん|taman|公園で散歩します。|Saya jalan-jalan di taman.
園|エン|その|kebun; taman|13|動物園|どうぶつえん|kebun binatang|動物園で象を見ました。|Saya melihat gajah di kebun binatang.
海|カイ|うみ|laut|9|海外|かいがい|luar negeri|海外へ旅行したいです。|Saya ingin bepergian ke luar negeri.
森|シン|もり|hutan|12|森|もり|hutan|森の中は静かです。|Di dalam hutan itu sunyi.
林|リン|はやし|hutan kecil; kebun|8|林|はやし|hutan kecil|林の中を歩きます。|Saya berjalan di dalam hutan kecil.
空|クウ|そら・あ(く)|langit; kosong|8|空港|くうこう|bandara|空港で友達を迎えます。|Saya menjemput teman di bandara.
風|フウ|かぜ|angin|9|台風|たいふう|topan|台風で電車が止まりました。|Karena topan, kereta berhenti.
雪|セツ|ゆき|salju|11|大雪|おおゆき|salju lebat|大雪で学校が休みになりました。|Karena salju lebat, sekolah libur.
春|シュン|はる|musim semi|9|春休み|はるやすみ|liburan musim semi|春休みに旅行します。|Saya bepergian saat liburan musim semi.
夏|カ|なつ|musim panas|10|夏休み|なつやすみ|liburan musim panas|夏休みは海へ行きます。|Liburan musim panas saya pergi ke laut.
秋|シュウ|あき|musim gugur|9|秋|あき|musim gugur|秋は涼しくなります。|Musim gugur menjadi sejuk.
冬|トウ|ふゆ|musim dingin|5|冬休み|ふゆやすみ|liburan musim dingin|冬休みに家族と過ごします。|Saya menghabiskan liburan musim dingin bersama keluarga.
朝|チョウ|あさ|pagi|12|朝ご飯|あさごはん|sarapan|朝ご飯はパンです。|Sarapan saya roti.
昼|チュウ|ひる|siang|9|昼休み|ひるやすみ|istirahat siang|昼休みに散歩します。|Saya jalan-jalan saat istirahat siang.
夜|ヤ|よる|malam|8|夜中|よなか|tengah malam|夜中に目が覚めました。|Saya terbangun di tengah malam.
夕|セキ|ゆう|sore|3|夕方|ゆうがた|sore hari|夕方、買い物に行きます。|Sore hari saya pergi berbelanja.
晩|バン|—|petang; malam awal|12|今晩|こんばん|malam ini|今晩、友達と会います。|Malam ini saya bertemu teman.
曜|ヨウ|—|hari dalam seminggu|18|日曜日|にちようび|hari Minggu|日曜日は家で休みます。|Hari Minggu saya beristirahat di rumah.
早|ソウ|はや(い)|cepat; awal|6|早く|はやく|dengan cepat; awal|明日は早く起きます。|Besok saya bangun pagi-pagi.
遅|チ|おそ(い)|lambat; terlambat|12|遅い|おそい|lambat; larut|もう遅いので帰ります。|Karena sudah larut, saya pulang.
近|キン|ちか(い)|dekat|7|近所|きんじょ|lingkungan sekitar|近所に公園があります。|Di sekitar sini ada taman.
遠|エン|とお(い)|jauh|13|遠い|とおい|jauh|駅から遠いです。|Jauh dari stasiun.
通|ツウ|とお(る)・かよ(う)|melewati; pergi-pulang|10|通る|とおる|melewati|この道はバスが通ります。|Bus lewat di jalan ini.
歩|ホ|ある(く)|berjalan|8|散歩|さんぽ|jalan-jalan|毎朝、散歩します。|Setiap pagi saya jalan-jalan.
走|ソウ|はし(る)|berlari|7|走る|はしる|berlari|毎朝、公園を走ります。|Setiap pagi saya berlari di taman.
止|シ|と(まる)|berhenti|4|止まる|とまる|berhenti|電車が止まりました。|Kereta berhenti.
建|ケン|た(てる)|membangun|9|建物|たてもの|bangunan|あの建物は図書館です。|Bangunan itu adalah perpustakaan.
住|ジュウ|す(む)|tinggal|7|住所|じゅうしょ|alamat|住所を書いてください。|Tolong tulis alamat Anda.
所|ショ|ところ|tempat|8|台所|だいどころ|dapur|台所で料理します。|Saya memasak di dapur.
親|シン|おや|orang tua|16|両親|りょうしん|kedua orang tua|両親は田舎に住んでいます。|Kedua orang tua saya tinggal di desa.
兄|ケイ・キョウ|あに|kakak laki-laki|5|兄|あに|kakak laki-laki (milik sendiri)|兄は東京で働いています。|Kakak laki-laki saya bekerja di Tokyo.
弟|ダイ・テイ|おとうと|adik laki-laki|7|弟|おとうと|adik laki-laki (milik sendiri)|弟は高校生です。|Adik laki-laki saya siswa SMA.
姉|シ|あね|kakak perempuan|8|姉|あね|kakak perempuan (milik sendiri)|姉は先生です。|Kakak perempuan saya guru.
妹|マイ|いもうと|adik perempuan|8|妹|いもうと|adik perempuan (milik sendiri)|妹は犬が好きです。|Adik perempuan saya suka anjing.
族|ゾク|—|keluarga; suku|11|家族|かぞく|keluarga|家族は五人です。|Keluarga saya lima orang.
犬|ケン|いぬ|anjing|4|子犬|こいぬ|anak anjing|子犬が生まれました。|Anak anjing telah lahir.
猫|ビョウ|ねこ|kucing|11|子猫|こねこ|anak kucing|子猫が寝ています。|Anak kucing sedang tidur.
魚|ギョ|さかな|ikan|11|魚屋|さかなや|toko ikan|魚屋で魚を買います。|Saya membeli ikan di toko ikan.
肉|ニク|—|daging|6|牛肉|ぎゅうにく|daging sapi|牛肉を焼きます。|Saya memanggang daging sapi.
米|ベイ・マイ|こめ|beras|6|お米|おこめ|beras|お米を洗います。|Saya mencuci beras.
茶|チャ・サ|—|teh|9|お茶|おちゃ|teh|お茶を飲みませんか。|Mau minum teh?
飯|ハン|めし|nasi; makanan|12|ご飯|ごはん|nasi; makan|晩ご飯を作ります。|Saya memasak makan malam.
料|リョウ|—|bahan; biaya|10|料理|りょうり|masakan|料理が上手です。|Dia pandai memasak.
理|リ|—|logika; prinsip|11|理由|りゆう|alasan|遅れた理由を話します。|Saya akan menjelaskan alasan keterlambatan.
色|ショク・シキ|いろ|warna|6|色|いろ|warna|好きな色は青です。|Warna kesukaan saya biru.
黒|コク|くろ|hitam|11|黒い|くろい|hitam|黒い犬を飼っています。|Saya memelihara anjing hitam.
重|ジュウ・チョウ|おも(い)|berat; penting|9|重い|おもい|berat|荷物が重いです。|Barang bawaannya berat.
軽|ケイ|かる(い)|ringan|12|軽い|かるい|ringan|軽い上着を着ます。|Saya memakai jaket yang ringan.
広|コウ|ひろ(い)|luas|5|広い|ひろい|luas|広い公園で遊びます。|Saya bermain di taman yang luas.
明|メイ・ミョウ|あか(るい)|terang; jelas|8|説明|せつめい|penjelasan|先生が説明します。|Guru akan menjelaskan.
暗|アン|くら(い)|gelap|13|暗い|くらい|gelap|部屋が暗いです。|Kamarnya gelap.
暑|ショ|あつ(い)|panas (cuaca)|12|暑い|あつい|panas|夏は暑いです。|Musim panas itu panas.
寒|カン|さむ(い)|dingin (cuaca)|12|寒い|さむい|dingin|冬は寒いです。|Musim dingin itu dingin.
悪|アク|わる(い)|buruk|11|悪い|わるい|buruk|天気が悪いです。|Cuacanya buruk.
楽|ガク・ラク|たの(しい)|menyenangkan; musik|13|楽しい|たのしい|menyenangkan|旅行は楽しかったです。|Perjalanannya menyenangkan.
売|バイ|う(る)|menjual|7|売る|うる|menjual|古い車を売ります。|Saya menjual mobil lama.
運|ウン|はこ(ぶ)|mengangkut; nasib|12|運動|うんどう|olahraga|毎日、運動します。|Saya berolahraga setiap hari.
転|テン|ころ(ぶ)|berputar; jatuh|11|自転車|じてんしゃ|sepeda|自転車で学校へ行きます。|Saya ke sekolah naik sepeda.
動|ドウ|うご(く)|bergerak|11|動物|どうぶつ|hewan|動物が好きです。|Saya suka hewan.
持|ジ|も(つ)|membawa; memiliki|9|気持ち|きもち|perasaan|いい気持ちです。|Rasanya menyenangkan.
待|タイ|ま(つ)|menunggu|9|招待|しょうたい|undangan|パーティーに招待されました。|Saya diundang ke pesta.
使|シ|つか(う)|menggunakan|8|大使館|たいしかん|kedutaan besar|大使館でビザをもらいます。|Saya mengambil visa di kedutaan besar.
作|サク・サ|つく(る)|membuat|7|作文|さくぶん|karangan|作文を書きました。|Saya menulis karangan.
取|シュ|と(る)|mengambil|8|取る|とる|mengambil|塩を取ってください。|Tolong ambilkan garamnya.
乗|ジョウ|の(る)|naik|9|乗り物|のりもの|kendaraan|乗り物に乗るのが好きです。|Saya suka naik kendaraan.
降|コウ|お(りる)・ふ(る)|turun; jatuh (hujan)|10|降る|ふる|turun (hujan)|雨が降っています。|Hujan sedang turun.
歌|カ|うた|lagu; menyanyi|14|歌手|かしゅ|penyanyi|好きな歌手がいます。|Saya punya penyanyi favorit.
音|オン|おと|bunyi|9|音楽|おんがく|musik|音楽を聞きます。|Saya mendengarkan musik.
洋|ヨウ|—|barat; samudra|9|洋服|ようふく|pakaian gaya barat|洋服を買いました。|Saya membeli pakaian.
服|フク|—|pakaian|8|制服|せいふく|seragam|学校では制服を着ます。|Di sekolah kami memakai seragam.
界|カイ|—|dunia; batas|9|世界|せかい|dunia|世界は広いです。|Dunia itu luas.
文|ブン・モン|ふみ|kalimat; tulisan|4|文化|ぶんか|budaya|日本の文化を勉強します。|Saya belajar budaya Jepang.
字|ジ|あざ|aksara; huruf|6|漢字|かんじ|kanji|漢字を書く練習をします。|Saya berlatih menulis kanji.
`;

export const KANJI_N4: KanjiEntry[] = RAW.split("\n")
  .map((l) => l.trim())
  .filter(Boolean)
  .map((l) => {
    const [character, onyomi, kunyomi, meaning, strokes, word, reading, wmeaning, sentence, sid] = l.split("|");
    if (!character || !sid) throw new Error(`Baris kanji N4 tidak valid: ${l}`);
    return {
      key: `kanji:n4:${character}`,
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
      jlpt_level: "N4" as const,
    };
  });
