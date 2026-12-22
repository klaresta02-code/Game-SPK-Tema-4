// Data Utama — Database Mission (Kelompok 5 • PTI 2025A • Tema No. 4)
// Satu sumber data untuk index.html (game) dan kartu.html (cetak kartu UAS)

const GAME_META = {
  title: "Database Mission",
  subtitle: "Kelompok 5 • PTI 2025A • Tema No. 4 (Basis Data)",
  course: "Strategi Pembelajaran Kejuruan",
  className: "PTI 2025A",
  lecturer: "Afif Rahman Riyanda, S.Pd., M.Pd.T.",
  targetAudience: "Siswa SMK bidang Teknologi Informasi (kelas X–XI TJKT / RPL / PPLG)",
  // TODO: Ganti placeholder di bawah dengan daftar nama & NPM asli anggota Kelompok 5
  members: [
    { name: "Anggota 1 (Isi Nama)", npm: "NPM..." },
    { name: "Anggota 2 (Isi Nama)", npm: "NPM..." },
    { name: "Anggota 3 (Isi Nama)", npm: "NPM..." },
    { name: "Anggota 4 (Isi Nama)", npm: "NPM..." },
    { name: "Anggota 5 (Isi Nama)", npm: "NPM..." },
    { name: "Anggota 6 (Isi Nama)", npm: "NPM..." }
  ]
};

const COMPONENTS = [
  { id: "tabel", name: "Tabel", short: "Tabel", icon: "📋", desc: "Struktur baris & kolom penyimpan data" },
  { id: "pk", name: "Primary Key", short: "Primary Key", icon: "🔑", desc: "Pengidentifikasi unik tiap baris data" },
  { id: "fk", name: "Foreign Key", short: "Foreign Key", icon: "🔗", desc: "Penghubung relasi antar tabel" },
  { id: "erd", name: "Relasi (ERD)", short: "Relasi ERD", icon: "🗺️", desc: "Pemodelan hubungan entitas basis data" },
  { id: "sql", name: "Query SQL", short: "Query SQL", icon: "💻", desc: "Perintah manipulasi & pencarian data" },
  { id: "norm", name: "Normalisasi", short: "Normalisasi", icon: "🧩", desc: "Merapikan tabel agar bebas redundansi" }
];

const ZONES = [
  { id: 1, name: "Zona 1: Konsep Dasar & Tabel", short: "Konsep & Tabel", color: "#38bdf8", rows: [0] },
  { id: 2, name: "Zona 2: Key & Relasi (ERD)", short: "Key & Relasi", color: "#a855f7", rows: [1] },
  { id: 3, name: "Zona 3: Perintah Query SQL", short: "Query SQL", color: "#f59e0b", rows: [2] },
  { id: 4, name: "Zona 4: Normalisasi & Kasus", short: "Normalisasi & Kasus", color: "#ec4899", rows: [3] }
];

