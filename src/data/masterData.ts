export interface PrefectureGroup {
  region: string;
  items: { jp: string; id: string }[];
}

export const PREFECTURE_GROUPS: PrefectureGroup[] = [
  {
    region: '北海道・東北 (Hokkaido & Tohoku)',
    items: [
      { jp: '北海道', id: 'Hokkaido' },
      { jp: '青森県', id: 'Aomori' },
      { jp: '岩手県', id: 'Iwate' },
      { jp: '宮城県', id: 'Miyagi' },
      { jp: '秋田県', id: 'Akita' },
      { jp: '山形県', id: 'Yamagata' },
      { jp: '福島県', id: 'Fukushima' },
    ],
  },
  {
    region: '関東 (Kanto)',
    items: [
      { jp: '茨城県', id: 'Ibaraki' },
      { jp: '栃木県', id: 'Tochigi' },
      { jp: '群馬県', id: 'Gunma' },
      { jp: '埼玉県', id: 'Saitama' },
      { jp: '千葉県', id: 'Chiba' },
      { jp: '東京都', id: 'Tokyo' },
      { jp: '神奈川県', id: 'Kanagawa' },
    ],
  },
  {
    region: '中部 (Chubu)',
    items: [
      { jp: '新潟県', id: 'Niigata' },
      { jp: '富山県', id: 'Toyama' },
      { jp: '石川県', id: 'Ishikawa' },
      { jp: '福井県', id: 'Fukui' },
      { jp: '山梨県', id: 'Yamanashi' },
      { jp: '長野県', id: 'Nagano' },
      { jp: '岐阜県', id: 'Gifu' },
      { jp: '静岡県', id: 'Shizuoka' },
      { jp: '愛知県', id: 'Aichi' },
    ],
  },
  {
    region: '近畿 (Kansai / Kinki)',
    items: [
      { jp: '三重県', id: 'Mie' },
      { jp: '滋賀県', id: 'Shiga' },
      { jp: '京都府', id: 'Kyoto' },
      { jp: '大阪府', id: 'Osaka' },
      { jp: '兵庫県', id: 'Hyogo' },
      { jp: '奈良県', id: 'Nara' },
      { jp: '和歌山県', id: 'Wakayama' },
    ],
  },
  {
    region: '中国・四国 (Chugoku & Shikoku)',
    items: [
      { jp: '鳥取県', id: 'Tottori' },
      { jp: '島根県', id: 'Shimane' },
      { jp: '岡山県', id: 'Okayama' },
      { jp: '広島県', id: 'Hiroshima' },
      { jp: '山口県', id: 'Yamaguchi' },
      { jp: '徳島県', id: 'Tokushima' },
      { jp: '香川県', id: 'Kagawa' },
      { jp: '愛媛県', id: 'Ehime' },
      { jp: '高知県', id: 'Kochi' },
    ],
  },
  {
    region: '九州・沖縄 (Kyushu & Okinawa)',
    items: [
      { jp: '福岡県', id: 'Fukuoka' },
      { jp: '佐賀県', id: 'Saga' },
      { jp: '長崎県', id: 'Nagasaki' },
      { jp: '熊本県', id: 'Kumamoto' },
      { jp: '大分県', id: 'Oita' },
      { jp: '宮崎県', id: 'Miyazaki' },
      { jp: '鹿児島県', id: 'Kagoshima' },
      { jp: '沖縄県', id: 'Okinawa' },
    ],
  },
];

export const ALL_PREFECTURES: string[] = PREFECTURE_GROUPS.flatMap((g) =>
  g.items.map((i) => i.jp)
);

export const JP_VISA_OPTIONS = [
  { value: '技能実習1号', label: '技能実習1号 (Magang Tahun ke-1)', labelJa: '技能実習1号（1年目）', isSsw1: false },
  { value: '技能実習2号', label: '技能実習2号 (Magang Tahun ke-2~3)', labelJa: '技能実習2号（2〜3年目）', isSsw1: false },
  { value: '技能実習3号', label: '技能実習3号 (Magang Tahun ke-4~5)', labelJa: '技能実習3号（4〜5年目）', isSsw1: false },
  { value: '技能実習', label: '技能実習 (Magang Umum / 1~3号)', labelJa: '技能実習（1〜3号）', isSsw1: false },
  { value: '特定技能1号', label: '特定技能1号 (Tokutei Ginou 1 / SSW 1)', labelJa: '特定技能1号（通算上限5年）', isSsw1: true },
  { value: '特定技能2号', label: '特定技能2号 (Tokutei Ginou 2 / SSW 2)', labelJa: '特定技能2号', isSsw1: false },
  { value: '留学（アルバイト）', label: '留学（アルバイト）(Pelajar / Part-time)', labelJa: '留学（アルバイト）', isSsw1: false },
  { value: '技術・人文知識・国際業務', label: '技術・人文知識・国際業務 (Visa Engineer / Gijinkoku)', labelJa: '技術・人文知識・国際業務', isSsw1: false },
  { value: '特定活動', label: '特定活動 (Tokutei Katsudou)', labelJa: '特定活動', isSsw1: false },
  { value: '家族滞在（アルバイト）', label: '家族滞在（アルバイト）(Visa Keluarga / Part-time)', labelJa: '家族滞在（アルバイト）', isSsw1: false },
  { value: '永住者・定住者', label: '永住者・定住者 (Permanent / Long-term Resident)', labelJa: '永住者・定住者', isSsw1: false },
];

