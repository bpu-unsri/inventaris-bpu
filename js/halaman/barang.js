/* Data Barang — daftar dengan filter di klien (data sudah di memori), paginasi 10/baris, QR per barang. */
const PER_HAL = 10;
function bukaQr(b) {
  const m = Ui.modal({ judul: 'Label QR Aset', lebar: 'kecil', isi: '<div class="qrbox" id="qrBox"><div class="skel" style="width:220px;height:220px"></div></div><div class="ctr"><b>' + esc(b.nama) + '</b><div class="mono mut">' + esc(b.kode) + '</div></div>',
    tombol: [{ label: 'Tutup', kelas: 'btn-g' }, { label: 'Cetak label', kelas: 'btn-p', aksi: () => { cetakLabel([b]); return false; } }] });
  qrSvg(b.kode, 6).then(s => { const bx = $('#qrBox', m.el); if (bx) bx.innerHTML = s; });
}
function cetakLabel(daftar) {
  Promise.all(daftar.map(b => qrSvg(b.kode, 6).then(s => '<div class="lbl">' + s + '<b>' + esc(b.nama) + '</b><small class="mono">' + esc(b.kode) + '</small><small>' + esc(b.lokasi || '') + '</small></div>'))).then(h => {
    $('#cetak').innerHTML = h.join(''); setTimeout(() => { window.print(); }, 60);
  });
}
Router.daftar('barang', {
  judul: 'Data Barang', menu: 'barang', kerangka: 'tabel', cari: 'Cari aset, kode, atau lokasi…',
  muat() { return [['barang.list', {}]]; },
  render(ctx) {
    return Q('barang.list', {}).then(r => {
      if (ctx.basi()) return;
      const items = r.items, staf = Sesi.staf(), m = Sesi.master(), st = HST.barang = Object.assign({ cari: '', kategori: '', lokasi: '', kondisi: '', status: '', hal: 1 }, HST.barang || {});
      ctx.el.innerHTML = '<div class="ph"><div><h1>Data Barang</h1><p class="sub">' + (staf ? 'Kelola seluruh aset inventaris kantor' : 'Daftar barang yang dapat dilihat dan diajukan peminjamannya') + '</p></div><div class="aksi"><span class="pill pill-total" id="tot"></span>' + (staf ? '<a class="btn btn-p" href="#/barang/baru">' + I('plus') + 'Tambah Barang</a>' : '') + '</div></div>' +
        '<div class="card"><div class="tool"><div class="cari">' + I('search') + '<input id="q" type="search" placeholder="Cari nama, kode, atau merek…" value="' + esc(st.cari) + '"></div>' +
        '<select class="sel" id="fk" aria-label="Kategori">' + Ui.opsi(m.kategori, st.kategori, 'Semua Kategori') + '</select>' +
        '<select class="sel" id="fl" aria-label="Lokasi">' + Ui.opsi(m.lokasi, st.lokasi, 'Semua Lokasi') + '</select>' +
        '<select class="sel" id="fo" aria-label="Kondisi">' + Ui.opsi(m.kondisi, st.kondisi, 'Semua Kondisi') + '</select>' +
        '<select class="sel" id="fs" aria-label="Status">' + Ui.opsi(m.status, st.status, 'Semua Status') + '</select></div>' +
        '<div id="tb"></div><div class="tf" id="tf"></div></div>';
      const tb = $('#tb', ctx.el), tf = $('#tf', ctx.el);
      function saring() {
        const q = st.cari.trim().toLowerCase();
        return items.filter(b => (!st.kategori || b.kategori === st.kategori) && (!st.lokasi || b.lokasi === st.lokasi) && (!st.kondisi || b.kondisi === st.kondisi) && (!st.status || b.status === st.status) &&
          (!q || b.kode.toLowerCase().includes(q) || b.nama.toLowerCase().includes(q) || String(b.merek || '').toLowerCase().includes(q) || String(b.lokasi || '').toLowerCase().includes(q) || String(b.nomor_seri || '').toLowerCase().includes(q)));
      }
      function gambar() {
        const hasil = saring(), n = Math.max(1, Math.ceil(hasil.length / PER_HAL)); if (st.hal > n) st.hal = n;
        const mulai = (st.hal - 1) * PER_HAL, hal = hasil.slice(mulai, mulai + PER_HAL);
        $('#tot', ctx.el).textContent = 'Total Aset: ' + angka(items.length);
        if (!hasil.length) { tb.innerHTML = Ui.kosong('search', 'Tidak ada barang yang cocok', 'Ubah kata kunci atau filter.'); tf.innerHTML = ''; return; }
        const aksi = b => '<span class="aksi-ikon"><a class="ib" href="#/barang/' + b.id + '" title="Lihat detail" aria-label="Lihat detail">' + I('eye') + '</a>' + (staf ? '<a class="ib" href="#/barang/' + b.id + '/ubah" title="Ubah" aria-label="Ubah">' + I('edit') + '</a><button type="button" class="ib" data-qr="' + b.id + '" title="Label QR" aria-label="Label QR">' + I('qr') + '</button>' : '') + '</span>';
        tb.innerHTML = '<div class="tw t-desk"><table class="t"><thead><tr><th>Kode Aset</th><th>Nama Barang</th><th>Kategori</th><th>Lokasi</th><th>Kondisi</th><th>Status</th><th class="n">Aksi</th></tr></thead><tbody>' +
          hal.map(b => '<tr class="klik" data-go="' + b.id + '"><td class="mono">' + esc(b.kode) + '</td><td><span class="nm">' + esc(b.nama) + '</span></td><td>' + esc(b.kategori) + '</td><td>' + esc(b.lokasi) + '</td><td>' + pillKondisi(b.kondisi) + '</td><td>' + pillStatus(b.status) + '</td><td class="n">' + aksi(b) + '</td></tr>').join('') + '</tbody></table></div>' +
          '<div class="kartu-list">' + hal.map(b => '<a class="kl" href="#/barang/' + b.id + '"><div class="b1"><div><b>' + esc(b.nama) + '</b><div class="mono mut">' + esc(b.kode) + '</div></div>' + pillStatus(b.status) + '</div><div class="b2"><span>' + esc(b.kategori) + '</span><span>' + I('pin', 'sm') + ' ' + esc(b.lokasi) + '</span>' + pillKondisi(b.kondisi) + '</div></a>').join('') + '</div>';
        tf.innerHTML = '<span>Menampilkan ' + (mulai + 1) + '–' + (mulai + hal.length) + ' dari ' + angka(hasil.length) + ' barang</span><div class="pg">' + Ui.pager(st.hal, hasil.length, PER_HAL) + '</div>';
      }
      gambar();
      const set = debounce(() => { st.hal = 1; gambar(); }, 120);
      $('#q', ctx.el).addEventListener('input', e => { st.cari = e.target.value; set(); });
      Shell.cariLangsung = v => { st.cari = v; const q = $('#q', ctx.el); if (q) q.value = v; set(); };
      [['fk', 'kategori'], ['fl', 'lokasi'], ['fo', 'kondisi'], ['fs', 'status']].forEach(x => $('#' + x[0], ctx.el).addEventListener('change', e => { st[x[1]] = e.target.value; st.hal = 1; gambar(); }));
      ctx.on('click', '[data-hal]', (e, t) => { st.hal = +t.dataset.hal; gambar(); window.scrollTo({ top: 0 }); });
      ctx.on('click', '[data-qr]', (e, t) => { e.stopPropagation(); const b = items.find(x => x.id === t.dataset.qr); if (b) bukaQr(b); });
      ctx.on('click', 'tr[data-go]', (e, t) => { if (!e.target.closest('a,button')) location.hash = '#/barang/' + t.dataset.go; });
      const cq = $('#cari'); if (cq && st.cari) cq.value = st.cari;
    });
  }
});
