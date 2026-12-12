export const QUESTIONS = [
  {
    id: 1,
    media: 'WHATSAPP',
    sender: '+62 812-9988-7766',
    message:
      'Halo Kak, paket atas nama Anda tertahan di gudang kurir. Silakan cek resi dengan menginstal file di bawah ini:',
    attachment: 'Lihat_Resi_Paket.apk (4.2 MB)',
    isScam: true,
    hint: 'Perhatikan ekstensi file lampiran (.apk). Kurir resmi tidak pernah mengirim aplikasi lewat chat.',
    explanation:
      'Kurir resmi tidak pernah mengirim file berakhiran .apk lewat WhatsApp. File tersebut adalah malware pencuri data SMS dan m-banking.',
  },
  {
    id: 2,
    media: 'EMAIL',
    sender: 'no-reply@accounts.google.com',
    message:
      'Peringatan Keamanan: Terdeteksi login baru pada perangkat Windows di Jakarta. Jika ini bukan Anda, segera periksa aktivitas akun di Pengaturan Google.',
    attachment: null,
    isScam: false,
    hint: 'Cek alamat domain pengirim. Domain @accounts.google.com adalah domain resmi milik Google.',
    explanation:
      'Alamat pengirim menggunakan domain resmi Google dan pesan hanya mengarahkan untuk mengecek Pengaturan Akun tanpa memaksa klik tautan aneh.',
  },
  {
    id: 3,
    media: 'SMS',
    sender: 'INFO-BANK',
    message:
      'SELAMAT! Anda terpilih mendapatkan undian Rp50 Juta. Segera klaim sebelum hangus dengan memasukkan PIN ATM Anda di tautan berikut:',
    attachment: 'http://hadiah-resmi-bank.my.id',
    isScam: true,
    hint: 'Perhatikan alamat tautan (.my.id) dan permintaan PIN ATM di dalam pesan.',
    explanation:
      'Bank resmi tidak pernah meminta PIN atau OTP melalui formulir web, dan domain .my.id bukan domain resmi perbankan.',
  },
  {
    id: 4,
    media: 'WHATSAPP',
    sender: 'Undangan Digital',
    message:
      'Assalamualaikum, mohon doa restu & kehadirannya di acara pernikahan kami. Silakan buka undangan resmi kami di file berikut:',
    attachment: 'Undangan_Nikah_Resmi.apk (3.8 MB)',
    isScam: true,
    hint: 'Waspadai file instalasi aplikasi (.apk) yang menyamar sebagai undangan pernikahan.',
    explanation:
      'Ini adalah modus klasik penyebaran malware berkedok undangan pernikahan digital dalam format file aplikasi (.apk).',
  },
  {
    id: 5,
    media: 'EMAIL',
    sender: 'support@tokopedia.com',
    message:
      'Pembayaran untuk pesanan #INV/20261212/MPL telah berhasil diverifikasi. Penjual sedang menyiapkan pesanan Anda.',
    attachment: null,
    isScam: false,
    hint: 'Domain @tokopedia.com resmi, ada nomor invoice spesifik, dan tidak meminta data rahasia.',
    explanation:
      'Email ini berasal dari domain resmi marketplace, menyertakan nomor invoice yang jelas, dan hanya bersifat notifikasi transaksi.',
  },
  {
    id: 6,
    media: 'WHATSAPP',
    sender: '+62 857-4433-2211',
    message:
      'Saya petugas bank. Karena ada pembaruan tarif transfer menjadi Rp150.000/bulan, segera isi formulir pembatalan di link berikut agar tidak terpotong otomatis.',
    attachment: 'https://batal-tarif-bank.xyz/form',
    isScam: true,
    hint: 'Nomor pribadi mengaku petugas bank dan menggunakan domain mencurigakan (.xyz) untuk memicu kepanikan.',
    explanation:
      'Ini adalah teknik social engineering yang memanfaatkan rasa panik nasabah atas perubahan tarif untuk mencuri data kartu ATM dan kode OTP.',
  },
  {
    id: 7,
    media: 'POP-UP BROWSER',
    sender: 'system-alert-security.net',
    message:
      'PERINGATAN! HP Android Anda terinfeksi 14 virus berbahaya! Klik BERSIHKAN SEKARANG dalam 10 detik atau seluruh foto Anda akan terhapus!',
    attachment: 'BERSIHKAN_VIRUS_SEKARANG.exe',
    isScam: true,
    hint: 'Website biasa tidak bisa memindai virus di dalam HP kamu. Pesan ini sengaja menakut-nakuti.',
    explanation:
      'Ini adalah iklan palsu (scareware) yang menakut-nakuti pengguna agar mengunduh aplikasi berbahaya atau berlangganan layanan berbayar.',
  },
  {
    id: 8,
    media: 'SMS',
    sender: 'KEMKOMDIGI',
    message:
      'Waspada penipuan online berkedok hadiah dan file APK. Jangan pernah bagikan kode OTP kepada siapa pun termasuk pihak yang mengaku petugas.',
    attachment: null,
    isScam: false,
    hint: 'Pengirim resmi dari instansi pemerintah, tidak ada tautan aneh, dan hanya berisi imbauan edukasi.',
    explanation:
      'Pesan layanan masyarakat resmi dari instansi pemerintah yang murni berisi imbauan keamanan digital tanpa meminta data apa pun.',
  },
  {
    id: 9,
    media: 'EMAIL',
    sender: 'admin@netflx-billing-update.com',
    message:
      'Langganan Netflix Anda ditangguhkan karena gagal bayar. Perbarui nomor kartu kredit Anda dalam 24 jam agar akun tidak dihapus permanen.',
    attachment: 'https://netflx-billing-update.com/pay',
    isScam: true,
    hint: 'Cek ejaan alamat email pengirim dengan teliti: "netflx" kurang huruf "i".',
    explanation:
      'Ini adalah serangan typosquatting (peniruan nama merek dengan ejaan mirip) untuk menipu pengguna agar memasukkan nomor kartu kredit.',
  },
  {
    id: 10,
    media: 'WHATSAPP',
    sender: 'Teman Dekat (Nomor Baru)',
    message:
      'Bro, tolong transfer dulu 500 ribu ke rekening temen gue ini, m-banking gue lagi error, nanti sore langsung gue ganti.',
    attachment: 'BCA 8820192831 a.n. Orang Lain',
    isScam: true,
    hint: 'Meminta uang mendadak lewat nomor baru ke rekening orang lain adalah ciri khas penipuan.',
    explanation:
      'Indikasi akun dibajak atau penyamaran. Selalu verifikasi dengan menelepon langsung nomor asli temanmu sebelum mentransfer uang.',
  },
];