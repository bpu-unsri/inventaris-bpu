/* Peminjaman — pengajuan (semua peran), pencatatan langsung / persetujuan / pengembalian (petugas) */
const SEDIA = b => b.status === 'Tersedia' && b.kondisi !== 'Rusak Berat' && b.kondisi !== 'Tidak Layak Pakai';
const Pinjam = {
  sesudah: () => [['pinjam.list', {}], ['barang.list', {}], ['auth.boot', {}]],
  form(barang) {
    const staf = Sesi.staf(), hariIni_ = hariIni();
    const m = Ui.modal({ judul: staf ? 'Catat Peminjaman' : 'Ajukan Peminjaman', isi: '<div class="fe" hidden></div><div class="gp">' +
      Ui.fld('barang_id', 'Barang', '<div id="pb"></div>', { wajib: 1 }) +
      (staf ? '<div class="fg">' + Ui.fld('peminjam_nama', 'Nama peminjam', '<input class="inp" id="f_peminjam_nama" maxlength="100">', { wajib: 1 }) + Ui.fld('peminjam_email', 'Email peminjam', '<input class="inp" id="f_peminjam_email" type="email" placeholder="Opsional — untuk pengingat">') + '</div>' : '') +
      '<div class="fg">' + Ui.fld('tgl_pinjam', 'Tanggal pinjam', '<input class="inp" id="f_tgl_pinjam" type="date" min="' + hariIni_ + '" value="' + hariIni_ + '">', { wajib: 1 }) + Ui.fld('rencana_kembali', 'Rencana kembali', '<input class="inp" id="f_rencana_kembali" type="date" min="' + hariIni_ + '">', { wajib: 1 }) + '</div>' +
      Ui.fld('keperluan', 'Keperluan', '<textarea class="tx" id="f_keperluan" maxlength="300" placeholder="Untuk apa barang ini dipinjam?"></textarea>', { wajib: 1 }) + '</div>',
      tombol: [{ label: 'Batal', kelas: 'btn-g' }, { label: staf ? 'Simpan' : 'Ajukan', kelas: 'btn-p', aksi: (e, mm) => {
        const b = pb.nilai(), v = n => { const x = $('#f_' + n, mm.el); return x ? x.value.trim() : ''; };
        if (!b) { Ui.galat(mm.el, { fields: { barang_id: 'Pilih barang yang akan dipinjam.' } }); return false; }
        const p = { barang_id: b.id, tgl_pinjam: v('tgl_pinjam'), rencana_kembali: v('rencana_kembali'), keperluan: v('keperluan') };
        if (staf) { p.peminjam_nama = v('peminjam_nama'); p.peminjam_email = v('peminjam_email'); }
        return T(staf ? 'pinjam.catat' : 'pinjam.ajukan', p, { sesudah: Pinjam.sesudah() }).then(() => { Ui.toast(staf ? 'Peminjaman dicatat.' : 'Pengajuan terkirim. Menunggu persetujuan petugas.'); Pinjam.setelah(); return true; }, er => { Ui.galat(mm.el, er); return false; });
      } }] });
    const pb = Ui.pilihBarang($('#pb', m.el), { awal: barang, awalId: barang && barang.id, tetap: !!barang, saring: SEDIA });
  },
  setelah() { Q('auth.boot', {}).then(b => { Sesi.terapkanBoot(b); Shell.badge(); }); if (location.hash.indexOf('#/pinjam') === 0 || location.hash.indexOf('#/barang/') === 0) Router.muatUlang(); }
};
Router.daftar('pinjam', {
  judul: 'Peminjaman', menu: 'pinjam', kerangka: 'tabel', cari: 'Cari barang atau peminjam…',
  muat() { return [['pinjam.list', {}]]; },
  render(ctx) {
    return Q('pinjam.list', {}).then(r => {
      if (ctx.basi()) return;
      const staf = Sesi.staf(), items = r.items, st = HST.pinjam = Object.assign({ status: ctx.args.q.status || '', cari: '', hal: 1 }, HST.pinjam || {}); if (ctx.args.q.status) st.status = ctx.args.q.status;
      const label = s => s === 'Diajukan' ? 'Menunggu' : s, hari = hariIni();
      const hit = s => items.filter(x => !s || x.status === s).length;
      ctx.el.innerHTML = '<div class="ph"><div><h1>Peminjaman</h1><p class="sub">' + (staf ? 'Kelola pengajuan, peminjaman aktif, dan pengembalian barang.' : 'Ajukan peminjaman dan pantau status pengajuan Anda.') + '</p></div><div class="aksi"><button class="btn btn-p" id="baru">' + I('plus') + (staf ? 'Catat Peminjaman' : 'Ajukan Peminjaman') + '</button></div></div>' +
        '<div class="chips m-b" id="chips">' + [['', 'Semua'], ['Diajukan', 'Menunggu'], ['Dipinjam', 'Dipinjam'], ['Dikembalikan', 'Dikembalikan'], ['Ditolak', 'Ditolak']].map(c => '<button type="button" class="chip' + (st.status === c[0] ? ' on' : '') + '" data-s="' + c[0] + '">' + c[1] + ' (' + hit(c[0]) + ')</button>').join('') + '</div>' +
        '<div class="card"><div class="tool"><div class="cari">' + I('search') + '<input id="q" type="search" placeholder="Cari barang, kode, atau peminjam…" value="' + esc(st.cari) + '"></div></div><div id="tb"></div><div class="tf" id="tf"></div></div>';
      const tb = $('#tb', ctx.el), tf = $('#tf', ctx.el);
      function aksiBaris(x) {
        if (x.status === 'Diajukan') return staf ? '<button class="btn sm btn-p" data-setuju="' + x.id + '">Setujui</button> <button class="btn sm btn-d" data-tolak="' + x.id + '">Tolak</button>' : '<button class="btn sm btn-d" data-batal="' + x.id + '">Batalkan</button>';
        if (x.status === 'Dipinjam' && staf) return '<button class="btn sm" data-kembali="' + x.id + '">' + I('check', 'sm') + 'Kembalikan</button>';
        return '';
      }
      function gambar() {
        const q = st.cari.trim().toLowerCase(), hasil = items.filter(x => (!st.status || x.status === st.status) && (!q || x.nama_barang.toLowerCase().includes(q) || x.kode.toLowerCase().includes(q) || String(x.peminjam_nama).toLowerCase().includes(q)));
        const n = Math.max(1, Math.ceil(hasil.length / PER_HAL)); if (st.hal > n) st.hal = n; const mulai = (st.hal - 1) * PER_HAL, hal = hasil.slice(mulai, mulai + PER_HAL);
        if (!hasil.length) { tb.innerHTML = Ui.kosong('loan', 'Belum ada data peminjaman'); tf.innerHTML = ''; return; }
        const telat = x => x.status === 'Dipinjam' && x.rencana_kembali && x.rencana_kembali < hari;
        tb.innerHTML = '<div class="tw t-desk"><table class="t"><thead><tr><th>Barang</th>' + (staf ? '<th>Peminjam</th>' : '') + '<th>Keperluan</th><th>Periode</th><th>Status</th><th class="n">Aksi</th></tr></thead><tbody>' +
          hal.map(x => '<tr><td><a class="nm" href="#/barang/' + esc(x.barang_id) + '">' + esc(x.nama_barang) + '</a><div class="kd">' + esc(x.kode) + '</div></td>' + (staf ? '<td>' + esc(x.peminjam_nama) + '</td>' : '') + '<td>' + esc(x.keperluan) + (x.catatan ? '<div class="mut" style="font-size:12px">' + esc(x.catatan) + '</div>' : '') + '</td><td>' + esc(tgl(x.tgl_pinjam)) + ' → ' + esc(tgl(x.tgl_kembali || x.rencana_kembali)) + (telat(x) ? '<div style="color:#dc2626;font-size:12px;font-weight:600">Terlambat</div>' : '') + '</td><td>' + pillStatus(label(x.status)) + '</td><td class="n">' + aksiBaris(x) + '</td></tr>').join('') + '</tbody></table></div>' +
          '<div class="kartu-list">' + hal.map(x => '<div class="kl"><div class="b1"><div><a href="#/barang/' + esc(x.barang_id) + '"><b>' + esc(x.nama_barang) + '</b></a><div class="mono mut">' + esc(x.kode) + '</div></div>' + pillStatus(label(x.status)) + '</div><div class="b2"><span>' + (staf ? esc(x.peminjam_nama) + ' · ' : '') + esc(tgl(x.tgl_pinjam)) + ' → ' + esc(tgl(x.tgl_kembali || x.rencana_kembali)) + '</span>' + (telat(x) ? '<span style="color:#dc2626;font-weight:600">Terlambat</span>' : '') + '</div><div class="b2">' + esc(x.keperluan) + '</div>' + (aksiBaris(x) ? '<div class="b2">' + aksiBaris(x) + '</div>' : '') + '</div>').join('') + '</div>';
        tf.innerHTML = '<span>Menampilkan ' + (mulai + 1) + '–' + (mulai + hal.length) + ' dari ' + hasil.length + ' data</span><div class="pg">' + Ui.pager(st.hal, hasil.length, PER_HAL) + '</div>';
      }
      gambar();
      $('#q', ctx.el).addEventListener('input', debounce(e => { st.cari = e.target.value; st.hal = 1; gambar(); }, 120));
      Shell.cariLangsung = v => { st.cari = v; const q = $('#q', ctx.el); if (q) q.value = v; st.hal = 1; gambar(); };
      ctx.on('click', '[data-s]', (e, t) => { st.status = t.dataset.s; st.hal = 1; $$('#chips .chip', ctx.el).forEach(c => c.classList.toggle('on', c === t)); gambar(); });
      ctx.on('click', '[data-hal]', (e, t) => { st.hal = +t.dataset.hal; gambar(); });
      $('#baru', ctx.el).onclick = () => Pinjam.form();
      const tulis = (btn, aksi, p, ok) => Ui.jalankan(btn, async () => { await T(aksi, p, { sesudah: Pinjam.sesudah() }); Ui.toast(ok); Pinjam.setelah(); });
      ctx.on('click', '[data-setuju]', (e, t) => tulis(t, 'pinjam.setuju', { id: t.dataset.setuju }, 'Peminjaman disetujui.'));
      ctx.on('click', '[data-batal]', async (e, t) => { if (await Ui.konfirmasi({ judul: 'Batalkan pengajuan?', pesan: 'Pengajuan peminjaman ini akan dibatalkan.', ya: 'Batalkan', bahaya: true })) tulis(t, 'pinjam.batal', { id: t.dataset.batal }, 'Pengajuan dibatalkan.'); });
      ctx.on('click', '[data-tolak]', (e, t) => {
        const id = t.dataset.tolak;
        Ui.modal({ judul: 'Tolak pengajuan', lebar: 'kecil', isi: '<div class="fe" hidden></div>' + Ui.fld('catatan', 'Alasan penolakan', '<textarea class="tx" id="f_catatan" maxlength="300"></textarea>', { wajib: 1 }), tombol: [{ label: 'Batal', kelas: 'btn-g' }, { label: 'Tolak', kelas: 'btn-dp', aksi: (ev, mm) => T('pinjam.tolak', { id, catatan: $('#f_catatan', mm.el).value }, { sesudah: Pinjam.sesudah() }).then(() => { Ui.toast('Pengajuan ditolak.'); Pinjam.setelah(); return true; }, er => { Ui.galat(mm.el, er); return false; }) }] });
      });
      ctx.on('click', '[data-kembali]', (e, t) => {
        const id = t.dataset.kembali, x = items.find(i => i.id === id), m = Sesi.master();
        Ui.modal({ judul: 'Pengembalian barang', lebar: 'kecil', isi: '<div class="fe" hidden></div><p class="m-b"><b>' + esc(x.nama_barang) + '</b><br><span class="mut">Dipinjam ' + esc(x.peminjam_nama) + '</span></p><div class="gp">' + Ui.fld('kondisi_kembali', 'Kondisi saat dikembalikan', '<select class="sel" id="f_kk">' + Ui.opsi(m.kondisi, 'Baik') + '</select>', { wajib: 1 }) + Ui.fld('catatan', 'Catatan', '<textarea class="tx" id="f_catatan" maxlength="300" placeholder="Opsional"></textarea>') + '</div><p class="catatan info m-t">Bila kondisi tidak Baik, laporan pemeliharaan dibuat otomatis.</p>',
          tombol: [{ label: 'Batal', kelas: 'btn-g' }, { label: 'Simpan pengembalian', kelas: 'btn-p', aksi: (ev, mm) => T('pinjam.kembali', { id, kondisi_kembali: $('#f_kk', mm.el).value, catatan: $('#f_catatan', mm.el).value }, { sesudah: Pinjam.sesudah().concat([['pelihara.list', {}]]) }).then(() => { Ui.toast('Barang dikembalikan.'); Pinjam.setelah(); return true; }, er => { Ui.galat(mm.el, er); return false; }) }] });
      });
    });
  }
});
