/**
 * Langkah-langkah tur terpandu. Kamera berpindah ke area `zone` di setiap langkah.
 * KONTEN CONTOH: urutannya dari brief proyek; ganti dengan alur kerja aplikasi yang sebenarnya.
 */
import type { ZoneId } from './zones';

export type WorkflowStep = {
  id: string;
  title: string;
  detail: string;
  /** Tempat langkah ini terjadi di toko. */
  zone: ZoneId;
  /** Apa yang dicatat aplikasi pada langkah ini. */
  record: string;
};

export const workflowSteps: WorkflowStep[] = [
  {
    id: 'received',
    title: 'Barang diterima',
    detail: 'Pengiriman datang lewat pintu belakang dan dicocokkan dengan pesanan.',
    zone: 'storage',
    record: 'Penerimaan barang',
  },
  {
    id: 'inventory',
    title: 'Stok bertambah',
    detail: 'Jumlah yang diterima ditambahkan ke saldo stok setiap produk.',
    zone: 'storage',
    record: 'Saldo stok naik',
  },
  {
    id: 'available',
    title: 'Produk dipajang',
    detail: 'Daging disiapkan, diberi harga dan ditandai tersedia untuk dijual.',
    zone: 'display',
    record: 'Produk tersedia',
  },
  {
    id: 'transaction',
    title: 'Pelanggan membeli',
    detail: 'Kasir memasukkan item yang diminta pelanggan dan menyelesaikan penjualan.',
    zone: 'cashier',
    record: 'Transaksi dibuat',
  },
  {
    id: 'deducted',
    title: 'Stok berkurang',
    detail: 'Jumlah yang terjual otomatis dikurangi dari saldo stok.',
    zone: 'storage',
    record: 'Saldo stok turun',
  },
  {
    id: 'recorded',
    title: 'Penjualan tersimpan',
    detail: 'Penjualan disimpan bersama item, total dan statusnya di riwayat transaksi.',
    zone: 'office',
    record: 'Masuk riwayat penjualan',
  },
  {
    id: 'report',
    title: 'Laporan diperbarui',
    detail: 'Laporan penjualan, stok dan produk sudah memuat penjualan tadi, tanpa diketik ulang.',
    zone: 'analytics',
    record: 'Laporan diperbarui',
  },
];