export const ID_STATUS_OPTIONS = [
  { value: '正社員', label: '正社員 (Karyawan Tetap)', labelJa: '正社員' },
  { value: '契約社員', label: '契約社員 (Karyawan Kontrak)', labelJa: '契約社員' },
  { value: 'アルバイト', label: 'アルバイト (Part-time / Paruh Waktu)', labelJa: 'アルバイト' },
  { value: '家業', label: '家業 (Usaha Keluarga)', labelJa: '家業' },
  { value: '自営業', label: '自営業 (Wiraswasta)', labelJa: '自営業' },
  { value: '実習（PKL）', label: '実習（PKL）(Praktik Kerja Lapangan)', labelJa: '実習（PKL）' },
  { value: 'インターンシップ', label: 'インターンシップ (Magang / Internship)', labelJa: 'インターンシップ' },
];

export const OTHER_COUNTRY_OPTIONS = [
  { jp: '台湾', id: 'Taiwan' },
  { jp: '韓国', id: 'Korea Selatan' },
  { jp: 'マレーシア', id: 'Malaysia' },
  { jp: 'シンガポール', id: 'Singapura' },
  { jp: '香港', id: 'Hong Kong' },
  { jp: 'サウジアラビア', id: 'Arab Saudi' },
  { jp: 'ブルネイ', id: 'Brunei' },
];

export const OTHER_COUNTRY_STATUS_OPTIONS = [
  { value: '海外就労（正社員）', label: '海外就労（正社員）(Pekerja Migran / Tetap)', labelJa: '海外就労（正社員）' },
  { value: '海外就労（契約）', label: '海外就労（契約）(Pekerja Kontrak Luar Negeri)', labelJa: '海外就労（契約）' },
  { value: 'アルバイト', label: 'アルバイト (Part-time)', labelJa: 'アルバイト' },
  { value: 'インターンシップ', label: 'インターンシップ (Magang Luar Negeri)', labelJa: 'インターンシップ' },
];

export interface JobPreset {
  titleJp: string;
  titleId: string;
  descJp: string;
  descId: string;
}

export interface IndustryField {
  id: string;
  program: 'ssw' | 'ginou_jisshuu';
  nameJp: string;
  nameId: string;
  certNameJp: string;
  certShortCode: string;
  jobPresets: JobPreset[];
}

