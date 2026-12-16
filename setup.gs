/**
 * ============================================================================
 * SIM-WASDA PRO — DATABASE INITIALIZER & SAFE MIGRATE (setup.gs)
 * ============================================================================
 * Prinsip Safe Migrate (Idempoten & Non-Destruktif):
 * 1. Mengecek keberadaan 11 sheet wajib (penamaan persis sesuai PRD).
 * 2. JIKA sheet sudah ada, DILARANG menggunakan clear() atau menghapus data.
 *    Hanya menambahkan kolom header baru yang belum ada di posisi paling kanan.
 * 3. Data dummy sampel (lintas jenjang SD, SMP, SD dan SMP, SMA + koordinat
 *    + 1 sekolah belum terpetakan) HANYA dibuat apabila sheet masih kosong
 *    (getLastRow() <= 1).
 * 4. Seluruh timestamp menggunakan zona waktu Asia/Jakarta.
 * ============================================================================
 */

var SETUP_TZ = 'Asia/Jakarta';

var SHEET_SCHEMAS = [
  {
    name: 'Users',
    headers: [
      'ID_User', 'Username', 'Password_Hash', 'Role', 'Ref_ID',
      'Nama_Lengkap', 'Jenjang_Akses', 'Status_Aktif', 'Created_At'
    ]
  },
  {
    name: 'Pengaturan_Instansi',
    headers: [
      'ID_Config', 'Kop_Pemda', 'Kop_Dinas', 'Kop_Alamat',
      'Folder_Drive_Nama', 'Gemini_API_Key', 'Updated_At'
    ]
  },
  {
    name: 'Profil_Pengawas',
    headers: [
      'ID_Pengawas', 'Nama_Lengkap', 'NIP', 'Pangkat_Golongan',
      'Jenjang_Jabatan', 'Wilayah_Binaan', 'Jenjang_Binaan',
      'Updated_At', 'Foto_Pengawas'
    ]
  },
  {
    name: 'Sekolah_Binaan',
    headers: [
      'ID_Sekolah', 'NPSN', 'ID_Pengawas', 'Nama_Pengawas',
      'Nama_Sekolah', 'Jenjang', 'Kecamatan_Gugus', 'Nama_Kepsek',
      'Jumlah_Guru', 'Prioritas_PBD', 'Strategi_Pendampingan',
      'Terakhir_Dikunjungi', 'Status_Aktif', 'Created_At',
      'Latitude', 'Longitude'
    ]
  },
  {
    name: 'Jadwal_Pendampingan',
    headers: [
      'ID_Jadwal', 'ID_Pengawas', 'Nama_Pengawas', 'ID_Sekolah',
      'Nama_Sekolah', 'Jenjang', 'Tanggal_Kunjungan', 'Jenis_Pengawasan',
      'Metode_Pendampingan', 'Agenda_Utama', 'Status_Jadwal', 'Created_At',
      'CheckIn_Lat', 'CheckIn_Lng', 'Jarak_Meter', 'Foto_CheckIn', 'Waktu_CheckIn'
    ]
  },
  {
    name: 'Supervisi_Log',
    headers: [
      'ID_Supervisi', 'ID_Pengawas', 'Nama_Pengawas', 'ID_Sekolah',
      'Nama_Sekolah', 'Jenjang', 'Tanggal_Supervisi', 'Jenis_Supervisi',
      'Nama_Sasaran', 'Jabatan_Atau_Mapel', 'Skor_Aspek1', 'Skor_Aspek2',
      'Skor_Aspek3', 'Skor_Aspek4', 'Nilai_Akhir', 'Predikat',
      'Catatan_Temuan', 'Rekomendasi_Utama', 'Link_Foto_Drive',
      'Link_TTD_Pengawas', 'Link_TTD_Sasaran', 'Created_At'
    ]
  },
  {
    name: 'Rapor_PKKS',
    headers: [
      'ID_RaporPKKS', 'ID_Pengawas', 'Tahun_Periode', 'ID_Sekolah',
      'Nama_Sekolah', 'Jenjang', 'Skor_Literasi', 'Skor_Numerasi',
      'Skor_Karakter', 'Skor_Kualitas_Belajar', 'Skor_Iklim_Keamanan',
      'Skor_Iklim_Kebinekaan', 'Skor_PKKS', 'Predikat_PKKS',
      'Catatan_Mutu', 'Updated_At'
    ]
  },
  {
    name: 'Rekomendasi_RKAS',
    headers: [
      'ID_RekRKAS', 'ID_Pengawas', 'Nama_Pengawas', 'Tahun_Anggaran',
      'ID_Sekolah', 'Nama_Sekolah', 'Jenjang', 'Ringkasan_Analisis_Rapor',
      'Indikator_Prioritas', 'Akar_Masalah', 'Program_Benahi_PBD',
      'Rekomendasi_Kegiatan_RKAS', 'Sumber_Dana_Saran', 'Catatan_Pengawas',
      'Status_Adopsi_Sekolah', 'Status_Kirim', 'Tgl_Kirim',
      'Created_At', 'Updated_At'
    ]
  },
  {
    name: 'Tindak_Lanjut',
    headers: [
      'ID_TindakLanjut', 'ID_Pengawas', 'ID_Sekolah', 'Nama_Sekolah',
      'Uraian_Rekomendasi', 'Target_Selesai', 'Status_Progres',
      'Catatan_Sekolah', 'Link_Bukti_Sekolah', 'Catatan_Verifikasi',
      'Updated_At'
    ]
  },
  {
    name: 'Kegiatan_Bimlat',
    headers: [
      'ID_Bimlat', 'ID_Pengawas', 'Nama_Pengawas', 'Tanggal_Kegiatan',
      'Forum_Komunitas', 'Jenjang', 'Topik_Materi', 'Jumlah_Peserta',
      'Ringkasan_Hasil', 'Link_Dokumentasi', 'Created_At'
    ]
  },
  {
    name: 'Rapor_Unggahan',
    headers: [
      'ID_Unggahan', 'ID_Pengawas', 'ID_Sekolah', 'Nama_Sekolah',
      'Jenjang', 'Tahun', 'Link_File_Drive', 'Data_JSON',
      'Status', 'Created_At'
    ]
  },
  {
    name: 'Laporan_Sekolah',
    headers: [
      'ID_Laporan', 'ID_Sekolah', 'Nama_Sekolah', 'Jenjang',
      'ID_Pengawas', 'Nama_Pengawas', 'Kategori_Laporan', 'Sub_Kategori',
      'Tahun_Ajaran', 'Judul_Laporan', 'Deskripsi_Refleksi',
      'Link_Dokumen_Drive', 'Link_Foto_Drive', 'Status_Review',
      'Catatan_Pengawas', 'Created_At', 'Updated_At'
    ]
  }
];

