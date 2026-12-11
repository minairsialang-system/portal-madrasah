/**
 * js/mock-data.js
 * Data contoh realistis sesuai kontrak JSON ?action=get_public_feed dari RUANG.
 * Digunakan saat CONFIG.USE_MOCK_DATA = true untuk pengujian lokal sebelum deploy GAS.
 */

function makeSvgBanner(title, subtitle, bgStart, bgEnd) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgStart}" />
          <stop offset="100%" stop-color="${bgEnd}" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)" />
      <circle cx="710" cy="80" r="120" fill="rgba(255,255,255,0.08)" />
      <circle cx="90" cy="390" r="150" fill="rgba(217,119,6,0.16)" />
      <rect x="48" y="48" width="170" height="32" rx="16" fill="rgba(255,255,255,0.16)" />
      <text x="133" y="69" font-family="sans-serif" font-size="13" font-weight="bold" fill="#fef3c7" text-anchor="middle">MIN 10 ACEH SELATAN</text>
      <text x="48" y="220" font-family="sans-serif" font-size="30" font-weight="bold" fill="#ffffff">${title}</text>
      <text x="48" y="262" font-family="sans-serif" font-size="18" fill="#d1fae5">${subtitle}</text>
    </svg>
  `.trim();
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

export const MOCK_PUBLIC_FEED = {
  status: 'success',
  profil: {
    nama_madrasah: 'MIN 10 Aceh Selatan',
    nsm: '111111010010',
    npsn: '60703010',
    alamat: 'Jl. Perdagangan No.56, Air Sialang Hilir, Aceh Selatan',
    tahun_pelajaran: '2026/2027',
    // Tetap dipisah dari logo resmi Kemenag pada navbar/footer portal
    logo_madrasah_url: ''
  },
  statistik: {
    total_gtk: 24,
    total_rombel: 12,
    total_siswa: 310,
    total_kegiatan: 45
  },
  gtk_publik: [
    { nama: 'Drs. H. Syamsul Bahri, M.Pd', jabatan: 'Kamad', foto_url: '' },
    { nama: 'Cut Nurhayati, S.Pd.I', jabatan: 'Wakamad', foto_url: '' },
    { nama: 'Agus Salim Hasibuan, S.Pd.I', jabatan: 'Kaur Kurikulum', foto_url: '' },
    { nama: 'Zulkifli, S.Ag', jabatan: 'Kaur Kesiswaan', foto_url: '' },
    { nama: 'Maulida Sari, S.Pd', jabatan: 'Guru Kelas I A', foto_url: '' },
    { nama: 'Dewi Sartika, S.Pd', jabatan: 'Guru Kelas II A', foto_url: '' },
    { nama: 'Rina Marlina, S.Pd.I', jabatan: 'Guru Kelas III A', foto_url: '' },
    { nama: 'Nurlaila, S.Pd', jabatan: 'Guru Kelas IV A', foto_url: '' },
    { nama: 'Muhammad Ridwan, S.Pd', jabatan: 'Guru Kelas V A', foto_url: '' },
    { nama: 'Siti Rahmawati, S.Pd.I', jabatan: 'Guru Kelas VI A', foto_url: '' },
    { nama: 'Fajar Siddiq, S.Pd', jabatan: 'Guru Mapel PJOK', foto_url: '' },
    { nama: 'Hendra Gunawan, S.Kom', jabatan: 'Operator', foto_url: '' }
  ],
  berita_humas: [
    {
      id_kegiatan: 'KEG-2026-001',
      judul: 'Pelaksanaan Market Day & Penguatan Karakter Kewirausahaan Siswa',
      tanggal: '2026-12-05',
      tempat: 'Halaman Utama MIN 10 Aceh Selatan',
      kategori: 'Kewirausahaan & Kokurikuler',
      narasi_berita:
        'MIN 10 Aceh Selatan sukses menggelar kegiatan Market Day Semester Ganjil Tahun Pelajaran 2026/2027 pada Sabtu (5/12/2026) di halaman utama madrasah. Kegiatan ini diikuti oleh seluruh siswa kelas IV hingga VI dengan pendampingan wali kelas dan komite madrasah.\n\nMelalui program Proyek Penguatan Profil Pelajar Pancasila dan Rahmatan lil Alamin (P5RA), para siswa dilatih merancang produk jajanan sehat, menghitung modal dan keuntungan secara jujur, serta melayani pembeli dengan adab islami. Kepala Madrasah menyampaikan apresiasi tinggi atas antusiasme wali murid yang turut mendukung kemandirian peserta didik sejak dini.',
      poster_url: makeSvgBanner(
        'Market Day P5RA 2026',
        'Penguatan Karakter Kewirausahaan Siswa MIN 10 Aceh Selatan',
        '#065f46',
        '#047857'
      ),
      galeri_foto: [
        makeSvgBanner('Stand Kelas VI', 'Antusiasme siswa menjajakan produk olahan sehat', '#064e3b', '#059669'),
        makeSvgBanner('Kunjungan Kepala Madrasah', 'Apresiasi langsung di lapak kewirausahaan siswa', '#0f766e', '#047857')
      ]
    },
    {
      id_kegiatan: 'KEG-2026-002',
      judul: 'Sosialisasi Asesmen Sumatif Berbasis Android Melalui Aplikasi Ujian Cuy',
      tanggal: '2026-12-02',
      tempat: 'Aula Terpadu MIN 10 Aceh Selatan',
      kategori: 'Akademik',
      narasi_berita:
        'Menjelang pelaksanaan Asesmen Sumatif Akhir Semester (ASAS) 2026/2027, tim kurikulum dan IT MIN 10 Aceh Selatan melaksanakan simulasi penggunaan aplikasi CBT Ujian Cuy bagi siswa kelas IV, V, dan VI.\n\nSimulasi bertujuan memastikan seluruh peserta didik memahami cara instalasi APK resmi, menonaktifkan jendela mengambang (floating window), serta memindai QR Code token ujian dengan tertib. Sistem pengawasan real-time memastikan asesmen berlangsung jujur, lancar, dan bebas kecurangan.',
      poster_url: makeSvgBanner(
        'Simulasi CBT Ujian Cuy',
        'Persiapan Asesmen Sumatif Akhir Semester 2026/2027',
        '#0f172a',
        '#047857'
      ),
      galeri_foto: [
        makeSvgBanner('Uji Coba Scan QR', 'Siswa mempraktikkan masuk ujian dengan QR Code', '#1e293b', '#065f46')
      ]
    },
    {
      id_kegiatan: 'KEG-2026-003',
      judul: 'Pengumuman Jadwal Pembagian Rapor Semester Ganjil TP 2026/2027',
      tanggal: '2026-11-28',
      tempat: 'MIN 10 Aceh Selatan',
      kategori: 'Pengumuman',
      narasi_berita:
        'Diberitahukan kepada seluruh orang tua/wali murid kelas I sampai dengan kelas VI MIN 10 Aceh Selatan bahwa penyerahan buku rapor hasil belajar Semester Ganjil Tahun Pelajaran 2026/2027 akan dilaksanakan pada hari Sabtu, 20 Desember 2026 pukul 08.30 WIB di ruang kelas masing-masing.\n\nDiharapkan kehadiran orang tua/wali murid tepat waktu guna berkonsultasi langsung dengan wali kelas terkait perkembangan akademik dan akhlak peserta didik.',
      poster_url: makeSvgBanner(
        'Pengumuman Resmi',
        'Jadwal Pembagian Rapor Semester Ganjil TP 2026/2027',
        '#b45309',
        '#d97706'
      ),
      galeri_foto: []
    },
    {
      id_kegiatan: 'KEG-2026-004',
      judul: 'Peringatan Hari Guru Nasional & Upacara Penghormatan GTK Madrasah',
      tanggal: '2026-11-25',
      tempat: 'Lapangan Upacara MIN 10 Aceh Selatan',
      kategori: 'Keagamaan & Hari Besar',
      narasi_berita:
        'Keluarga besar MIN 10 Aceh Selatan memperingati Hari Guru Nasional Tahun 2026 dengan upacara bendera khidmat yang dirangkai dengan doa bersama dan pemberian penghargaan kepada GTK berdedikasi.\n\nMomentum ini menjadi penguat semangat seluruh pendidik untuk terus berinovasi dalam pembelajaran digital sekaligus menanamkan nilai-nilai akhlakul karimah kepada generasi penerus di Aceh Selatan.',
      poster_url: makeSvgBanner(
        'Hari Guru Nasional 2026',
        'Guru Hebat, Madrasah Maju Bermutu Mendunia',
        '#065f46',
        '#0f766e'
      ),
      galeri_foto: [
        makeSvgBanner('Upacara Bendera', 'Seluruh GTK dan siswa mengikuti upacara dengan khidmat', '#064e3b', '#047857')
      ]
    }
  ]
};