export const INDUSTRY_FIELDS: IndustryField[] = [
  // === 16 OFFICIAL TOKUTEI GINOU (SSW) FIELDS ===
  {
    id: 'ssw_food_manufacturing',
    program: 'ssw',
    nameJp: '飲食料品製造業',
    nameId: 'Pengolahan Makanan & Minuman (PM)',
    certNameJp: '飲食料品製造業分野 特定技能1号評価試験',
    certShortCode: 'SSW PENGOLAHAN MAKANAN',
    jobPresets: [
      {
        titleJp: '食品加工',
        titleId: 'Pengolahan Makanan',
        descJp: '食材の仕込み、計量、調理補助、盛付・包装作業、清掃および衛生管理',
        descId: 'Persiapan bahan, penimbangan, bantu masak, plating/packing, kebersihan & sanitasi',
      },
      {
        titleJp: '製造オペレーター',
        titleId: 'Operator Produksi Makanan',
        descJp: '製造ラインの機械操作、検品、箱詰め、出荷準備および品質管理',
        descId: 'Operasi mesin lini produksi, inspeksi produk, pengepakan dus, persiapan kirim & QC',
      },
      {
        titleJp: '惣菜・弁当製造',
        titleId: 'Produksi Bento & Lauk (Souzai)',
        descJp: '弁当の盛り付け、食材カット、加熱調理補助、ラベル貼りおよび検品',
        descId: 'Menata bento, memotong bahan, bantu masak, tempel label & pemeriksaan kualitas',
      },
      {
        titleJp: 'パン・製菓製造',
        titleId: 'Produksi Roti & Kue (Bakery)',
        descJp: 'パン・菓子の生地成形、オーブン焼成補助、包装・梱包作業',
        descId: 'Membentuk adonan roti/kue, bantu pemanggangan oven, pengemasan & packing',
      },
      {
        titleJp: '水産・食肉加工',
        titleId: 'Pengolahan Ikan / Daging',
        descJp: '魚介類・食肉の解体、カット、選別、計量、真空パック包装',
        descId: 'Pemotongan ikan/daging, sortir, timbang, pengemasan vakum',
      },
    ],
  },
  {
    id: 'ssw_kaigo',
    program: 'ssw',
    nameJp: '介護',
    nameId: 'Perawatan Lansia (Kaigo)',
    certNameJp: '介護技能評価試験・介護日本語評価試験',
    certShortCode: 'SSW KAIGO',
    jobPresets: [
      {
        titleJp: '介護職',
        titleId: 'Staf Perawat Lansia (Kaigo)',
        descJp: '食事・入浴・排泄の介助、移動補助、レクリエーション支援、居室清掃',
        descId: 'Bantu makan/mandi/toilet, bantu mobilitas, rekreasi lansia, kebersihan kamar',
      },
      {
        titleJp: '看護助手・ケアスタッフ',
        titleId: 'Asisten Perawat / Care Staff',
        descJp: '利用者の見守り、バイタル測定補助、ベッドメイキング、記録作成補助',
        descId: 'Pendampingan pasien/lansia, bantu cek vital sign, merapikan tempat tidur, pencatatan',
      },
    ],
  },
  {
    id: 'ssw_food_service',
    program: 'ssw',
    nameJp: '外食業',
    nameId: 'Restoran / Layanan Makanan (Gaishoku)',
    certNameJp: '外食業特定技能1号技能測定試験',
    certShortCode: 'SSW RESTORAN',
    jobPresets: [
      {
        titleJp: 'キッチンスタッフ',
        titleId: 'Staf Dapur (Kitchen)',
        descJp: '食材の仕込み、調理補助、盛り付け、食器洗浄、厨房の衛生管理',
        descId: 'Persiapan bahan, bantu masak, plating, cuci piring, sanitasi dapur',
      },
      {
        titleJp: 'ホールスタッフ・接客',
        titleId: 'Pelayan Restoran / Hall Staff',
        descJp: 'お客様のご案内、オーダー対応、料理の配膳・片付け、レジ対応',
        descId: 'Menyambut tamu, catat pesanan, mengantar makanan, bersih meja, kasir',
      },
      {
        titleJp: 'バリスタ・カフェ店員',
        titleId: 'Barista / Staf Kafe',
        descJp: 'ドリンク作成、接客、レジ業務、店内清掃および衛生管理',
        descId: 'Membuat minuman, pelayanan pelanggan, kasir, kebersihan area kerja',
      },
    ],
  },
  {
    id: 'ssw_agriculture',
    program: 'ssw',
    nameJp: '農業',
    nameId: 'Pertanian (Nougyou)',
    certNameJp: '農業技能測定試験（耕種農業・畜産農業）',
    certShortCode: 'SSW PERTANIAN',
    jobPresets: [
      {
        titleJp: '耕種農業（野菜・果樹栽培）',
        titleId: 'Pertanian Tanaman (Sayur/Buah)',
        descJp: '畑の準備、種まき、定植、施肥、除草、収穫、選別および出荷梱包',
        descId: 'Olah lahan, tanam, pemupukan, penyiangan, panen, sortir & packing',
      },
      {
        titleJp: '畜産農業',
        titleId: 'Peternakan (Sapi/Ayam/Babi)',
        descJp: '飼料給与、畜舎の清掃、搾乳・集卵作業、家畜の健康管理補助',
        descId: 'Pemberian pakan, pembersihan kandang, pemerahan/panen telur, cek ternak',
      },
    ],
  },
  {
    id: 'ssw_fishery',
    program: 'ssw',
    nameJp: '漁業',
    nameId: 'Perikanan & Akuakultur (Gyogyou)',
    certNameJp: '漁業技能測定試験（漁業・養殖業）',
    certShortCode: 'SSW PERIKANAN',
    jobPresets: [
      {
        titleJp: '漁業・養殖作業',
        titleId: 'Perikanan / Budidaya Laut',
        descJp: '漁具の製作・補修、魚介類の養殖管理、水揚げ、選別および出荷作業',
        descId: 'Perawatan jaring/alat tangkap, budidaya ikan/kerang, panen, sortir & kirim',
      },
    ],
  },
  {
    id: 'ssw_manufacturing',
    program: 'ssw',
    nameJp: '工業製品製造業',
    nameId: 'Manufaktur Produk Industri (Pabrik)',
    certNameJp: '工業製品製造業分野 特定技能1号評価試験',
    certShortCode: 'SSW MANUFAKTUR',
    jobPresets: [
      {
        titleJp: '機械加工・CNCオペレーター',
        titleId: 'Operator Mesin / CNC',
        descJp: 'CNC旋盤・マシニングセンタの操作、部品加工、ノギス等での寸法検査',
        descId: 'Operasi mesin CNC/bubut, pemesinan komponen, inspeksi ukuran dengan jangka sorong',
      },
      {
        titleJp: '溶接・金属加工',
        titleId: 'Pengelasan / Fabrikasi Logam',
        descJp: '半自動溶接・TIG溶接、金属プレス、バリ取り、仕上げおよび検査',
        descId: 'Las CO2/TIG, press logam, penghalusan (deburring), finishing & QC',
      },
      {
        titleJp: '組立・塗装・検査',
        titleId: 'Perakitan / Pengecatan / QC',
        descJp: '電子・工業部品の組立、塗装作業、外観目視検査および梱包出荷',
        descId: 'Perakitan komponen, pengecatan, inspeksi visual & pengemasan pengiriman',
      },
    ],
  },
  {
    id: 'ssw_construction',
    program: 'ssw',
    nameJp: '建設',
    nameId: 'Konstruksi (Kensetsu)',
    certNameJp: '建設分野 特定技能1号評価試験',
    certShortCode: 'SSW KONSTRUKSI',
    jobPresets: [
      {
        titleJp: 'とび・足場作業',
        titleId: 'Scaffolding / Tobi',
        descJp: '資材運搬、足場の組立・解体、安全設備の確認および現場整理',
        descId: 'Angkut material, pasang/bongkar scaffolding, cek keselamatan & rapikan lokasi',
      },
      {
        titleJp: '型枠施工・鉄筋施工',
        titleId: 'Bekisting (Katawaku) / Pembesian (Tekkin)',
        descJp: '型枠の加工・組立・解体、鉄筋の結束、コンクリート打設補助',
        descId: 'Pasang/bongkar bekisting, ikat besi tulangan, bantu pengecoran beton',
      },
      {
        titleJp: '内装仕上げ・配管・電気工事',
        titleId: 'Interior / Plumbing / Instalasi Listrik',
        descJp: 'ボード張り、クロス施工、配管組立、配線作業および現場清掃',
        descId: 'Pemasangan partisi/wallpaper, instalasi pipa/kabel, kebersihan proyek',
      },
    ],
  },
  {
    id: 'ssw_building_cleaning',
    program: 'ssw',
    nameJp: 'ビルクリーニング',
    nameId: 'Pembersihan Gedung (Building Cleaning)',
    certNameJp: 'ビルクリーニング分野 特定技能1号評価試験',
    certShortCode: 'SSW BUILDING CLEANING',
    jobPresets: [
      {
        titleJp: 'ビル清掃スタッフ',
        titleId: 'Staf Kebersihan Gedung',
        descJp: '床面の掃き・拭き清掃、ポリッシャー操作、ガラス清掃、トイレ・共用部の衛生管理',
        descId: 'Menyapu/mengepel lantai, mesin polisher, bersihkan kaca, sanitasi area umum',
      },
    ],
  },
  {
    id: 'ssw_accommodation',
    program: 'ssw',
    nameJp: '宿泊',
    nameId: 'Perhotelan / Akomodasi (Shukuhaku)',
    certNameJp: '宿泊業技能測定試験',
    certShortCode: 'SSW PERHOTELAN',
    jobPresets: [
      {
        titleJp: 'ホテルスタッフ（客室・フロント）',
        titleId: 'Staf Hotel (Housekeeping / Front)',
        descJp: '客室清掃・ベッドメイキング、フロント接客補助、レストラン配膳業務',
        descId: 'Pembersihan kamar & bed making, bantu resepsionis, layanan restoran hotel',
      },
    ],
  },
  {
    id: 'ssw_automobile_repair',
    program: 'ssw',
    nameJp: '自動車整備',
    nameId: 'Perawatan & Bengkel Otomotif (Jidousha Seibi)',
    certNameJp: '自動車整備分野 特定技能評価試験',
    certShortCode: 'SSW OTOMOTIF',
    jobPresets: [
      {
        titleJp: '自動車整備士補助',
        titleId: 'Mekanik Otomotif',
        descJp: '車両の日常点検、オイル・タイヤ交換、分解整備補助、洗車および工場清掃',
        descId: 'Cek rutin kendaraan, ganti oli/ban, bantu servis mesin, cuci mobil & jaga bengkel',
      },
    ],
  },
  {
    id: 'ssw_shipbuilding',
    program: 'ssw',
    nameJp: '造船・舶用工業',
    nameId: 'Galangan Kapal (Zousen)',
    certNameJp: '造船・舶用工業分野 特定技能1号試験',
    certShortCode: 'SSW GALANGAN KAPAL',
    jobPresets: [
      {
        titleJp: '造船溶接・塗装・鉄工',
        titleId: 'Las / Cat / Fabrikasi Kapal',
        descJp: '船体ブロックの溶接、鋼材切断・組立、船体塗装および安全確認',
        descId: 'Pengelasan blok kapal, potong/rakit baja, pengecatan lambung kapal',
      },
    ],
  },
  {
    id: 'ssw_aviation',
    program: 'ssw',
    nameJp: '航空',
    nameId: 'Penerbangan / Bandara (Koukuu)',
    certNameJp: '航空分野 特定技能評価試験（グランドハンドリング・航空機整備）',
    certShortCode: 'SSW PENERBANGAN',
    jobPresets: [
      {
        titleJp: 'グランドハンドリング',
        titleId: 'Ground Handling Bandara',
        descJp: '手荷物・貨物の搭載・取卸し、航空機の誘導補助、機内清掃作業',
        descId: 'Bongkar muat bagasi/kargo, bantu marshalling pesawat, pembersihan kabin',
      },
    ],
  },
  {
    id: 'ssw_automobile_transport',
    program: 'ssw',
    nameJp: '自動車運送業',
    nameId: 'Transportasi Darat / Pengemudi (Baru 2024)',
    certNameJp: '自動車運送業分野 特定技能1号評価試験',
    certShortCode: 'SSW TRANSPORTASI DARAT',
    jobPresets: [
      {
        titleJp: 'トラック・配送ドライバー',
        titleId: 'Sopir Truk / Pengiriman Logistik',
        descJp: '貨物の積込み・荷下ろし、安全運転によるルート配送、車両日常点検',
        descId: 'Muat/bongkar barang, pengiriman rute dengan aman, cek kendaraan harian',
      },
      {
        titleJp: 'バス・タクシー運転手',
        titleId: 'Sopir Bus / Taksi',
        descJp: '旅客の安全輸送、丁寧な接客対応、車内清掃および運行前点検',
        descId: 'Mengantar penumpang dengan aman, pelayanan ramah, cek kendaraan sebelum jalan',
      },
    ],
  },
  {
    id: 'ssw_railway',
    program: 'ssw',
    nameJp: '鉄道',
    nameId: 'Perkeretaapian (Baru 2024)',
    certNameJp: '鉄道分野 特定技能1号評価試験',
    certShortCode: 'SSW KERETA API',
    jobPresets: [
      {
        titleJp: '鉄道車両整備・軌道整備',
        titleId: 'Perawatan Kereta / Rel',
        descJp: '鉄道車両の点検・整備補助、軌道・電気設備の保守作業、安全確認',
        descId: 'Inspeksi & servis kereta, pemeliharaan rel/kelistrikan, pengecekan keselamatan',
      },
    ],
  },
  {
    id: 'ssw_forestry',
    program: 'ssw',
    nameJp: '林業',
    nameId: 'Kehutanan (Baru 2024)',
    certNameJp: '林業技能測定試験',
    certShortCode: 'SSW KEHUTANAN',
    jobPresets: [
      {
        titleJp: '林業作業（育林・素材生産）',
        titleId: 'Pekerja Kehutanan',
        descJp: '植林、下刈り、間伐・伐木補助、木材の集材および林業機械の点検',
        descId: 'Penanaman pohon, pembersihan semak, penjarangan/tebang kayu, perawatan alat',
      },
    ],
  },
  {
    id: 'ssw_wood_industry',
    program: 'ssw',
    nameJp: '木材産業',
    nameId: 'Industri Pengolahan Kayu (Baru 2024)',
    certNameJp: '木材産業特定技能1号評価試験',
    certShortCode: 'SSW INDUSTRI KAYU',
    jobPresets: [
      {
        titleJp: '製材・木工加工オペレーター',
        titleId: 'Operator Pengolahan Kayu / Furnitur',
        descJp: '木材の切断・乾燥・プレカット加工、合板製造、検品および梱包出荷',
        descId: 'Pemotongan & pengeringan kayu, produksi kayu lapis/pre-cut, inspeksi & packing',
      },
    ],
  },

  // === 技能実習 (GINOU JISSHUU) GENERAL & EXTRA TRADES ===
  {
    id: 'gj_packaging_logistics',
    program: 'ginou_jisshuu',
    nameJp: '技能実習（工業包装・倉庫・物流）',
    nameId: 'Ginou Jisshuu — Pengemasan Industri & Gudang',
    certNameJp: '工業包装 技能検定（基礎級 / 随時3級）',
    certShortCode: '技能実習（工業包装）',
    jobPresets: [
      {
        titleJp: '梱包作業員・倉庫管理',
        titleId: 'Packing Industri / Staff Gudang',
        descJp: '製品の選別、木箱・段ボール梱包、ピッキング、在庫確認および出荷準備',
        descId: 'Sortir produk, packing kayu/kardus, picking, cek stok & persiapan pengiriman',
      },
    ],
  },
  {
    id: 'gj_textile_garment',
    program: 'ginou_jisshuu',
    nameJp: '技能実習（繊維・衣服・縫製）',
    nameId: 'Ginou Jisshuu — Tekstil & Garmen / Jahit',
    certNameJp: '婦人子供服製造 技能検定（基礎級 / 随時3級）',
    certShortCode: '技能実習（縫製）',
    jobPresets: [
      {
        titleJp: '縫製オペレーター',
        titleId: 'Operator Jahit / Garmen',
        descJp: '工業用ミシンでの縫製作業、裁断補助、糸切り、検品およびアイロン仕上げ',
        descId: 'Menjahit dengan mesin industri, bantu potong kain, buang benang, QC & setrika',
      },
    ],
  },
  {
    id: 'gj_plastic_rubber',
    program: 'ginou_jisshuu',
    nameJp: '技能実習（プラスチック成形・ゴム製品）',
    nameId: 'Ginou Jisshuu — Molding Plastik & Karet',
    certNameJp: 'プラスチック成形 技能検定（基礎級 / 随時3級）',
    certShortCode: '技能実習（プラスチック成形）',
    jobPresets: [
      {
        titleJp: 'プラスチック・ゴム製造オペレーター',
        titleId: 'Operator Mesin Plastik / Karet',
        descJp: '射出成形機の操作、ゴムシール・樹脂製品の取り出し、バリ取り、外観検査',
        descId: 'Operasi mesin injeksi plastik/karet, ambil produk, rapikan pinggiran, inspeksi',
      },
    ],
  },
  {
    id: 'gj_furniture_painting',
    program: 'ginou_jisshuu',
    nameJp: '技能実習（家具製作・塗装）',
    nameId: 'Ginou Jisshuu — Furnitur & Pengecatan',
    certNameJp: '家具製作（家具手加工作業）技能検定 専門級',
    certShortCode: '技能実習（家具・塗装）',
    jobPresets: [
      {
        titleJp: '家具製作・塗装作業',
        titleId: 'Produksi Furnitur / Pengecatan',
        descJp: '木製家具・キッチン部材の組立、研磨、吹き付け塗装、検品および梱包',
        descId: 'Perakitan furnitur/kabinet, pengamplasan, pengecatan semprot, QC & packing',
      },
    ],
  },
  {
    id: 'gj_general_indonesia',
    program: 'ginou_jisshuu',
    nameJp: '一般職歴（インドネシア国内向け汎用）',
    nameId: 'Pekerjaan Umum (Toko / Admin / LPK / Kurir / dll.)',
    certNameJp: '',
    certShortCode: '',
    jobPresets: [
      {
        titleJp: '店員・販売スタッフ',
        titleId: 'Karyawan Toko / Kasir / Penjualan',
        descJp: '接客対応、レジ業務、商品陳列、在庫管理および店内清掃',
        descId: 'Melayani pelanggan, kasir, menata barang, cek stok & kebersihan toko',
      },
      {
        titleJp: '事務・書類担当',
        titleId: 'Staff Administrasi / Dokumen',
        descJp: '書類作成、データ入力（Word・Excel）、電話・来客対応',
        descId: 'Pembuatan dokumen, input data (Word/Excel), layanan tamu/telepon',
      },
      {
        titleJp: '配達員・ドライバー',
        titleId: 'Kurir / Driver Pengiriman',
        descJp: '荷物の仕分け、ルート配送、受取確認および安全運転管理',
        descId: 'Sortir paket, antar barang sesuai rute, konfirmasi penerima',
      },
      {
        titleJp: '教育・講師',
        titleId: 'Guru / Instruktur',
        descJp: '授業の指導、教材準備、生徒の学習サポート',
        descId: 'Mengajar kelas, menyiapkan materi, membimbing siswa',
      },
    ],
  },
];

