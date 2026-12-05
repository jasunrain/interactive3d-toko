/**
 * Teks utama situs. Semua yang dibaca pengunjung di luar panel modul ada di sini,
 * jadi copy bisa diubah tanpa menyentuh komponen atau scene 3D.
 */
export const site = {
  brand: 'The Digital Butchery',
  brandShort: 'DB',
  tagline: 'Aplikasi pengelolaan toko daging',
  lang: 'id',

  /**
   * true  → deskripsi modul, alur kerja dan angka laporan adalah konten contoh,
   *         dan situs menyebutkannya di layar.
   * false → setel setelah copy di src/config diganti dengan dokumentasi produk yang
   *         sebenarnya dan laporan membaca data asli.
   */
  demoContent: true,

  /** Angka demo diformat dengan locale dan mata uang ini. */
  locale: 'id-ID',
  currency: 'IDR',

  /** Teks di atas daftar area, tampil setelah kamera selesai masuk ke toko. */
  intro: {
    title: 'Aplikasi untuk toko daging',
    text: 'Produk, stok, penjualan dan pesanan ulang dalam satu aplikasi. Setiap area toko adalah satu modul: klik untuk melihat fungsinya.',
    short: 'Ketuk sebuah area untuk melihat modulnya.',
    tour: 'Ikuti tur 7 langkah',
  },

  explore: {
    back: 'Kembali ke seluruh toko',
    overview: 'Tampak seluruh toko',
  },

  tour: {
    label: 'Tur',
    title: 'Satu pengiriman, diikuti dari pintu belakang sampai laporan',
    recorded: 'Tercatat',
  },

  contact: {
    button: 'Kontak',
    demo: 'Minta demo',
    question: 'Ajukan pertanyaan',
    /** Alamat placeholder. Ganti sebelum diluncurkan. */
    email: 'hello@example.com',
    /**
     * URL opsional yang menerima POST JSON dari formulir kontak
     * ({ intent, name, email, business, message }). Kosongkan dan formulir
     * menyiapkan draf email tanpa mengirim apa pun.
     */
    endpoint: '',
  },
} as const;
