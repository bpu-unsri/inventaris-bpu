/* Form tambah / ubah barang. Foto dikecilkan di klien (maks 1024px JPEG) sebelum dikirim. */
Router.daftar('barang-form', {
  judul: 'Barang', menu: 'barang', kerangka: 'kartu', staf: true, formulir: true,
  muat(a) { return a.id ? [['barang.detail', { id: a.id }]] : [['barang.list', {}]]; },
  render(ctx) {
    const id = ctx.args.id, ubah = !!id;
    return (ubah ? Q('barang.detail', { id }).then(d => d.item) : Promise.resolve(null)).then(b => {
      if (ctx.basi()) return;
      const m = Sesi.master(); b = b || {}; let foto = null, hapusFoto = false;
      const sel = (n, daftar, v, ph) => '<select class="sel" id="f_' + n + '">' + Ui.opsi(daftar.concat(v && daftar.indexOf(v) < 0 ? [v] : []), v || '', ph) + '</select>';
      ctx.el.innerHTML = '<div class="rem"><a href="#/barang">Data Barang</a>' + I('chev-r', 'sm') + '<span>' + (ubah ? 'Ubah Barang' : 'Tambah Barang Baru') + '</span></div>' +
        '<div class="ph"><h1>' + (ubah ? 'Ubah Barang' : 'Tambah Barang Baru') + '</h1></div>' +
        '<form class="card" id="fb" novalidate><div class="card-b"><div class="fe" hidden></div><div class="fg">' +
        Ui.fld('kode', 'Kode Aset', '<div class="ig"><input class="inp" id="f_kode" readonly value="' + esc(ubah ? b.kode : 'Dibuat otomatis') + '" style="padding-right:38px"><span class="suf">' + I('lock', 'sm') + '</span></div>', { bantu: 'Dibuat otomatis oleh sistem' }) +
        Ui.fld('nama', 'Nama Barang', '<input class="inp" id="f_nama" maxlength="150" placeholder="Contoh: Laptop MacBook Pro 14 M3" value="' + esc(b.nama) + '">', { wajib: 1 }) +
        Ui.fld('kategori', 'Kategori', sel('kategori', m.kategori, b.kategori, 'Pilih kategori barang'), { wajib: 1 }) +
        Ui.fld('merek', 'Merek / Tipe', '<input class="inp" id="f_merek" maxlength="80" placeholder="Contoh: Apple / A2918" value="' + esc(b.merek) + '">') +
        Ui.fld('nomor_seri', 'Nomor Seri', '<input class="inp" id="f_nomor_seri" maxlength="80" placeholder="Contoh: SN-C02XY123JG5H" value="' + esc(b.nomor_seri) + '">') +
        Ui.fld('tahun', 'Tahun Perolehan', '<input class="inp" id="f_tahun" inputmode="numeric" maxlength="4" placeholder="' + new Date().getFullYear() + '" value="' + esc(b.tahun) + '">', { wajib: !ubah }) +
        Ui.fld('nilai', 'Nilai Perolehan per Unit (Rp)', '<div class="ig"><span class="pre">Rp</span><input class="inp dgn" id="f_nilai" inputmode="numeric" placeholder="0" value="' + esc(b.nilai ? Number(b.nilai).toLocaleString('id-ID') : '') + '"></div>', { wajib: !ubah }) +
        Ui.fld('jumlah', 'Jumlah Unit', '<input class="inp" id="f_jumlah" inputmode="numeric" maxlength="6" placeholder="1" value="' + esc(b.jumlah || 1) + '">', { bantu: ubah && b.jumlah > 1 ? 'Hanya boleh bertambah (NUP yang sudah dicetak tidak dipakai ulang).' : 'Isi lebih dari 1 untuk barang massal (mis. 300 kursi): satu catatan, tiap unit punya NUP sendiri.' }) +
        (ubah ? Ui.fld('nup_info', 'Rentang NUP', '<input class="inp" id="f_nup_info" readonly value="' + esc(b.jumlah > 1 ? nupTeks(b) : 'Barang tunggal (tanpa NUP)') + '">') : Ui.fld('nup_awal', 'NUP Mulai dari', '<input class="inp" id="f_nup_awal" inputmode="numeric" maxlength="6" placeholder="1" value="1">', { bantu: 'Ubah bila melanjutkan nomor yang sudah ada.' })) +
        '<div class="fg-sub" id="grpKel" style="display:contents">' +
        Ui.fld('jumlah_rusak', 'Jumlah Unit Rusak', '<input class="inp" id="f_jumlah_rusak" inputmode="numeric" maxlength="6" placeholder="0" value="' + esc(b.jumlah_rusak || 0) + '">') +
        Ui.fld('jumlah_hilang', 'Jumlah Unit Hilang', '<input class="inp" id="f_jumlah_hilang" inputmode="numeric" maxlength="6" placeholder="0" value="' + esc(b.jumlah_hilang || 0) + '">') + '</div>' +
        Ui.fld('kondisi', 'Kondisi', '<select class="sel" id="f_kondisi">' + Ui.opsi(m.kondisi, b.kondisi || 'Baik') + '</select>', { wajib: 1 }) +
        Ui.fld('status', 'Status', '<select class="sel" id="f_status"' + (b.status === 'Dipinjam' ? ' disabled' : '') + '>' + (b.status === 'Dipinjam' ? '<option>Dipinjam</option>' : Ui.opsi(m.statusEdit, b.status || 'Tersedia')) + '</select>', { bantu: b.status === 'Dipinjam' ? 'Status berubah otomatis saat barang dikembalikan.' : '' }) +
        Ui.fld('lokasi', 'Lokasi', sel('lokasi', m.lokasi, b.lokasi, 'Pilih lokasi penyimpanan'), { wajib: 1 }) +
        Ui.fld('unit', 'Unit Kerja', sel('unit', m.unit, b.unit, 'Pilih unit kerja'), { wajib: !ubah }) +
        Ui.fld('penanggung_jawab', 'Penanggung Jawab', '<input class="inp" id="f_penanggung_jawab" maxlength="100" placeholder="Nama lengkap pegawai penanggung jawab" value="' + esc(b.penanggung_jawab) + '">', { wajib: !ubah, l: 1 }) +
        Ui.fld('keterangan', 'Keterangan', '<textarea class="tx" id="f_keterangan" maxlength="500" placeholder="Catatan tambahan (opsional)">' + esc(b.keterangan) + '</textarea>', { l: 1 }) +
        '<div class="fld l" data-f="foto"><label class="lb">Foto Barang</label><div class="dz" id="dz" tabindex="0" role="button" aria-label="Unggah foto"></div><input type="file" id="f_foto" accept="image/png,image/jpeg,image/webp" hidden><div class="er"></div></div>' +
        '</div></div><div class="fa"><a class="btn btn-g" href="' + (ubah ? '#/barang/' + id : '#/barang') + '">Batal</a><button type="submit" class="btn btn-p" id="simpan">' + I('save') + 'Simpan</button></div></form>';
      const f = $('#fb', ctx.el), dz = $('#dz', ctx.el), fi = $('#f_foto', ctx.el);
      function gambarDz() {
        const url = foto ? foto.url : (!hapusFoto && b.foto_id ? fotoUrl(b.foto_id, 600) : '');
        dz.innerHTML = url ? '<img class="fto" alt="Pratinjau foto" referrerpolicy="no-referrer" src="' + url + '"><small>Klik atau seret untuk mengganti' + (foto || b.foto_id ? ' · <a href="#" id="hf">hapus foto</a>' : '') + '</small>'
          : '<div class="ic">' + I('upload', 'lg') + '</div><b>Seret foto ke sini atau klik untuk unggah</b><small>Format PNG, JPG, atau WEBP</small>';
        const hf = $('#hf', dz); if (hf) hf.onclick = e => { e.preventDefault(); e.stopPropagation(); foto = null; hapusFoto = true; gambarDz(); };
      }
      gambarDz();
      async function ambilFile(file) { if (!file) return; try { foto = await kecilkanFoto(file, 1024); hapusFoto = false; gambarDz(); Ui.bersih(f); } catch (er) { Ui.galat(f, { fields: { foto: er.message } }); } }
      dz.onclick = () => fi.click(); dz.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } };
      fi.onchange = () => ambilFile(fi.files[0]);
      ['dragover', 'dragenter'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('seret'); }));
      ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('seret'); }));
      dz.addEventListener('drop', e => ambilFile(e.dataTransfer.files[0]));
      const jm = $('#f_jumlah', ctx.el), kel = $('#grpKel', ctx.el), segarKel = () => { kel.style.display = (parseInt(jm.value, 10) || 1) > 1 ? 'contents' : 'none'; };
      jm.addEventListener('input', segarKel); segarKel();
      const nilai = $('#f_nilai', ctx.el); nilai.addEventListener('input', () => { const d = nilai.value.replace(/\D/g, ''); nilai.value = d ? Number(d).toLocaleString('id-ID') : ''; });
      f.addEventListener('submit', e => {
        e.preventDefault(); const v = n => $('#f_' + n, f).value.trim(), fl = {};
        ['nama', 'kategori', 'lokasi', 'kondisi'].forEach(n => { if (!v(n)) fl[n] = 'Wajib diisi.'; });
        if (!ubah) ['tahun', 'nilai', 'unit', 'penanggung_jawab'].forEach(n => { if (!v(n)) fl[n] = 'Wajib diisi.'; });
        if (v('tahun') && !/^\d{4}$/.test(v('tahun'))) fl.tahun = 'Tahun 4 digit, mis. 2025.';
        const bil = (n, min) => { const x = v(n); return x === '' ? true : (/^\d+$/.test(x) && +x >= min); };
        if (!bil('jumlah', 1)) fl.jumlah = 'Bilangan bulat 1 atau lebih.';
        if (!ubah && !bil('nup_awal', 1)) fl.nup_awal = 'Bilangan bulat 1 atau lebih.';
        ['jumlah_rusak', 'jumlah_hilang'].forEach(n => { if (!bil(n, 0)) fl[n] = 'Bilangan bulat 0 atau lebih.'; });
        if (ubah && b.jumlah > 1 && +(v('jumlah') || 1) < b.jumlah) fl.jumlah = 'Tidak boleh kurang dari ' + b.jumlah + ' (catat unit rusak/hilang di kolom di bawah).';
        if (Object.keys(fl).length) { Ui.galat(f, { fields: fl, message: 'Lengkapi isian yang ditandai.' }); return; }
        const p = { id: id || undefined, nama: v('nama'), kategori: v('kategori'), merek: v('merek'), nomor_seri: v('nomor_seri'), tahun: v('tahun'), nilai: v('nilai').replace(/\./g, ''), kondisi: v('kondisi'), status: b.status === 'Dipinjam' ? undefined : v('status'), lokasi: v('lokasi'), unit: v('unit'), penanggung_jawab: v('penanggung_jawab'), keterangan: v('keterangan'), jumlah: v('jumlah') || '1', nup_awal: ubah ? undefined : (v('nup_awal') || '1'), jumlah_rusak: (+(v('jumlah') || 1) > 1 ? v('jumlah_rusak') || '0' : '0'), jumlah_hilang: (+(v('jumlah') || 1) > 1 ? v('jumlah_hilang') || '0' : '0') };
        if (foto) p.foto = { mime: foto.mime, data: foto.data }; else if (hapusFoto) p.hapus_foto = true;
        Ui.jalankan($('#simpan', f), async () => {
          const r = await T('barang.simpan', p, { sesudah: [['barang.list', {}], ['barang.detail', { id: '$id' }]] });
          Ui.toast(r.baru ? 'Barang ' + r.kode + ' berhasil ditambahkan.' : 'Perubahan tersimpan.');
          location.hash = '#/barang/' + r.id;
        }, f);
      });
    });
  }
});