export interface CertificatePreset {
  category: 'Bahasa Jepang' | 'SSW (16 Bidang 特定技能)' | '技能実習 (Evaluasi / Sertifikat Magang)' | 'Lisensi & Lainnya';
  certNameJp: string;
  shortCode: string;
  labelId: string;
}

export const CERTIFICATE_PRESETS: CertificatePreset[] = [
  // Bahasa Jepang
  {
    category: 'Bahasa Jepang',
    certNameJp: 'JFT-Basic 国際交流基金日本語基礎テスト',
    shortCode: 'JFT Basic A2',
    labelId: 'JFT-Basic A2 (Japan Foundation)',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語能力試験 N5',
    shortCode: 'JLPT N5',
    labelId: 'JLPT N5',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語能力試験 N4',
    shortCode: 'JLPT N4',
    labelId: 'JLPT N4',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語能力試験 N3',
    shortCode: 'JLPT N3',
    labelId: 'JLPT N3',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語能力試験 N2',
    shortCode: 'JLPT N2',
    labelId: 'JLPT N2',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語能力試験 N1',
    shortCode: 'JLPT N1',
    labelId: 'JLPT N1',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: 'J.TEST 実用日本語検定 E級',
    shortCode: 'J.TEST E級',
    labelId: 'J.TEST Level E',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: 'J.TEST 実用日本語検定 D級',
    shortCode: 'J.TEST D級',
    labelId: 'J.TEST Level D',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語NAT-TEST 4級',
    shortCode: 'NAT-TEST 4Q',
    labelId: 'NAT-TEST 4Q (Setara N4)',
  },
  {
    category: 'Bahasa Jepang',
    certNameJp: '日本語NAT-TEST 3級',
    shortCode: 'NAT-TEST 3Q',
    labelId: 'NAT-TEST 3Q (Setara N3)',
  },

  // 16 SSW Certificates generated automatically from INDUSTRY_FIELDS
  ...INDUSTRY_FIELDS.filter((f) => f.program === 'ssw').map((f) => ({
    category: 'SSW (16 Bidang 特定技能)' as const,
    certNameJp: f.certNameJp,
    shortCode: f.certShortCode,
    labelId: `SSW — ${f.nameId}`,
  })),

  // Ginou Jisshuu Evaluations
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '技能実習2号良好修了証明書',
    shortCode: '技能実習2号修了',
    labelId: 'Sertifikat Lulus Baik Ginou Jisshuu 2 (3 Tahun)',
  },
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '惣菜製造業技能評価試験 専門級',
    shortCode: '専門級（惣菜製造）',
    labelId: 'Evaluasi Keterampilan Pengolahan Lauk (Senmonkyuu)',
  },
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '農業技能評価試験 専門級',
    shortCode: '専門級（農業）',
    labelId: 'Evaluasi Keterampilan Pertanian (Senmonkyuu)',
  },
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '技能検定 随時3級（機械加工）',
    shortCode: '随時3級（機械加工）',
    labelId: 'Ginou Kentei Zuiji 3-kyuu (Pemesinan)',
  },
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '技能検定 随時3級（溶接）',
    shortCode: '随時3級（溶接）',
    labelId: 'Ginou Kentei Zuiji 3-kyuu (Pengelasan)',
  },
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '技能検定 随時3級（型枠施工・とび）',
    shortCode: '随時3級（建設）',
    labelId: 'Ginou Kentei Zuiji 3-kyuu (Konstruksi)',
  },
  {
    category: '技能実習 (Evaluasi / Sertifikat Magang)',
    certNameJp: '技能検定 随時3級（家具手加工作業）',
    shortCode: '随時3級（家具製作）',
    labelId: 'Ginou Kentei Zuiji 3-kyuu (Furnitur)',
  },

  // Licenses & Others
  {
    category: 'Lisensi & Lainnya',
    certNameJp: '普通自動車運転免許（インドネシア SIM A）',
    shortCode: 'SIM A',
    labelId: 'SIM A (Mobil Indonesia)',
  },
  {
    category: 'Lisensi & Lainnya',
    certNameJp: '二輪自動車運転免許（インドネシア SIM C）',
    shortCode: 'SIM C',
    labelId: 'SIM C (Motor Indonesia)',
  },
  {
    category: 'Lisensi & Lainnya',
    certNameJp: '日本の普通自動車第一種運転免許',
    shortCode: '日本運転免許',
    labelId: 'SIM Mobil Jepang',
  },
  {
    category: 'Lisensi & Lainnya',
    certNameJp: 'フォークリフト運転技能講習修了',
    shortCode: 'フォークリフト',
    labelId: 'Lisensi Forklift',
  },
  {
    category: 'Lisensi & Lainnya',
    certNameJp: '玉掛け技能講習修了',
    shortCode: '玉掛け',
    labelId: 'Lisensi Tamakake (Crane Sling)',
  },
  {
    category: 'Lisensi & Lainnya',
    certNameJp: 'ガス溶接・アーク溶接技能講習修了',
    shortCode: '溶接資格',
    labelId: 'Lisensi Las Gas / Arc Welding',
  },
];