// 24 petak dalam 4 baris × 6 kolom (pola ular / serpentine)
// Baris 0 (L->R): 0..5   | Zona 1
// Baris 1 (R->L): 11..6  | Zona 2
// Baris 2 (L->R): 12..17 | Zona 3
// Baris 3 (R->L): 23..18 | Zona 4
const BOARD_TILES = [
  // Zona 1: Konsep Dasar & Tabel
  { type: "start", label: "START", zone: 1, note: "Titik awal misi" },
  { type: "easy", label: "Mudah", zone: 1, note: "Kartu Mudah (+10)" },
  { type: "easy", label: "Mudah", zone: 1, note: "Kartu Mudah (+10)" },
  { type: "upgrade", label: "Optimasi +2", zone: 1, note: "Maju 2 petak" },
  { type: "medium", label: "Sedang", zone: 1, note: "Kartu Sedang (+15)" },
  { type: "easy", label: "Mudah", zone: 1, note: "Kartu Mudah (+10)" },
  // Zona 2: Key & Relasi (ERD)
  { type: "overheat", label: "Deadlock -2", zone: 2, note: "Mundur 2 petak" },
  { type: "medium", label: "Sedang", zone: 2, note: "Kartu Sedang (+15)" },
  { type: "case", label: "Kasus", zone: 2, note: "Kartu Kasus (+20)" },
  { type: "easy", label: "Mudah", zone: 2, note: "Kartu Mudah (+10)" },
  { type: "medium", label: "Sedang", zone: 2, note: "Kartu Sedang (+15)" },
  { type: "upgrade", label: "Optimasi +2", zone: 2, note: "Maju 2 petak" },
  // Zona 3: Perintah Query SQL
  { type: "case", label: "Kasus", zone: 3, note: "Kartu Kasus (+20)" },
  { type: "easy", label: "Mudah", zone: 3, note: "Kartu Mudah (+10)" },
  { type: "medium", label: "Sedang", zone: 3, note: "Kartu Sedang (+15)" },
  { type: "overheat", label: "Deadlock -2", zone: 3, note: "Mundur 2 petak" },
  { type: "case", label: "Kasus", zone: 3, note: "Kartu Kasus (+20)" },
  { type: "medium", label: "Sedang", zone: 3, note: "Kartu Sedang (+15)" },
  // Zona 4: Normalisasi & Studi Kasus
  { type: "easy", label: "Mudah", zone: 4, note: "Kartu Mudah (+10)" },
  { type: "medium", label: "Sedang", zone: 4, note: "Kartu Sedang (+15)" },
  { type: "case", label: "Kasus", zone: 4, note: "Kartu Kasus (+20)" },
  { type: "upgrade", label: "Optimasi +2", zone: 4, note: "Maju 2 petak" },
  { type: "case", label: "Kasus", zone: 4, note: "Kartu Kasus (+20)" },
  { type: "finish", label: "FINISH", zone: 4, note: "Server produksi siap!" }
];

