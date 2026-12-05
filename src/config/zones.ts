/**
 * Area toko 3D yang bisa diklik.
 *
 * File ini hanya menjelaskan *letak* tiap area (jejak lantai, penanda, kamera) dan
 * konten yang dibukanya. Copy modul ada di features.ts, jadi konten produk bisa
 * ditulis ulang tanpa menyentuh scene 3D.
 *
 * Koordinat dalam meter. +X ke kanan saat menghadap toko, +Z mengarah keluar ke
 * jalan, lantai toko y = 0.
 */
export type Vec3 = [number, number, number];

export type ZoneId =
  | 'storefront'
  | 'display'
  | 'cashier'
  | 'customer'
  | 'prep'
  | 'storage'
  | 'office'
  | 'analytics';

export type Zone = {
  id: ZoneId;
  /** Nama area fisik, tampil di penanda dan menu. */
  area: string;
  /** Nama lebih pendek untuk penanda di layar kecil. */
  short?: string;
  /** Jejak lantai: titik tengah dan ukuran. Dipakai untuk area klik, bingkai sorotan dan denah 2D. */
  rect: { x: number; z: number; w: number; d: number };
  /** Tinggi volume klik yang tidak terlihat. */
  height: number;
  /** Posisi penanda tiket harga. */
  marker: Vec3;
  /** Posisi kamera saat area dipilih. Kamera mundur sepanjang garis ini bila area tidak muat di samping panel. */
  camera: { position: Vec3; target: Vec3 };
  /** Area dilihat dari jalan, jadi atap dan bagian depan toko tetap terpasang. */
  exterior?: boolean;
  /** Modul dari features.ts yang dijelaskan area ini (lebih dari satu = tab di panel) ... */
  featureIds?: string[];
  /** ... atau panduan singkat. */
  guide?: {
    title: string;
    text: string;
    points: string[];
    /** Tombol di panel: memulai tur terpandu. */
    action?: 'tour';
  };
};

export const zones: Zone[] = [
  {
    id: 'storefront',
    area: 'Depan toko',
    rect: { x: 0, z: 7.4, w: 15.4, d: 2 },
    height: 4.6,
    marker: [0, 4.9, 6.4],
    camera: { position: [5.2, 2.3, 16.2], target: [0, 2.3, 6] },
    exterior: true,
    guide: {
      title: 'Satu toko, satu aplikasi',
      text: 'Di balik etalase, setiap area toko mewakili satu modul. Semua modul memakai catatan yang sama, jadi tidak ada yang perlu diketik dua kali.',
      points: [
        'Tujuh modul: produk, penjualan, stok, rekomendasi restock, pelanggan, administrasi dan laporan',
        'Stok terlihat tanpa membuka ruang pendingin',
        'Pesanan ulang ditentukan dari angka, bukan perkiraan',
      ],
      action: 'tour',
    },
  },
  {
    id: 'display',
    area: 'Etalase daging',
    short: 'Etalase',
    rect: { x: -2.6, z: 0.75, w: 7.4, d: 1.5 },
    height: 1.7,
    marker: [-2.6, 2.05, 0.75],
    camera: { position: [-1.6, 3.4, 6.4], target: [-2.6, 1.0, 0.5] },
    featureIds: ['products'],
  },
  {
    id: 'cashier',
    area: 'Kasir',
    rect: { x: 3.3, z: 0.75, w: 2.6, d: 1.5 },
    height: 1.8,
    marker: [3.3, 2.15, 0.75],
    camera: { position: [4.4, 2.9, 5.2], target: [3.2, 1.05, 0.5] },
    featureIds: ['transactions'],
  },
  {
    id: 'customer',
    area: 'Area layanan pelanggan',
    short: 'Pelanggan',
    rect: { x: 5.7, z: 3.9, w: 3.6, d: 3.2 },
    height: 1.6,
    marker: [5.7, 2.0, 3.9],
    camera: { position: [1.6, 3.4, 8.2], target: [5.8, 0.8, 3.7] },
    featureIds: ['customers'],
  },
  {
    id: 'prep',
    area: 'Area persiapan',
    short: 'Persiapan',
    rect: { x: -0.9, z: -3.6, w: 4.6, d: 4.2 },
    height: 2,
    marker: [-0.9, 2.6, -3.6],
    camera: { position: [-0.2, 4.6, 2.9], target: [-0.9, 1.0, -3.9] },
    guide: {
      title: 'Jalur kerja di dalam toko',
      text: 'Barang masuk dari belakang, disiapkan di sini, lalu keluar lewat etalase. Aplikasi mengikuti jalur yang sama.',
      points: [
        'Pengiriman yang diterima menjadi stok',
        'Stok menjadi produk di etalase',
        'Penjualan mengurangi stok dan masuk ke laporan',
      ],
      action: 'tour',
    },
  },
  {
    id: 'storage',
    area: 'Ruang pendingin',
    short: 'Pendingin',
    rect: { x: -5.6, z: -3.6, w: 4.2, d: 4.2 },
    height: 2.4,
    marker: [-5.6, 2.9, -3.6],
    camera: { position: [-3.4, 4.3, 2.6], target: [-5.7, 1.1, -3.9] },
    featureIds: ['inventory', 'restock'],
  },
  {
    id: 'office',
    area: 'Kantor manajemen',
    short: 'Kantor',
    rect: { x: 3.2, z: -3.6, w: 3, d: 4.2 },
    height: 2,
    marker: [3.2, 2.6, -3.6],
    camera: { position: [2.3, 4.3, 2.2], target: [3.2, 0.9, -3.9] },
    featureIds: ['administration'],
  },
  {
    id: 'analytics',
    area: 'Ruang analitik',
    short: 'Analitik',
    rect: { x: 6.3, z: -3.6, w: 2.8, d: 4.2 },
    height: 2.4,
    marker: [6.3, 2.9, -3.6],
    camera: { position: [4.3, 3.5, 1.4], target: [6.4, 1.3, -4.4] },
    featureIds: ['reporting'],
  },
];

export const zoneById = Object.fromEntries(zones.map((z) => [z.id, z])) as Record<ZoneId, Zone>;

/** Ukuran bangunan, dipakai scene 3D dan denah 2D. */
export const building = { width: 16, depth: 12, wallHeight: 3.4 } as const;