export const SCHOOL_TYPE_OPTIONS = [
  { value: '小学校', label: '小学校 (SD / MI)', labelJa: '小学校', needsMajor: false },
  { value: '中学校', label: '中学校 (SMP / MTs)', labelJa: '中学校', needsMajor: false },
  { value: '高校', label: '高校 (SMA / MA)', labelJa: '高校', needsMajor: false },
  { value: '専門高校', label: '専門高校 (SMK — wajib isi jurusan)', labelJa: '専門高校（専攻必須）', needsMajor: true },
  { value: '短期大学', label: '短期大学 (D3 / Diploma — wajib isi jurusan)', labelJa: '短期大学（専攻必須）', needsMajor: true },
  { value: '大学', label: '大学 (S1 / Universitas — wajib isi jurusan)', labelJa: '大学（専攻必須）', needsMajor: true },
  { value: '大学院', label: '大学院 (S2 / Pascasarjana — wajib isi jurusan)', labelJa: '大学院（専攻必須）', needsMajor: true },
] as const;

export const SCHOOL_MAJOR_PRESETS = [
  { jp: 'オフィス管理', id: 'Manajemen Perkantoran (OTKP)' },
  { jp: 'コンピューター・ネットワーク科', id: 'Teknik Komputer & Jaringan (TKJ)' },
  { jp: 'ソフトウェア工学', id: 'Rekayasa Perangkat Lunak (RPL)' },
  { jp: '自動車整備科', id: 'Teknik Kendaraan Ringan / Otomotif (TKR)' },
  { jp: '二輪車整備科', id: 'Teknik Bisnis Sepeda Motor (TBSM)' },
  { jp: '機械加工科', id: 'Teknik Pemesinan' },
  { jp: '溶接科', id: 'Teknik Pengelasan' },
  { jp: '電気工学科', id: 'Teknik Listrik / Elektro' },
  { jp: '建築・土木科', id: 'Teknik Bangunan / Sipil' },
  { jp: '水産食品加工技術学科', id: 'Agribisnis Pengolahan Hasil Perikanan (APHPi)' },
  { jp: '食品加工科', id: 'Agribisnis Pengolahan Hasil Pertanian (APHP)' },
  { jp: '農業事業科', id: 'Agribisnis Tanaman / Pertanian' },
  { jp: '調理科', id: 'Tata Boga / Kuliner' },
  { jp: 'ホテル・観光科', id: 'Perhotelan & Pariwisata' },
  { jp: '看護・介護科', id: 'Keperawatan / Kesehatan' },
  { jp: '会計科', id: 'Akuntansi' },
  { jp: '経営学科', id: 'Manajemen Bisnis' },
  { jp: '経済学科', id: 'Ekonomi' },
  { jp: '日本語・日本文化学科', id: 'Bahasa & Sastra Jepang' },
  { jp: '英語教育学科', id: 'Pendidikan Bahasa Inggris' },
  { jp: 'グラフィックデザイン', id: 'Desain Grafis / DKV' },
];