/**
 * Fungsi utama inisialisasi dan migrasi aman database.
 * Jalankan fungsi ini dari Editor Google Apps Script.
 */
function setupDatabase() {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      throw new Error('Spreadsheet aktif tidak ditemukan. Buka script ini dari Google Sheets (Extensions > Apps Script).');
    }

    var report = { created: [], migrated: [], seeded: [] };

    for (var i = 0; i < SHEET_SCHEMAS.length; i++) {
      var schema = SHEET_SCHEMAS[i];
      var sheet = ss.getSheetByName(schema.name);

      if (!sheet) {
        sheet = ss.insertSheet(schema.name);
        sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
        formatHeaderRow_(sheet, schema.headers.length);
        report.created.push(schema.name);
      } else {
        var addedCols = safeMigrateHeaders_(sheet, schema.headers);
        if (addedCols.length > 0) {
          report.migrated.push(schema.name + ' (+' + addedCols.join(', ') + ')');
        }
      }
    }

    SpreadsheetApp.flush();

    // Seed data dummy HANYA jika masing-masing sheet masih kosong (<= 1 baris)
    var seededSheets = seedInitialDummyData_(ss);
    report.seeded = seededSheets;

    SpreadsheetApp.flush();
    Logger.log('SAFE MIGRATE SELESAI: ' + JSON.stringify(report));
    return report;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Alias fungsi untuk kompatibilitas pemanggilan manual.
 */
function initSafeMigrate() {
  return setupDatabase();
}

/**
 * Menambahkan header yang belum ada di posisi paling kanan tanpa menyentuh baris data eksisting.
 */