// 30 Kartu Soal (12 Mudah, 12 Sedang, 6 Kasus) sesuai standar UAS minimal 20–30 kartu
// Dilengkapi kode kartu unik (M-01..M-12, S-01..S-12, K-01..K-06), topik, snippet opsional, & penjelasan
const QUESTIONS = {
  easy: [
    {
      code: "M-01", topic: "Konsep Dasar",
      q: "Kumpulan data yang saling berhubungan, terorganisir, dan disimpan secara elektronik disebut?",
      o: ["Basis Data (Database)", "Sistem Operasi", "Jaringan Komputer", "Compiler"],
      a: 0,
      exp: "Basis data (database) menyimpan data secara terstruktur agar mudah dicari, diperbarui, dan dikelola."
    },
    {
      code: "M-02", topic: "Tabel",
      q: "Struktur utama dalam basis data relasional yang terdiri dari baris dan kolom adalah?",
      o: ["Tabel", "Folder", "Browser", "Slide"],
      a: 0,
      exp: "Tabel (relasi) menyimpan data entitas dalam bentuk baris (record) dan kolom (field)."
    },
    {
      code: "M-03", topic: "Tabel",
      q: "Satu baris data lengkap dalam sebuah tabel disebut juga?",
      o: ["Record / Tuple", "Field / Atribut", "Primary Key", "Index"],
      a: 0,
      exp: "Record (tuple) mewakili satu data utuh, misalnya data satu orang siswa."
    },
    {
      code: "M-04", topic: "Tabel",
      q: "Satu kolom dalam tabel yang menyatakan jenis atau sifat data disebut?",
      o: ["Field / Atribut", "Record", "Schema", "Query"],
      a: 0,
      exp: "Field/atribut seperti 'nama_siswa', 'kelas', atau 'tanggal_lahir' mendefinisikan jenis data pada kolom."
    },
    {
      code: "M-05", topic: "Query SQL",
      q: "Perintah SQL untuk menampilkan atau mengambil data dari tabel adalah?",
      o: ["SELECT", "DELETE", "INSERT", "UPDATE"],
      a: 0,
      exp: "SELECT digunakan untuk membaca/menampilkan data, misalnya: SELECT * FROM siswa;"
    },
    {
      code: "M-06", topic: "Query SQL",
      q: "Perintah SQL untuk menambahkan baris data baru ke dalam tabel adalah?",
      o: ["INSERT", "SELECT", "DROP", "ALTER"],
      a: 0,
      exp: "INSERT INTO digunakan untuk menyisipkan record baru ke sebuah tabel."
    },
    {
      code: "M-07", topic: "DBMS",
      q: "Perangkat lunak pengelola basis data seperti MySQL, PostgreSQL, atau MariaDB disebut?",
      o: ["DBMS", "IDE", "OS", "CMS"],
      a: 0,
      exp: "DBMS (Database Management System) mengelola penyimpanan, keamanan, dan akses basis data."
    },
    {
      code: "M-08", topic: "Tipe Data",
      q: "Tipe data SQL yang paling tepat untuk menyimpan nama lengkap siswa adalah?",
      o: ["VARCHAR", "INT", "BOOLEAN", "DATE"],
      a: 0,
      exp: "VARCHAR cocok untuk teks dengan panjang bervariasi seperti nama, alamat, atau email."
    },
    {
      code: "M-09", topic: "Tipe Data",
      q: "Tipe data SQL yang paling sesuai untuk menyimpan jumlah stok barang (bilangan bulat) adalah?",
      o: ["INT", "VARCHAR", "DATE", "TEXT"],
      a: 0,
      exp: "INT (Integer) menyimpan bilangan bulat sehingga mudah dihitung menggunakan operasi matematika."
    },
    {
      code: "M-10", topic: "Tipe Data",
      q: "Tipe data SQL yang digunakan untuk menyimpan tanggal lahir siswa adalah?",
      o: ["DATE", "INT", "CHAR", "FLOAT"],
      a: 0,
      exp: "Tipe DATE menyimpan format tanggal standar (YYYY-MM-DD) agar bisa diurutkan dan dihitung."
    },
    {
      code: "M-11", topic: "Konsep Dasar",
      q: "Kepanjangan dari SQL adalah?",
      o: ["Structured Query Language", "Simple Queue Logic", "System Quality List", "Standard Quick Link"],
      a: 0,
      exp: "SQL (Structured Query Language) adalah bahasa standar untuk berinteraksi dengan basis data relasional."
    },
    {
      code: "M-12", topic: "Query SQL",
      q: "Perintah SQL untuk membuat tabel baru di dalam basis data adalah?",
      o: ["CREATE TABLE", "MAKE TABLE", "NEW TABLE", "INSERT TABLE"],
      a: 0,
      exp: "CREATE TABLE adalah bagian dari DDL (Data Definition Language) untuk mendefinisikan struktur tabel baru."
    }
  ],
  medium: [
    {
      code: "S-01", topic: "Primary Key",
      q: "Kunci unik yang membedakan setiap baris data dalam satu tabel dan tidak boleh NULL disebut?",
      o: ["Primary Key", "Foreign Key", "Secondary Key", "Index Key"],
      a: 0,
      exp: "Primary Key menjamin setiap record memiliki identitas unik dan tidak kosong (NOT NULL)."
    },
    {
      code: "S-02", topic: "Foreign Key",
      q: "Kunci yang menghubungkan satu tabel dengan Primary Key di tabel lain disebut?",
      o: ["Foreign Key", "Primary Key", "Auto Increment", "Default Value"],
      a: 0,
      exp: "Foreign Key (kunci tamu) menjaga integritas referensi agar relasi antar tabel tetap valid."
    },
    {
      code: "S-03", topic: "Query SQL",
      q: "Perintah SQL untuk mengubah isi data yang sudah ada di dalam tabel adalah?",
      o: ["UPDATE", "INSERT", "CREATE", "SHOW"],
      a: 0,
      exp: "UPDATE ... SET ... WHERE digunakan untuk memperbarui nilai data tertentu di tabel."
    },
    {
      code: "S-04", topic: "DDL vs DML",
      q: "Perintah SQL untuk menghapus seluruh tabel beserta strukturnya secara permanen adalah?",
      o: ["DROP TABLE", "DELETE FROM", "SELECT * FROM", "ALTER TABLE"],
      a: 0,
      exp: "DROP TABLE menghapus struktur dan seluruh isi tabel, sedangkan DELETE hanya menghapus baris data."
    },
    {
      code: "S-05", topic: "Relasi ERD",
      q: "Relasi antara entitas 'Kelas' dan 'Siswa' (1 kelas memiliki banyak siswa) adalah?",
      o: ["One-to-Many (1:N)", "One-to-One (1:1)", "Many-to-Many (M:N)", "Self Join"],
      a: 0,
      exp: "Satu kelas bisa berisi banyak siswa, namun seorang siswa terdaftar di satu kelas pada satu tahun ajaran (1:N)."
    },
    {
      code: "S-06", topic: "Relasi ERD",
      q: "Diagram yang menggambarkan entitas, atribut, dan hubungan antar entitas disebut?",
      o: ["ERD (Entity Relationship Diagram)", "Flowchart", "Topologi Jaringan", "Wireframe"],
      a: 0,
      exp: "ERD dipakai saat tahap perancangan basis data untuk memetakan struktur tabel dan relasinya."
    },
    {
      code: "S-07", topic: "Query SQL",
      q: "Klausa SQL yang digunakan untuk menyaring (filter) baris data berdasarkan kondisi tertentu adalah?",
      o: ["WHERE", "ORDER BY", "GROUP BY", "LIMIT"],
      a: 0,
      exp: "WHERE membatasi data yang ditampilkan, diubah, atau dihapus sesuai syarat logika."
    },
    {
      code: "S-08", topic: "Normalisasi",
      q: "Proses merapikan struktur tabel untuk mengurangi duplikasi data (redundansi) dan anomali disebut?",
      o: ["Normalisasi", "Enkripsi", "Backup", "Hashing"],
      a: 0,
      exp: "Normalisasi (1NF, 2NF, 3NF) memecah tabel agar efisien dan terhindar dari anomali insert/update/delete."
    },
    {
      code: "S-09", topic: "Query SQL",
      q: "Klausa SQL untuk mengurutkan hasil pencarian dari nilai terbesar ke terkecil adalah?",
      o: ["ORDER BY nilai DESC", "ORDER BY nilai ASC", "GROUP BY nilai", "WHERE nilai DESC"],
      a: 0,
      exp: "DESC (Descending) mengurutkan dari besar ke kecil / Z–A, sedangkan ASC dari kecil ke besar."
    },
    {
      code: "S-10", topic: "Query SQL",
      q: "Fungsi agregat SQL yang digunakan untuk menghitung jumlah baris data adalah?",
      o: ["COUNT()", "SUM()", "AVG()", "MAX()"],
      a: 0,
      exp: "COUNT() menghitung banyaknya baris, sedangkan SUM() menjumlahkan nilai angka."
    },
    {
      code: "S-11", topic: "Relasi ERD",
      q: "Relasi 'Siswa' dengan 'Ekstrakurikuler' (siswa boleh ikut banyak ekskul, 1 ekskul punya banyak siswa) adalah?",
      o: ["Many-to-Many (M:N)", "One-to-One (1:1)", "One-to-Many (1:N)", "Unary Key"],
      a: 0,
      exp: "Relasi Many-to-Many (M:N) diimplementasikan dengan membuat tabel perantara (junction/pivot table)."
    },
    {
      code: "S-12", topic: "Query SQL",
      q: "Perintah SQL untuk menggabungkan data dari dua tabel yang saling berelasi adalah?",
      o: ["JOIN", "MERGE", "LINK", "CONNECT"],
      a: 0,
      exp: "JOIN (seperti INNER JOIN / LEFT JOIN) menghubungkan baris dari beberapa tabel lewat Primary/Foreign Key."
    }
  ],
  case: [
    {
      code: "K-01", topic: "Integritas Data",
      q: "Dua siswa tercatat memiliki NIS yang sama sehingga data nilai tertukar. Aturan (constraint) apa yang seharusnya dipasang pada kolom NIS?",
      snippet: "CREATE TABLE siswa (\n  nis VARCHAR(10) ______,\n  nama VARCHAR(50)\n);",
      o: ["PRIMARY KEY", "NULL", "DEFAULT '0'", "TEXT"],
      a: 0,
      exp: "PRIMARY KEY otomatis mencegah duplikasi nilai (UNIQUE) sekaligus melarang nilai kosong (NOT NULL) pada NIS."
    },
    {
      code: "K-02", topic: "Query Filter",
      q: "Guru ingin menampilkan daftar siswa hanya dari kelas 'X TJKT' dan diurutkan berdasarkan nama A–Z. Query mana yang paling tepat?",
      snippet: "Tabel: siswa(nis, nama, kelas)",
      o: [
        "SELECT * FROM siswa WHERE kelas = 'X TJKT' ORDER BY nama ASC;",
        "SELECT * FROM siswa ORDER BY kelas = 'X TJKT';",
        "UPDATE siswa SET kelas = 'X TJKT';",
        "DROP TABLE siswa WHERE kelas = 'X TJKT';"
      ],
      a: 0,
      exp: "WHERE menyaring baris kelas 'X TJKT', lalu ORDER BY nama ASC mengurutkan hasilnya dari A ke Z."
    },
    {
      code: "K-03", topic: "Foreign Key",
      q: "Di tabel 'nilai' muncul baris dengan id_siswa = 999, padahal ID 999 tidak ada di tabel 'siswa'. Solusi desain tabel terbaik adalah?",
      snippet: "tabel siswa(id_siswa PK, nama)\ntabel nilai(id_nilai PK, id_siswa, skor)",
      o: [
        "Tambahkan Foreign Key Constraint pada nilai.id_siswa",
        "Tambahkan Auto Increment pada kolom skor",
        "Ubah tipe data nama menjadi INT",
        "Hapus tabel siswa"
      ],
      a: 0,
      exp: "Foreign Key memastikan setiap id_siswa di tabel nilai harus benar-benar terdaftar di tabel siswa (referential integrity)."
    },
    {
      code: "K-04", topic: "Normalisasi",
      q: "Alamat dan nomor telepon supplier selalu ditulis berulang-ulang di setiap baris tabel transaksi pembelian. Jika telepon berubah, banyak baris harus diedit. Apa solusinya?",
      snippet: "transaksi(id, tgl, produk, nama_supplier, alamat_supplier, telp_supplier)",
      o: [
        "Normalisasi: pisahkan data supplier ke tabel 'supplier' tersendiri",
        "Hapus semua riwayat transaksi lama",
        "Ubah semua kolom teks menjadi tipe DATE",
        "Tambahkan kolom telp_supplier_2"
      ],
      a: 0,
      exp: "Memisahkan entitas supplier (normalisasi) menghilangkan duplikasi dan mencegah update anomaly."
    },
    {
      code: "K-05", topic: "Troubleshooting SQL",
      q: "Seorang teknisi menjalankan query UPDATE tanpa klausa WHERE, akibatnya seluruh harga barang di toko berubah menjadi Rp10.000! Apa kesalahan utamanya?",
      snippet: "UPDATE produk SET harga = 10000;",
      o: [
        "Tidak menambahkan klausa WHERE untuk membatasi baris yang diubah",
        "Kurang tanda kurung di sekitar angka 10000",
        "Seharusnya memakai SELECT bukan UPDATE",
        "Nama kolom harga tidak boleh berupa angka"
      ],
      a: 0,
      exp: "UPDATE tanpa WHERE akan memodifikasi SELURUH baris dalam tabel! Selalu uji filter WHERE dulu dengan SELECT."
    },
    {
      code: "K-06", topic: "Relasi M:N",
      q: "Sekolah membuat aplikasi perpustakaan. Satu siswa boleh meminjam banyak buku, dan satu buku bisa dipinjam oleh banyak siswa di waktu berbeda. Bagaimana rancangan tabel yang benar?",
      snippet: "Entitas: siswa & buku (relasi M:N)",
      o: [
        "Buat tabel perantara 'peminjaman' yang menyimpan FK id_siswa & id_buku",
        "Gabungkan seluruh data siswa dan buku dalam 1 tabel besar",
        "Beri 1 kolom id_buku di tabel siswa saja",
        "Hapus relasi antar kedua tabel"
      ],
      a: 0,
      exp: "Relasi Many-to-Many (M:N) wajib dipecah menggunakan tabel penghubung (peminjaman) yang menyimpan FK dari kedua tabel."
    }
  ]
};