export const FAMILY_RELATIONS = [
  { jp: '父', id: 'Ayah' },
  { jp: '母', id: 'Ibu' },
  { jp: '夫', id: 'Suami' },
  { jp: '妻', id: 'Istri' },
  { jp: '兄', id: 'Kakak Laki-laki' },
  { jp: '姉', id: 'Kakak Perempuan' },
  { jp: '弟', id: 'Adik Laki-laki' },
  { jp: '妹', id: 'Adik Perempuan' },
  { jp: '息子', id: 'Anak Laki-laki' },
  { jp: '娘', id: 'Anak Perempuan' },
  { jp: '祖父', id: 'Kakek' },
  { jp: '祖母', id: 'Nenek' },
];

export const FAMILY_OCCUPATION_PRESETS = [
  { jp: '農家', id: 'Petani' },
  { jp: '主婦', id: 'Ibu Rumah Tangga' },
  { jp: '会社員', id: 'Karyawan Swasta' },
  { jp: '公務員', id: 'PNS' },
  { jp: '自営業', id: 'Wiraswasta' },
  { jp: '商人', id: 'Pedagang' },
  { jp: '教師', id: 'Guru' },
  { jp: '運転手', id: 'Sopir' },
  { jp: '建設作業員', id: 'Pekerja Konstruksi' },
  { jp: '工場作業員', id: 'Karyawan Pabrik' },
  { jp: '大学生', id: 'Mahasiswa' },
  { jp: '高校生', id: 'Siswa SMA/SMK' },
  { jp: '中学生', id: 'Siswa SMP' },
  { jp: '小学生', id: 'Siswa SD' },
  { jp: '幼児', id: 'Balita / Belum Sekolah' },
  { jp: '無職', id: 'Tidak Bekerja / Pensiun' },
  { jp: '他界', id: 'Almarhum / Almarhumah' },
];