function safeMigrateHeaders_(sheet, expectedHeaders) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    formatHeaderRow_(sheet, expectedHeaders.length);
    return expectedHeaders.slice();
  }

  var existingRaw = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
  var existingMap = {};
  for (var i = 0; i < existingRaw.length; i++) {
    var key = String(existingRaw[i] || '').trim().toLowerCase();
    if (key) existingMap[key] = true;
  }

  var missing = [];
  for (var j = 0; j < expectedHeaders.length; j++) {
    var targetKey = String(expectedHeaders[j]).trim().toLowerCase();
    if (!existingMap[targetKey]) {
      missing.push(expectedHeaders[j]);
    }
  }

  if (missing.length > 0) {
    sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
    formatHeaderRow_(sheet, lastCol + missing.length);
  }
  return missing;
}

function formatHeaderRow_(sheet, totalCols) {
  var headerRange = sheet.getRange(1, 1, 1, totalCols);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#0f172a');
  headerRange.setFontColor('#00ffaa');
  sheet.setFrozenRows(1);
}

function setupNowStr_() {
  return Utilities.formatDate(new Date(), SETUP_TZ, 'dd/MM/yyyy HH:mm:ss');
}

function setupDayKey_(offsetDays) {
  var d = new Date();
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  return Utilities.formatDate(d, SETUP_TZ, 'yyyyMMdd');
}

function setupDateIso_(offsetDays) {
  var d = new Date();
  if (offsetDays) d.setDate(d.getDate() + offsetDays);
  return Utilities.formatDate(d, SETUP_TZ, 'yyyy-MM-dd');
}

function setupSha256Hex_(text) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text), Utilities.Charset.UTF_8);
  var out = '';
  for (var i = 0; i < digest.length; i++) {
    var b = digest[i];
    if (b < 0) b += 256;
    var hex = b.toString(16);
    if (hex.length === 1) hex = '0' + hex;
    out += hex;
  }
  return out;
}

/**
 * Mengisi data dummy awal hanya jika sheet target benar-benar kosong (lastRow <= 1).
 * Akun demo default:
 * - Admin      : username "admin" | pass "admin123"
 * - Pengawas   : NIP "198001012005011001" (SD dan SMP), "197803122003122002" (SD),
 *                "198205152008011003" (SMP), "197909202004012004" (SMA) | pass "123456"
 * - Sekolah    : NPSN (mis. "10601001") | pass sama dengan NPSN ("10601001")
 */
