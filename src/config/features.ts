/**
 * Modul aplikasi yang dijelaskan di panel tiap area toko 3D.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * SEBAGIAN BESAR KONTEN CONTOH. Satu-satunya dokumentasi produk yang tersedia adalah
 * studi SAW (lihat restock.ts), jadi hanya modul "Rekomendasi Restock" yang mengikuti
 * studi itu dan ditandai dengan `source`. Modul lain ditulis secara umum. Ganti
 * teksnya dengan deskripsi produk yang sebenarnya, lalu setel `demoContent: false`
 * di site.ts. Scene 3D dan panel tidak perlu diubah.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { ZoneId } from './zones';
import { restockSource } from './restock';

export type MockKind = 'products' | 'pos' | 'inventory' | 'restock' | 'customers' | 'admin' | 'reports';

export type Feature = {
  id: string;
  /** Area toko 3D yang mewakili modul ini. */
  zone: ZoneId;
  name: string;
  /** Satu kalimat di bawah judul panel. */
  summary: string;
  /** Masalah yang diselesaikan, ditulis seperti pemilik toko mengatakannya. */
  problem: string;
  howItWorks: string;
  capabilities: string[];
  /** Screenshot asli, jika ada: path di bawah /public, misalnya 'screens/products.png'. */
  screenshots?: { src: string; alt: string }[];
  /** Mockup UI yang digambar selama belum ada screenshot. */
  mock: MockKind;
  /** Diisi bila teks berasal dari dokumentasi asli: label pengganti tanda "Konten contoh". */
  source?: string;
};

export const features: Feature[] = [
  {
    id: 'products',
    zone: 'display',
    name: 'Manajemen Produk',
    summary: 'Satu katalog untuk setiap potongan di etalase, lengkap dengan kategori, satuan dan harga.',
    problem: 'Harga di label etalase, di kasir dan di spreadsheet lama-lama tidak sama.',
    howItWorks:
      'Setiap produk dicatat sekali. Etalase, kasir dan laporan membaca catatan yang sama, jadi perubahan harga langsung berlaku di mana-mana.',
    capabilities: [
      'Katalog produk per kategori',
      'Harga dan satuan jual untuk setiap produk',
      'Status tersedia atau disembunyikan',
      'Pencarian dan filter di seluruh katalog',
    ],
    mock: 'products',
  },
  {
    id: 'transactions',
    zone: 'cashier',
    name: 'Manajemen Transaksi',
    summary: 'Setiap penjualan dicatat di kasir, lengkap dengan item, total dan statusnya.',
    problem: 'Penjualan yang ditulis di kertas atau diketik belakangan mudah hilang dan sulit dicek.',
    howItWorks:
      'Kasir menyusun penjualan dari katalog produk. Setelah selesai, transaksi disimpan bersama item, total dan statusnya, dan stok langsung disesuaikan.',
    capabilities: [
      'Mencatat penjualan dari katalog produk',
      'Status selesai, tertunda dan dibatalkan',
      'Riwayat transaksi yang bisa dicari',
      'Rincian item untuk setiap transaksi',
    ],
    mock: 'pos',
  },
  {
    id: 'inventory',
    zone: 'storage',
    name: 'Manajemen Stok',
    summary: 'Isi ruang pendingin saat ini, apa yang hampir habis dan berapa nilainya.',
    problem: 'Tidak ada yang tahu sisa stok sampai seseorang membuka pintu ruang pendingin.',
    howItWorks:
      'Barang masuk menambah stok dan penjualan menguranginya. Aplikasi menyimpan saldo setiap produk dan menandai yang berada di bawah batas pesan ulang.',
    capabilities: [
      'Stok terkini setiap produk',
      'Tanda stok menipis berdasarkan batas pesan ulang',
      'Riwayat keluar-masuk stok',
      'Nilai persediaan',
    ],
    mock: 'inventory',
  },
  {
    id: 'restock',
    zone: 'storage',
    name: 'Rekomendasi Restock',
    summary: 'Urutan produk yang perlu dipesan ulang lebih dulu, dihitung dengan Simple Additive Weighting.',
    problem: 'Pesanan ulang diputuskan dengan perkiraan, jadi ada produk yang kurang sementara yang lain menumpuk.',
    howItWorks:
      'Setiap produk dinilai dengan lima kriteria dari data penjualan: volume penjualan, pendapatan, margin keuntungan, jumlah transaksi dan penyusutan. Nilai dinormalisasi, dikalikan bobot yang ditentukan pemilik, lalu dijumlahkan menjadi satu skor preferensi. Skor tertinggi dipesan lebih dulu.',
    capabilities: [
      'Lima kriteria dengan bobot 30, 25, 20, 15 dan 10 persen',
      'Skala penilaian yang mengubah angka mentah menjadi skor 1 sampai 5',
      'Matriks keputusan ternormalisasi dengan kriteria benefit dan cost',
      'Skor preferensi dan peringkat untuk setiap produk',
    ],
    mock: 'restock',
    source: restockSource.label,
  },
  {
    id: 'customers',
    zone: 'customer',
    name: 'Manajemen Pelanggan',
    summary: 'Catatan pelanggan toko dan apa yang mereka beli.',
    problem: 'Pelanggan tetap hanya dikenal dari wajah, jadi pengetahuan itu hilang saat karyawan berganti.',
    howItWorks:
      'Data pelanggan disimpan sekali dan dihubungkan ke transaksinya, jadi siapa pun yang melayani bisa melihat siapa pelanggannya dan apa yang pernah dibeli.',
    capabilities: [
      'Data pelanggan dan kontaknya',
      'Riwayat pembelian setiap pelanggan',
      'Catatan preferensi dan pesanan rutin',
      'Pencarian berdasarkan nama atau nomor telepon',
    ],
    mock: 'customers',
  },
  {
    id: 'administration',
    zone: 'office',
    name: 'Administrasi & Pengguna',
    summary: 'Siapa yang boleh memakai aplikasi dan apa yang boleh dilakukan masing-masing.',
    problem: 'Semua orang memakai satu akun, jadi tidak ketahuan siapa yang mengubah harga atau membatalkan penjualan.',
    howItWorks:
      'Setiap karyawan punya akun dengan peran. Peran menentukan modul dan tindakan yang tersedia, dan setiap perubahan dicatat atas nama akun yang melakukannya.',
    capabilities: [
      'Akun terpisah untuk setiap karyawan',
      'Peran dan hak akses per modul',
      'Log aktivitas perubahan',
      'Pengaturan usaha di satu tempat',
    ],
    mock: 'admin',
  },
  {
    id: 'reporting',
    zone: 'analytics',
    name: 'Laporan & Analitik',
    summary: 'Penjualan, stok, produk dan transaksi, diringkas dari catatan yang sama.',
    problem: 'Keputusan diambil dari ingatan karena mengumpulkan angkanya terlalu lama.',
    howItWorks:
      'Karena penjualan, stok dan produk ada di satu aplikasi, laporan disusun dari catatan yang sudah ada. Pilih periode dan kategori, angkanya langsung dihitung ulang.',
    capabilities: [
      'Kinerja penjualan dan tren pendapatan',
      'Pemantauan dan nilai persediaan',
      'Produk terlaris dan yang lambat terjual',
      'Laporan transaksi dan operasional',
    ],
    mock: 'reports',
  },
];

export const featureById = Object.fromEntries(features.map((f) => [f.id, f])) as Record<string, Feature>;