export const HOBBY_PRESETS = [
  { jp: '料理すること', id: 'Memasak' },
  { jp: 'サッカー', id: 'Sepak bola' },
  { jp: 'フットサル', id: 'Futsal' },
  { jp: 'バドミントン', id: 'Bulu tangkis' },
  { jp: 'ジョギング・運動', id: 'Jogging / Olahraga' },
  { jp: '釣り', id: 'Memancing' },
  { jp: '音楽鑑賞', id: 'Mendengarkan musik' },
  { jp: '歌うこと', id: 'Bernyanyi' },
  { jp: '読書', id: 'Membaca buku' },
  { jp: 'アニメ鑑賞', id: 'Menonton anime' },
  { jp: '山登り・ハイキング', id: 'Mendaki gunung' },
  { jp: 'バスケットボール', id: 'Bola basket' },
];

export const VISION_SCALE_OPTIONS = [
  { value: '2.0', label: '2.0 (Sangat tajam)', labelJa: '2.0（非常に良好）' },
  { value: '1.5', label: '1.5 (Sangat baik)', labelJa: '1.5（良好）' },
  { value: '1.2', label: '1.2 (Baik sekali)', labelJa: '1.2（良好）' },
  { value: '1.0', label: '1.0 (Normal / Standar)', labelJa: '1.0（標準）' },
  { value: '0.9', label: '0.9', labelJa: '0.9' },
  { value: '0.8', label: '0.8 (Minus ringan ~-0.25)', labelJa: '0.8' },
  { value: '0.7', label: '0.7 (~-0.50)', labelJa: '0.7' },
  { value: '0.6', label: '0.6 (~-0.75)', labelJa: '0.6' },
  { value: '0.5', label: '0.5 (~-1.00)', labelJa: '0.5' },
  { value: '0.4', label: '0.4 (~-1.25)', labelJa: '0.4' },
  { value: '0.3', label: '0.3 (~-1.50)', labelJa: '0.3' },
  { value: '0.2', label: '0.2 (~-2.00)', labelJa: '0.2' },
  { value: '0.1', label: '0.1 (~-2.50 s/d -3.00)', labelJa: '0.1' },
  { value: '0.1未満', label: '0.1未満 (Di bawah 0.1 / minus > -3.00)', labelJa: '0.1未満' },
];