function seedInitialDummyData_(ss) {
  var now = setupNowStr_();
  var day0 = setupDayKey_(0);
  var seeded = [];

  // 1. Pengaturan_Instansi
  var sCfg = ss.getSheetByName('Pengaturan_Instansi');
  if (sCfg && sCfg.getLastRow() <= 1) {
    var cfgRows = [[
      'CFG-0001',
      'PEMERINTAH KABUPATEN OGAN KOMERING ULU',
      'DINAS PENDIDIKAN',
      'Jl. Jend. A. Yani Km. 7 Kemelak Bindung Langit, Baturaja',
      'SIM-WASDA PRO ARSIP',
      '',
      now
    ]];
    sCfg.getRange(2, 1, cfgRows.length, cfgRows[0].length).setValues(cfgRows);
    seeded.push('Pengaturan_Instansi');
  }

  // 2. Profil_Pengawas
  var sPws = ss.getSheetByName('Profil_Pengawas');
  if (sPws && sPws.getLastRow() <= 1) {
    var pwsRows = [
      ['PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', '198001012005011001', 'Pembina Tk. I / IV.b', 'Pengawas Sekolah Ahli Madya', 'Kec. Baturaja Timur & Lubuk Batang', 'SD dan SMP', now, ''],
      ['PWS-0002', 'Siti Aminah, S.Pd., M.M.', '197803122003122002', 'Pembina / IV.a', 'Pengawas Sekolah Ahli Madya', 'Kec. Baturaja Barat', 'SD', now, ''],
      ['PWS-0003', 'Bambang Sutrisno, M.Pd.', '198205152008011003', 'Pembina / IV.a', 'Pengawas Sekolah Ahli Muda', 'Kec. Pengandonan & Semidang Aji', 'SMP', now, ''],
      ['PWS-0004', 'Dr. Rina Marlina, M.Pd.', '197909202004012004', 'Pembina Utama Muda / IV.c', 'Pengawas Sekolah Ahli Madya', 'Wilayah MKPS SMA Kab. OKU', 'SMA', now, '']
    ];
    sPws.getRange(2, 1, pwsRows.length, pwsRows[0].length).setValues(pwsRows);
    seeded.push('Profil_Pengawas');
  }

  // 3. Sekolah_Binaan (termasuk 1 sekolah belum terpetakan untuk uji Klaim Sekolah)
  var sSkl = ss.getSheetByName('Sekolah_Binaan');
  if (sSkl && sSkl.getLastRow() <= 1) {
    var dRecent = setupDateIso_(-6);
    var dOld = setupDateIso_(-42);
    var sklRows = [
      ['SKL-0001', '10601001', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', 'SDN 01 Baturaja Timur', 'SD', 'Baturaja Timur / Gugus I', 'Ahmad Fauzi, S.Pd.', '18', 'Literasi & Numerasi', 'Pendampingan Komunitas Belajar KKG Gugus I', dRecent, 'Aktif', now, '-4.1289', '104.1912'],
      ['SKL-0002', '10601002', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', 'SMPN 01 Ogan Komering Ulu', 'SMP', 'Baturaja Timur / MKKS 1', 'Dra. Kartini, M.Pd.', '34', 'Kualitas Pembelajaran', 'Supervisi Klinis & Penguatan MGMP Sekolah', dOld, 'Aktif', now, '-4.1335', '104.1874'],
      ['SKL-0003', '10601003', 'PWS-0002', 'Siti Aminah, S.Pd., M.M.', 'SDN 12 Baturaja Barat', 'SD', 'Baturaja Barat / Gugus II', 'Nurlaila, S.Pd.SD', '14', 'Numerasi', 'Workshop Numerasi Kontekstual KKG', dRecent, 'Aktif', now, '-4.1402', '104.1658'],
      ['SKL-0004', '10601004', 'PWS-0003', 'Bambang Sutrisno, M.Pd.', 'SMPN 05 Ogan Komering Ulu', 'SMP', 'Semidang Aji / MKKS 2', 'H. Ridwan, S.Pd.', '26', 'Iklim Keamanan', 'Penguatan Program TPPK & PBD RKAS', dOld, 'Aktif', now, '-4.1856', '104.0415'],
      ['SKL-0005', '10601005', 'PWS-0004', 'Dr. Rina Marlina, M.Pd.', 'SMAN 01 Ogan Komering Ulu', 'SMA', 'Baturaja Timur / MKKS SMA', 'Budi Santoso, M.Pd.', '48', 'Karakter & Literasi', 'Asistensi PBD ARKAS & Penguatan Kombel MGMP', dRecent, 'Aktif', now, '-4.1211', '104.1955'],
      ['SKL-0006', '10601006', '', '', 'SDN 18 Lubuk Batang', 'SD', 'Lubuk Batang / Gugus III', 'Suryani, S.Pd.', '12', 'Literasi', 'Menunggu Pemetaan Pengawas', '', 'Aktif', now, '-4.0921', '104.2215']
    ];
    sSkl.getRange(2, 1, sklRows.length, sklRows[0].length).setValues(sklRows);
    seeded.push('Sekolah_Binaan');
  }

  // 4. Users
  var sUsr = ss.getSheetByName('Users');
  if (sUsr && sUsr.getLastRow() <= 1) {
    var passAdmin = setupSha256Hex_('admin123');
    var passPws = setupSha256Hex_('123456');
    var usrRows = [
      ['USR-0001', 'admin', passAdmin, 'Admin', 'ADM-0001', 'Administrator Dinas Pendidikan', 'Semua Jenjang', 'Aktif', now],
      ['USR-0002', '198001012005011001', passPws, 'Pengawas', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', 'SD dan SMP', 'Aktif', now],
      ['USR-0003', '197803122003122002', passPws, 'Pengawas', 'PWS-0002', 'Siti Aminah, S.Pd., M.M.', 'SD', 'Aktif', now],
      ['USR-0004', '198205152008011003', passPws, 'Pengawas', 'PWS-0003', 'Bambang Sutrisno, M.Pd.', 'SMP', 'Aktif', now],
      ['USR-0005', '197909202004012004', passPws, 'Pengawas', 'PWS-0004', 'Dr. Rina Marlina, M.Pd.', 'SMA', 'Aktif', now],
      ['USR-0006', '10601001', setupSha256Hex_('10601001'), 'Sekolah', 'SKL-0001', 'SDN 01 Baturaja Timur', 'SD', 'Aktif', now],
      ['USR-0007', '10601002', setupSha256Hex_('10601002'), 'Sekolah', 'SKL-0002', 'SMPN 01 Ogan Komering Ulu', 'SMP', 'Aktif', now],
      ['USR-0008', '10601005', setupSha256Hex_('10601005'), 'Sekolah', 'SKL-0005', 'SMAN 01 Ogan Komering Ulu', 'SMA', 'Aktif', now]
    ];
    sUsr.getRange(2, 1, usrRows.length, usrRows[0].length).setValues(usrRows);
    seeded.push('Users');
  }

  // 5. Jadwal_Pendampingan
  var sJdw = ss.getSheetByName('Jadwal_Pendampingan');
  if (sJdw && sJdw.getLastRow() <= 1) {
    var jdwRows = [
      ['JDW-' + day0 + '-0001', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', 'SKL-0001', 'SDN 01 Baturaja Timur', 'SD', setupDateIso_(-6), 'Akademik', 'Luring', 'Pendampingan KOSP & Literasi Kelas Awal', 'Selesai', now, '-4.1290', '104.1913', '15', '', setupDateIso_(-6) + ' 08:30:00'],
      ['JDW-' + day0 + '-0002', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', 'SKL-0002', 'SMPN 01 Ogan Komering Ulu', 'SMP', setupDateIso_(2), 'Manajerial', 'Luring', 'Supervisi Manajerial & Verifikasi RKAS PBD', 'Terjadwal', now, '', '', '', '', ''],
      ['JDW-' + day0 + '-0003', 'PWS-0004', 'Dr. Rina Marlina, M.Pd.', 'SKL-0005', 'SMAN 01 Ogan Komering Ulu', 'SMA', setupDateIso_(1), 'Akademik', 'Luring', 'Observasi Pembelajaran Berdiferensiasi Fase E/F', 'Terjadwal', now, '', '', '', '', '']
    ];
    sJdw.getRange(2, 1, jdwRows.length, jdwRows[0].length).setValues(jdwRows);
    seeded.push('Jadwal_Pendampingan');
  }

  // 6. Supervisi_Log
  var sSup = ss.getSheetByName('Supervisi_Log');
  if (sSup && sSup.getLastRow() <= 1) {
    var supRows = [
      ['SUP-' + day0 + '-0001', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', 'SKL-0001', 'SDN 01 Baturaja Timur', 'SD', setupDateIso_(-6), 'Akademik', 'Rina Susanti, S.Pd.', 'Guru Kelas', '4', '3', '4', '3', '87.5', 'Baik', 'Perangkat ajar lengkap, perlu variasi asesmen diagnostik numerasi.', 'Integrasikan asesmen diagnostik awal di modul ajar Fase B.', '', '', '', now],
      ['SUP-' + day0 + '-0002', 'PWS-0004', 'Dr. Rina Marlina, M.Pd.', 'SKL-0005', 'SMAN 01 Ogan Komering Ulu', 'SMA', setupDateIso_(-5), 'Manajerial', 'Budi Santoso, M.Pd.', 'Kepala Sekolah', '4', '4', '4', '3', '93.8', 'Amat Baik', 'Perencanaan berbasis data berjalan tertib, dokumentasi kombel sangat baik.', 'Pertahankan refleksi bulanan MGMP internal sekolah.', '', '', '', now]
    ];
    sSup.getRange(2, 1, supRows.length, supRows[0].length).setValues(supRows);
    seeded.push('Supervisi_Log');
  }

  // 7. Rapor_PKKS
  var sRpk = ss.getSheetByName('Rapor_PKKS');
  if (sRpk && sRpk.getLastRow() <= 1) {
    var rpkRows = [
      ['RPK-0001', 'PWS-0001', '2026', 'SKL-0001', 'SDN 01 Baturaja Timur', 'SD', '74.5', '61.2', '76.0', '71.8', '82.4', '78.9', '74.1', 'Baik', 'Numerasi perlu penguatan di fase B dan C.', now],
      ['RPK-0002', 'PWS-0001', '2026', 'SKL-0002', 'SMPN 01 Ogan Komering Ulu', 'SMP', '68.4', '48.6', '72.1', '64.5', '79.0', '75.2', '68.0', 'Cukup', 'Indikator Numerasi merah (<50), perlu prioritas PBD RKAS.', now],
      ['RPK-0003', 'PWS-0002', '2026', 'SKL-0003', 'SDN 12 Baturaja Barat', 'SD', '58.0', '46.5', '65.2', '60.4', '73.1', '69.8', '62.2', 'Cukup', 'Literasi kuning dan Numerasi merah, jadwalkan pendampingan intensif.', now],
      ['RPK-0004', 'PWS-0003', '2026', 'SKL-0004', 'SMPN 05 Ogan Komering Ulu', 'SMP', '63.5', '54.8', '66.0', '61.2', '49.5', '68.4', '60.6', 'Cukup', 'Iklim Keamanan di bawah 50, perlu penguatan TPPK.', now],
      ['RPK-0005', 'PWS-0004', '2026', 'SKL-0005', 'SMAN 01 Ogan Komering Ulu', 'SMA', '84.2', '78.6', '85.1', '81.4', '88.0', '86.3', '83.9', 'Baik', 'Seluruh 6 indikator berada di zona hijau (>70).', now]
    ];
    sRpk.getRange(2, 1, rpkRows.length, rpkRows[0].length).setValues(rpkRows);
    seeded.push('Rapor_PKKS');
  }

  // 8. Rekomendasi_RKAS
  var sRks = ss.getSheetByName('Rekomendasi_RKAS');
  if (sRks && sRks.getLastRow() <= 1) {
    var rksRows = [
      ['RKS-' + day0 + '-0001', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', '2026', 'SKL-0002', 'SMPN 01 Ogan Komering Ulu', 'SMP', 'Skor Numerasi (48.6) berada pada kategori Kurang dan Kualitas Pembelajaran (64.5) kategori Sedang.', 'Kemampuan Numerasi & Kualitas Pembelajaran', 'Kurangnya variasi latihan soal penalaran kontekstual dan asesmen formatif.', 'Penguatan kompetensi guru MGMP Matematika dan refleksi pembelajaran.', 'Workshop Pembelajaran Numerasi Lintas Mapel & Pengadaan Alat Peraga Kontekstual', 'BOSP Reguler', 'Prioritaskan pada triwulan berjalan dalam perubahan ARKAS.', 'Proses RKAS', 'Terkirim', now, now, now]
    ];
    sRks.getRange(2, 1, rksRows.length, rksRows[0].length).setValues(rksRows);
    seeded.push('Rekomendasi_RKAS');
  }

  // 9. Tindak_Lanjut
  var sTlj = ss.getSheetByName('Tindak_Lanjut');
  if (sTlj && sTlj.getLastRow() <= 1) {
    var tljRows = [
      ['TLJ-' + day0 + '-0001', 'PWS-0001', 'SKL-0002', 'SMPN 01 Ogan Komering Ulu', 'Susun program remedial numerasi berbasis asesmen awal.', setupDateIso_(-4), 'Proses', 'Sedang menyusun modul ajar bersama MGMP internal.', '', '', now],
      ['TLJ-' + day0 + '-0002', 'PWS-0001', 'SKL-0001', 'SDN 01 Baturaja Timur', 'Lengkapi pojok baca kelas rendah dengan buku berjenjang.', setupDateIso_(10), 'Belum', '', '', '', now]
    ];
    sTlj.getRange(2, 1, tljRows.length, tljRows[0].length).setValues(tljRows);
    seeded.push('Tindak_Lanjut');
  }

  // 10. Kegiatan_Bimlat
  var sBim = ss.getSheetByName('Kegiatan_Bimlat');
  if (sBim && sBim.getLastRow() <= 1) {
    var bimRows = [
      ['BIM-' + day0 + '-0001', 'PWS-0001', 'Drs. Hendra Wijaya, M.Pd.', setupDateIso_(-3), 'KKG Gugus I Baturaja Timur', 'SD', 'Implementasi PBD & Penyusunan Modul Ajar Berdiferensiasi', '28', 'Seluruh guru kelas menyusun 1 rancangan asesmen formatif literasi-numerasi.', '', now]
    ];
    sBim.getRange(2, 1, bimRows.length, bimRows[0].length).setValues(bimRows);
    seeded.push('Kegiatan_Bimlat');
  }

  return seeded;
}