export const GOAL_TEMPLATES: { id: string; labelId: string; labelJa: string; jp: string }[] = [
  {
    id: 'food_fresh',
    labelId: 'Pengolahan Makanan — Fokus Keluarga & Kualitas',
    labelJa: '飲食料品製造業（衛生管理・品質重視）',
    jp: '日本へ行く目的は、家族を経済的に支えながら、食品製造の現場で高い衛生管理や品質管理の技術を学ぶことです。これまでの経験を活かし、安全で安心な食品づくりに責任を持って一生懸命取り組み、御社に貢献したいと考えております。将来的には日本で得た知識と経験を活かし、母国でも食品分野で活躍したいです。',
  },
  {
    id: 'ex_japan_returnee',
    labelId: 'Eks-Jepang (技能実習 / 特定技能) — Siap Kerja & Beradaptasi',
    labelJa: '来日経験あり（即戦力・職場適応）',
    jp: '以前、日本で働いた経験があり、日本の職場のルールやチームワーク、時間厳守の大切さを学びました。その経験を活かして、もう一度日本で長く安定して働きたいと考えております。日本の生活環境や文化にも慣れておりますので、新しい職場でも早く順応し、即戦力として会社に貢献できるよう努力いたします。',
  },
  {
    id: 'kaigo_care',
    labelId: 'Kaigo / Perawatan Lansia — Empati & Profesional',
    labelJa: '介護（おもてなし・丁寧なケア）',
    jp: '日本の進んだ介護技術とおもてなしの心を学び、利用者様に寄り添った丁寧なケアを提供したいと考え、応募いたしました。笑顔と優しさを大切にし、職員の皆様と協力しながら信頼される介護スタッフを目指します。また、働きながら日本語能力もさらに向上させ、長く日本で活躍したいです。',
  },
  {
    id: 'manufacturing_tech',
    labelId: 'Manufaktur / Konstruksi / Otomotif — Teknik & Keselamatan',
    labelJa: '製造・建設・整備（技術力・安全管理）',
    jp: '日本の高い技術力と徹底した安全管理・品質管理のもとで働き、自身の専門スキルを磨きたいと考えております。現場でのルールや報告・連絡・相談を徹底し、一つひとつの作業を正確かつ丁寧に行うことで、会社の生産性向上に貢献したいです。',
  },
  {
    id: 'service_hotel_resto',
    labelId: 'Restoran / Perhotelan — Pelayanan & Kebersihan',
    labelJa: '外食・宿泊（接客マナー・衛生管理）',
    jp: '日本の丁寧な接客マナーと徹底した衛生管理を現場で学びたいと思い、日本での就労を志望いたしました。お客様に喜んでいただけるサービスを提供できるよう、明るい笑顔と誠実な姿勢で業務に取り組み、チームの一員として貢献していきたいと考えております。',
  },
  {
    id: 'agri_fishery',
    labelId: 'Pertanian / Perikanan / Kehutanan — Ketahanan Fisik & Tekun',
    labelJa: '農業・漁業・林業（体力・粘り強さ）',
    jp: '体力と粘り強さには自信があり、日本の効率的な生産技術や品質管理の方法を現場で学びたいと考えております。季節や天候の変化にも柔軟に対応しながら、毎日の作業に真面目に取り組み、長く安定して会社のお役に立てるよう頑張ります。',
  },
];
