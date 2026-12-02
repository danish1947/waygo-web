/* WAYGO — logika frontend (vanilla JS + Bootstrap). Data: window.WAYGO_DATA. Penyimpanan: localStorage. */
(function () {
  'use strict';
  const D = window.WAYGO_DATA, P = D.packages, DS = D.destinations;
  const $ = (s, r = document) => r.querySelector(s);
  const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const tgl = s => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const qs = k => new URLSearchParams(location.search).get(k);
  const arr = x => [].concat(x || []);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('waygo:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('waygo:' + k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
  };
  const pkg = id => P.find(p => p.id === id);
  const dest = s => DS.find(d => d.slug === s);
  const getB = () => store.get('bookings', []);
  const setB = l => store.set('bookings', l);
  const app = () => $('#app');

  /* ---------- status & kursi ---------- */
  const STATUS = {
    menunggu_pembayaran: ['Menunggu pembayaran', 'warning'], dikonfirmasi: ['Dikonfirmasi', 'success'],
    selesai: ['Selesai', 'primary'], dibatalkan: ['Dibatalkan', 'secondary'], kedaluwarsa: ['Kedaluwarsa', 'secondary']
  };
  const efektif = b => (b.status === 'menunggu_pembayaran' && b.kedaluwarsa < Date.now()) ? 'kedaluwarsa' : b.status;
  const badge = s => { const x = STATUS[s] || [s, 'secondary']; return `<span class="badge text-bg-${x[1]}">${x[0]}</span>`; };
  const aktif = b => ['menunggu_pembayaran', 'dikonfirmasi', 'selesai'].includes(efektif(b));
  const sisa = j => Math.max(0, j.kapasitas - j.terisi - getB().filter(b => b.jadwalId === j.id && aktif(b)).reduce((s, b) => s + b.peserta, 0));

  /* ---------- UI umum ---------- */
  function toast(msg, type) {
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type || 'success'} border-0`;
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${esc(msg)}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button></div>`;
    $('#toasts').appendChild(el);
    new bootstrap.Toast(el, { delay: 3500 }).show();
    el.addEventListener('hidden.bs.toast', () => el.remove());
  }
  function layout(active) {
    const nav = [['index.html', 'Beranda'], ['destinasi.html', 'Destinasi'], ['paket.html', 'Paket'], ['pesanan.html', 'Pesanan Saya'], ['kontak.html', 'Kontak']];
    document.body.insertAdjacentHTML('afterbegin', `
<nav class="navbar navbar-expand-lg navbar-dark wg-nav sticky-top"><div class="container">
  <a class="navbar-brand" href="index.html"><img src="images/logo-white.png" height="30" alt="WAYGO"></a>
  <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nv" aria-label="Menu"><span class="navbar-toggler-icon"></span></button>
  <div id="nv" class="collapse navbar-collapse"><ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">
    ${nav.map(n => `<li class="nav-item"><a class="nav-link ${n[0] === active ? 'active' : ''}" href="${n[0]}">${n[1]}</a></li>`).join('')}
    <li class="nav-item ms-lg-2"><a class="btn btn-sun btn-sm" href="admin.html">Admin</a></li>
  </ul></div></div></nav>`);
    document.body.insertAdjacentHTML('beforeend', `
<footer class="wg-footer mt-5 py-5"><div class="container"><div class="row g-4">
  <div class="col-md-5"><img src="images/logo-white.png" height="32" alt="WAYGO"><p class="mt-3 small">Your Way to Go — open trip ke destinasi Nusantara dengan jadwal jelas dan pemandu lokal.</p></div>
  <div class="col-6 col-md-3"><h6>Menu</h6><ul class="list-unstyled small">${nav.map(n => `<li><a href="${n[0]}">${n[1]}</a></li>`).join('')}</ul></div>
  <div class="col-6 col-md-4"><h6>Catatan</h6><p class="small">Temukan perjalanan berikutnya bersama WAYGO. Jelajahi destinasi, pilih jadwal, dan siapkan perjalananmu.</p></div>
</div><hr class="border-light opacity-25"><div class="small">© 2026 WAYGO</div></div></footer>
<div id="toasts" class="toast-container position-fixed bottom-0 end-0 p-3"></div>`);
  }
  const destCard = d => `<div class="col-md-6 col-lg-4"><a class="card wg-card dest h-100 text-decoration-none" href="paket.html?destinasi=${d.slug}">
    <img src="${d.gambar}" class="card-img-top" alt="${esc(d.nama)}" loading="lazy"><div class="card-body">
    <div class="small text-muted">${esc(d.lokasi)}</div><h3 class="h5 text-ink">${esc(d.nama)}</h3>
    <p class="small text-muted mb-2">${esc(d.tagline)}</p>${arr(d.karakter).map(k => `<span class="badge rounded-pill text-bg-light border me-1">${esc(k)}</span>`).join('')}</div></a></div>`;
  const pkgCard = p => { const d = dest(p.destinasiSlug) || {}; return `<div class="col-md-6 col-lg-4"><div class="card wg-card h-100">
    <img src="${p.gambar}" class="card-img-top" alt="${esc(p.nama)}" loading="lazy"><div class="card-body d-flex flex-column">
    <div class="small text-muted mb-1">${esc(d.nama)} · ${p.durasi.hari}H${p.durasi.malam}M · ${esc(p.level)}</div>
    <h3 class="h5">${esc(p.nama)}</h3><p class="small text-muted flex-grow-1">${esc(p.deskripsi)}</p>
    <div class="d-flex justify-content-between align-items-end"><div><small class="text-muted">mulai dari</small><div class="fw-bold text-teal">${rp(p.hargaPerOrang)}<small class="text-muted fw-normal">/orang</small></div></div>
    <a class="btn btn-wg btn-sm" href="detail.html?id=${p.id}">Lihat detail</a></div></div></div></div>`; };
  const notFound = (t) => { app().innerHTML = `<div class="container py-5 text-center"><h1 class="h3">${t}</h1><a class="btn btn-wg mt-3" href="paket.html">Lihat semua paket</a></div>`; };
  const head = (t, s) => `<header class="page-head"><div class="container"><h1>${t}</h1>${s ? `<p class="mb-0">${s}</p>` : ''}</div></header>`;

  /* ---------- halaman ---------- */
  const pages = {};

  pages.home = () => {
    app().innerHTML = `
<section class="hero" style="background-image:linear-gradient(rgba(10,46,63,.65),rgba(10,46,63,.75)),url(images/hero-waygo.jpg)"><div class="container">
  <h1>Your Way to Go</h1><p class="lead">Open trip ke Banda Neira, Bali, Lombok, Banyuwangi, dan Mentawai.</p>
  <form id="cari" class="row g-2 justify-content-center mt-3"><div class="col-md-5"><select id="cd" class="form-select form-select-lg" aria-label="Destinasi"><option value="">Semua destinasi</option>${DS.map(d => `<option value="${d.slug}">${esc(d.nama)}</option>`).join('')}</select></div>
  <div class="col-md-3 d-grid"><button class="btn btn-sun btn-lg">Cari paket</button></div></form></div></section>
<section class="container py-5"><h2 class="sec-title">Destinasi</h2><div class="row g-4">${DS.map(destCard).join('')}</div></section>
<section class="bg-mist py-5"><div class="container"><h2 class="sec-title">Paket populer</h2><div class="row g-4">${P.slice(0, 6).map(pkgCard).join('')}</div>
  <div class="text-center mt-4"><a class="btn btn-outline-wg" href="paket.html">Lihat semua paket</a></div></div></section>
<section class="container py-5"><h2 class="sec-title">Kenapa WAYGO</h2><div class="row g-4 text-center">
  ${[['Jadwal jelas', 'Tanggal berangkat dan sisa kursi terlihat sebelum memesan.'], ['Pemandu lokal', 'Perjalanan dipandu orang yang paham daerahnya.'], ['Bayar mudah', 'Pilihan kanal pembayaran yang praktis dan fleksibel.']].map(x => `<div class="col-md-4"><div class="why"><h3 class="h5">${x[0]}</h3><p class="text-muted mb-0">${x[1]}</p></div></div>`).join('')}</div></section>`;
    $('#cari').addEventListener('submit', e => { e.preventDefault(); location.href = 'paket.html' + ($('#cd').value ? '?destinasi=' + $('#cd').value : ''); });
  };

  pages.destinasi = () => {
    app().innerHTML = head('Destinasi', 'Pilih tujuan perjalananmu.') + `<div class="container py-4"><div class="row g-4">${DS.map(destCard).join('')}</div></div>`;
  };

  pages.paket = () => {
    const levels = [...new Set(P.map(p => p.level))];
    app().innerHTML = head('Paket Perjalanan', 'Cari, saring, dan urutkan paket.') + `<div class="container py-4">
<div class="row g-2 mb-4">
  <div class="col-md-4"><input id="q" class="form-control" placeholder="Cari nama paket…" aria-label="Cari"></div>
  <div class="col-6 col-md-3"><select id="fd" class="form-select"><option value="">Semua destinasi</option>${DS.map(d => `<option value="${d.slug}">${esc(d.nama)}</option>`).join('')}</select></div>
  <div class="col-6 col-md-2"><select id="fl" class="form-select"><option value="">Semua level</option>${levels.map(l => `<option>${esc(l)}</option>`).join('')}</select></div>
  <div class="col-md-3"><select id="so" class="form-select"><option value="">Urutkan</option><option value="asc">Harga terendah</option><option value="desc">Harga tertinggi</option></select></div></div>
<p id="hit" class="text-muted small"></p><div id="grid" class="row g-4"></div></div>`;
    $('#fd').value = qs('destinasi') || '';
    const draw = () => {
      const q = $('#q').value.toLowerCase(), fd = $('#fd').value, fl = $('#fl').value, so = $('#so').value;
      let l = P.filter(p => (!q || (p.nama + ' ' + p.deskripsi).toLowerCase().includes(q)) && (!fd || p.destinasiSlug === fd) && (!fl || p.level === fl));
      if (so) l = l.slice().sort((a, b) => so === 'asc' ? a.hargaPerOrang - b.hargaPerOrang : b.hargaPerOrang - a.hargaPerOrang);
      $('#hit').textContent = l.length + ' paket ditemukan';
      $('#grid').innerHTML = l.length ? l.map(pkgCard).join('') : '<div class="col-12 text-center text-muted py-5">Tidak ada paket yang cocok.</div>';
    };
    ['q', 'fd', 'fl', 'so'].forEach(i => $('#' + i).addEventListener('input', draw)); draw();
  };

  pages.detail = () => {
    const p = pkg(qs('id')); if (!p) return notFound('Paket tidak ditemukan');
    const d = dest(p.destinasiSlug) || {}, ul = x => `<ul class="mb-0">${arr(x).map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
    app().innerHTML = `<div class="detail-img" style="background-image:url(${p.gambar})"></div><div class="container py-4"><div class="row g-4">
<div class="col-lg-8">
  <a href="paket.html" class="small">← Semua paket</a>
  <h1 class="h2 mt-2">${esc(p.nama)}</h1>
  <p class="text-muted">${esc(d.nama)} · ${p.durasi.hari} hari ${p.durasi.malam} malam · Level ${esc(p.level)}</p>
  <p>${esc(p.deskripsi)}</p>
  <div class="mb-4">${arr(p.ringkasanFasilitas).map(f => `<span class="badge rounded-pill text-bg-light border me-1 mb-1">${esc(f)}</span>`).join('')}</div>
  <h2 class="h5">Itinerary</h2>
  <div class="accordion mb-4" id="it">${arr(p.itinerary).map((h, i) => `<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ${i ? 'collapsed' : ''}" data-bs-toggle="collapse" data-bs-target="#h${i}">Hari ${h.hari} — ${esc(h.judul)}</button></h3>
    <div id="h${i}" class="accordion-collapse collapse ${i ? '' : 'show'}" data-bs-parent="#it"><div class="accordion-body">${ul(h.kegiatan)}</div></div></div>`).join('')}</div>
  <div class="row g-3 mb-4"><div class="col-md-6"><h2 class="h6 text-success">Termasuk</h2>${ul(p.termasuk)}</div><div class="col-md-6"><h2 class="h6 text-danger">Tidak termasuk</h2>${ul(p.tidakTermasuk)}</div></div>
  ${p.titikKumpul ? `<h2 class="h6">Titik kumpul</h2><p>${esc(typeof p.titikKumpul === 'string' ? p.titikKumpul : JSON.stringify(p.titikKumpul))}</p>` : ''}
  ${p.kebijakanPembatalan ? `<h2 class="h6">Kebijakan pembatalan</h2>${ul(p.kebijakanPembatalan)}` : ''}
</div>
<div class="col-lg-4"><div class="card wg-card sticky-box"><div class="card-body">
  <small class="text-muted">Harga per orang (estimasi)</small><div class="h3 text-teal">${rp(p.hargaPerOrang)}</div>
  <h2 class="h6 mt-3">Jadwal keberangkatan</h2>
  <ul class="list-group list-group-flush mb-3">${arr(p.jadwal).map(j => { const s = sisa(j); return `<li class="list-group-item d-flex justify-content-between px-0"><span>${tgl(j.berangkat)}</span><span class="${s ? 'text-success' : 'text-danger'}">${s ? s + ' kursi' : 'Penuh'}</span></li>`; }).join('')}</ul>
  <a class="btn btn-sun w-100 btn-lg" href="booking.html?id=${p.id}">Pesan sekarang</a></div></div></div>
</div></div>`;
  };

  pages.booking = () => {
    const p = pkg(qs('id')); if (!p) return notFound('Paket tidak ditemukan');
    const js = arr(p.jadwal).filter(j => sisa(j) > 0);
    if (!js.length) return notFound('Semua jadwal paket ini sudah penuh');
    app().innerHTML = head('Pesan: ' + esc(p.nama)) + `<div class="container py-4"><div class="row g-4">
<div class="col-lg-7"><form id="f" class="card wg-card" novalidate><div class="card-body row g-3">
  <div class="col-md-8"><label class="form-label">Jadwal</label><select id="j" class="form-select" required>${js.map(j => `<option value="${j.id}">${tgl(j.berangkat)} — sisa ${sisa(j)} kursi</option>`).join('')}</select></div>
  <div class="col-md-4"><label class="form-label">Jumlah peserta</label><input id="n" type="number" min="1" value="1" class="form-control" required><div class="invalid-feedback" id="nerr">Jumlah tidak valid.</div></div>
  <div class="col-12"><label class="form-label">Nama lengkap</label><input id="nm" class="form-control" minlength="3" required><div class="invalid-feedback">Isi nama (min. 3 huruf).</div></div>
  <div class="col-md-6"><label class="form-label">Email</label><input id="em" type="email" class="form-control" required><div class="invalid-feedback">Email tidak valid.</div></div>
  <div class="col-md-6"><label class="form-label">No. WhatsApp</label><input id="tl" class="form-control" pattern="^(\\+62|62|0)8[0-9]{8,12}$" placeholder="08123456789" required><div class="invalid-feedback">Gunakan nomor Indonesia, mis. 08123456789.</div></div>
  <div class="col-12"><label class="form-label">Catatan (opsional)</label><textarea id="ct" class="form-control" rows="2"></textarea></div>
  <div class="col-12 d-grid"><button class="btn btn-sun btn-lg">Lanjut ke pembayaran</button></div></div></form></div>
<div class="col-lg-5"><div class="card wg-card"><img src="${p.gambar}" class="card-img-top" alt=""><div class="card-body">
  <h2 class="h5">${esc(p.nama)}</h2><div class="d-flex justify-content-between"><span>Harga/orang</span><span>${rp(p.hargaPerOrang)}</span></div>
  <div class="d-flex justify-content-between"><span>Peserta</span><span id="pn">1</span></div><hr><div class="d-flex justify-content-between fw-bold fs-5"><span>Total</span><span id="tot" class="text-teal"></span></div>
  <p class="small text-muted mt-2 mb-0">Kursi ditahan 30 menit setelah pemesanan dibuat.</p></div></div></div></div></div>`;
    const maxK = () => sisa(js.find(j => j.id === $('#j').value));
    const calc = () => { const n = Math.max(0, parseInt($('#n').value, 10) || 0); $('#pn').textContent = n; $('#tot').textContent = rp(n * p.hargaPerOrang); };
    $('#n').addEventListener('input', calc); $('#j').addEventListener('input', calc); calc();
    $('#f').addEventListener('submit', e => {
      e.preventDefault();
      const n = parseInt($('#n').value, 10), m = maxK();
      const okN = n >= 1 && n <= m; $('#nerr').textContent = `Jumlah 1–${m} peserta.`; $('#n').setCustomValidity(okN ? '' : 'x');
      $('#f').classList.add('was-validated'); if (!$('#f').checkValidity()) return;
      const j = js.find(x => x.id === $('#j').value);
      const b = { id: 'WG-' + Date.now().toString(36).toUpperCase(), paketId: p.id, jadwalId: j.id, berangkat: j.berangkat, peserta: n,
        nama: $('#nm').value.trim(), email: $('#em').value.trim(), telepon: $('#tl').value.trim(), catatan: $('#ct').value.trim(),
        total: n * p.hargaPerOrang, status: 'menunggu_pembayaran', metode: null, dibuat: Date.now(), kedaluwarsa: Date.now() + 30 * 60000 };
      setB(getB().concat(b)); location.href = 'bayar.html?id=' + b.id;
    });
  };

  const METODE = [['va_bca', 'BCA Virtual Account', '014'], ['va_mandiri', 'Mandiri Virtual Account', '008'], ['va_bni', 'BNI Virtual Account', '009'], ['va_bri', 'BRI Virtual Account', '002'],
    ['qris', 'QRIS', ''], ['gopay', 'GoPay', ''], ['ovo', 'OVO', ''], ['dana', 'DANA', ''], ['shopeepay', 'ShopeePay', '']];
  const namaMetode = k => (METODE.find(m => m[0] === k) || [0, k])[1];
  const upd = (id, f) => { const l = getB(); const b = l.find(x => x.id === id); if (b) f(b); setB(l); return b; };

  pages.bayar = () => {
    const id = qs('id'); let b = getB().find(x => x.id === id); if (!b) return notFound('Pesanan tidak ditemukan');
    const p = pkg(b.paketId);
    const draw = () => {
      b = getB().find(x => x.id === id); const st = efektif(b);
      let body = '';
      if (st === 'dikonfirmasi' || st === 'selesai') body = `<div class="alert alert-success"><strong>Pembayaran berhasil.</strong> Pesanan dikonfirmasi lewat ${esc(namaMetode(b.metode))}.</div><a class="btn btn-wg" href="invoice.html?id=${b.id}">Lihat invoice</a>`;
      else if (st === 'kedaluwarsa' || st === 'dibatalkan') body = `<div class="alert alert-secondary">Pesanan ${st}. Kursi dilepas kembali.</div><a class="btn btn-wg" href="detail.html?id=${b.paketId}">Pesan ulang</a>`;
      else if (!b.metode) body = `<h2 class="h5">Pilih metode pembayaran</h2><div class="list-group mb-3">${METODE.map((m, i) => `<label class="list-group-item"><input class="form-check-input me-2" type="radio" name="m" value="${m[0]}" ${i ? '' : 'checked'}>${m[1]}</label>`).join('')}</div><button id="pilih" class="btn btn-sun btn-lg">Bayar ${rp(b.total)}</button>`;
      else {
        const va = b.metode.startsWith('va_'), q = b.metode === 'qris';
        body = `<h2 class="h5">Instruksi pembayaran — ${esc(namaMetode(b.metode))}</h2>` + (va ? `<p>Nomor Virtual Account:</p><div class="va">${b.va}</div>` : q ? `<div class="qr" aria-label="QRIS">QRIS</div>` : `<p>Buka aplikasi ${esc(namaMetode(b.metode))} dan selesaikan pembayaran sesuai instruksi yang tersedia.</p>`) +
          `<p class="mt-3">Total: <strong>${rp(b.total)}</strong></p><div class="sim"><div class="small text-muted mb-2">Konfirmasi pembayaran</div>
          <button class="btn btn-success btn-sm" id="ok">Konfirmasi pembayaran</button> <button class="btn btn-outline-danger btn-sm" id="gagal">Tandai pembayaran gagal</button> <button class="btn btn-outline-secondary btn-sm" id="ganti">Ganti metode</button></div>${b.gagal ? '<div class="alert alert-danger mt-3">Pembayaran gagal. Coba lagi atau ganti metode.</div>' : ''}`;
      }
      $('#isi').innerHTML = body;
      const on = (i, f) => { const e = $('#' + i); if (e) e.addEventListener('click', f); };
      on('pilih', () => { const m = $('input[name=m]:checked').value; upd(id, x => { x.metode = m; x.gagal = false; x.va = (METODE.find(a => a[0] === m)[2]) + String(Math.floor(Math.random() * 1e10)).padStart(10, '0'); }); draw(); });
      on('ok', () => { upd(id, x => { x.status = 'dikonfirmasi'; x.dibayar = Date.now(); }); toast('Pembayaran berhasil'); draw(); });
      on('gagal', () => { upd(id, x => { x.gagal = true; }); draw(); });
      on('ganti', () => { upd(id, x => { x.metode = null; x.gagal = false; }); draw(); });
      $('#st').innerHTML = badge(st);
    };
    app().innerHTML = head('Pembayaran', 'Pesanan ' + esc(b.id)) + `<div class="container py-4"><div class="row g-4"><div class="col-lg-7"><div class="card wg-card"><div class="card-body" id="isi"></div></div></div>
<div class="col-lg-5"><div class="card wg-card"><div class="card-body"><div class="d-flex justify-content-between"><h2 class="h5">${esc(p.nama)}</h2><span id="st"></span></div>
<p class="small text-muted mb-1">Berangkat ${tgl(b.berangkat)} · ${b.peserta} peserta</p><p class="small mb-1" id="cd"></p><div class="fw-bold fs-5 text-teal">${rp(b.total)}</div></div></div></div></div></div>`;
    draw();
    setInterval(() => { b = getB().find(x => x.id === id); if (efektif(b) === 'menunggu_pembayaran') { const s = Math.max(0, Math.floor((b.kedaluwarsa - Date.now()) / 1000)); $('#cd').textContent = `Batas bayar: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } else { $('#cd').textContent = ''; } }, 1000);
  };

  pages.invoice = () => {
    const b = getB().find(x => x.id === qs('id')); if (!b) return notFound('Invoice tidak ditemukan');
    const p = pkg(b.paketId), lunas = b.status === 'dikonfirmasi' || b.status === 'selesai';
    app().innerHTML = `<div class="container py-4" style="max-width:760px"><div class="card wg-card invoice"><div class="card-body p-4">
<div class="d-flex justify-content-between align-items-start"><img src="images/logo.png" height="38" alt="WAYGO"><div class="text-end"><h1 class="h4 mb-0">INVOICE</h1><div class="small">${esc(b.id)}</div></div></div><hr>
<div class="row"><div class="col-sm-6"><strong>Ditagihkan kepada</strong><div>${esc(b.nama)}</div><div class="small text-muted">${esc(b.email)} · ${esc(b.telepon)}</div></div>
<div class="col-sm-6 text-sm-end"><strong>Status</strong><div>${lunas ? '<span class="badge text-bg-success">LUNAS</span>' : badge(efektif(b))}</div><div class="small text-muted">Dibuat ${tgl(b.dibuat)}</div></div></div>
<table class="table mt-4"><thead><tr><th>Paket</th><th>Berangkat</th><th class="text-end">Peserta</th><th class="text-end">Harga</th><th class="text-end">Subtotal</th></tr></thead>
<tbody><tr><td>${esc(p.nama)}</td><td>${tgl(b.berangkat)}</td><td class="text-end">${b.peserta}</td><td class="text-end">${rp(p.hargaPerOrang)}</td><td class="text-end">${rp(b.total)}</td></tr></tbody>
<tfoot><tr><th colspan="4" class="text-end">Total</th><th class="text-end">${rp(b.total)}</th></tr></tfoot></table>
<p class="small text-muted">Metode: ${b.metode ? esc(namaMetode(b.metode)) : '-'} · Rincian pemesanan WAYGO.</p>
<div class="d-print-none"><button class="btn btn-wg" onclick="print()">Cetak / simpan PDF</button> <a class="btn btn-outline-wg" href="pesanan.html">Pesanan saya</a></div></div></div></div>`;
  };

  pages.pesanan = () => {
    const l = getB().slice().reverse();
    app().innerHTML = head('Pesanan Saya', 'Pesanan yang dibuat dari browser ini.') + `<div class="container py-4">${l.length ? `<div class="table-responsive"><table class="table align-middle bg-white"><thead><tr><th>Kode</th><th>Paket</th><th>Berangkat</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>${l.map(b => `<tr><td>${esc(b.id)}</td><td>${esc(pkg(b.paketId).nama)}</td><td>${tgl(b.berangkat)}</td><td>${rp(b.total)}</td><td>${badge(efektif(b))}</td><td class="text-end"><a class="btn btn-sm btn-outline-wg" href="bayar.html?id=${b.id}">Bayar</a> <a class="btn btn-sm btn-wg" href="invoice.html?id=${b.id}">Invoice</a></td></tr>`).join('')}</tbody></table></div>` : '<div class="text-center py-5 text-muted">Belum ada pesanan. <a href="paket.html">Pilih paket</a></div>'}</div>`;
  };

  pages.kontak = () => {
    app().innerHTML = head('Kontak', 'Pertanyaan seputar open trip? Tulis pesan di sini.') + `<div class="container py-4"><div class="row g-4"><div class="col-lg-7">
<form id="f" class="card wg-card" novalidate><div class="card-body row g-3">
<div class="col-md-6"><label class="form-label">Nama</label><input id="nm" class="form-control" required><div class="invalid-feedback">Wajib diisi.</div></div>
<div class="col-md-6"><label class="form-label">Email</label><input id="em" type="email" class="form-control" required><div class="invalid-feedback">Email tidak valid.</div></div>
<div class="col-12"><label class="form-label">Pesan</label><textarea id="ps" class="form-control" rows="5" minlength="10" required></textarea><div class="invalid-feedback">Minimal 10 karakter.</div></div>
<div class="col-12"><button class="btn btn-wg">Kirim pesan</button></div></div></form></div>
<div class="col-lg-5"><div class="why"><h2 class="h5">Info</h2><p class="text-muted mb-0">Pesan akan tersimpan pada browser ini dan dapat ditinjau melalui halaman pengelolaan.</p></div></div></div></div>`;
    $('#f').addEventListener('submit', e => { e.preventDefault(); $('#f').classList.add('was-validated'); if (!$('#f').checkValidity()) return;
      store.set('pesan', store.get('pesan', []).concat({ nama: $('#nm').value, email: $('#em').value, isi: $('#ps').value, waktu: Date.now() }));
      $('#f').reset(); $('#f').classList.remove('was-validated'); toast('Pesan terkirim. Terima kasih!'); });
  };

  pages.admin = () => {
    const login = () => {
      app().innerHTML = head('Admin WAYGO') + `<div class="container py-4" style="max-width:440px"><form id="lf" class="card wg-card"><div class="card-body">
<div class="mb-3"><label class="form-label">Email</label><input id="e" class="form-control" value="admin@waygo.com" required></div>
<div class="mb-3"><label class="form-label">Kata sandi</label><input id="p" type="password" class="form-control" required></div>
<div id="er" class="text-danger small mb-2"></div><button class="btn btn-wg w-100">Masuk</button><p class="small text-muted mt-3 mb-0">Gunakan akun pengelola untuk melanjutkan.</p></div></form></div>`;
      $('#lf').addEventListener('submit', e => { e.preventDefault(); if ($('#e').value === 'admin@waygo.com' && $('#p').value === 'admin123') { sessionStorage.setItem('waygo:admin', '1'); dash(); } else $('#er').textContent = 'Email atau kata sandi salah.'; });
    };
    const dash = () => {
      const f = $('#fs') ? $('#fs').value : '', q = $('#fq') ? $('#fq').value.toLowerCase() : '';
      const all = getB(), l = all.filter(b => (!f || efektif(b) === f) && (!q || (b.nama + b.id).toLowerCase().includes(q))).reverse();
      const lunas = all.filter(b => b.status === 'dikonfirmasi' || b.status === 'selesai');
      app().innerHTML = head('Dashboard Admin') + `<div class="container py-4">
<div class="row g-3 mb-4">${[['Total pesanan', all.length], ['Menunggu bayar', all.filter(b => efektif(b) === 'menunggu_pembayaran').length], ['Dikonfirmasi', lunas.length], ['Pendapatan', rp(lunas.reduce((s, b) => s + b.total, 0))], ['Pesan masuk', store.get('pesan', []).length]].map(x => `<div class="col-6 col-lg"><div class="stat"><small>${x[0]}</small><div class="v">${x[1]}</div></div></div>`).join('')}</div>
<div class="row g-2 mb-3"><div class="col-md-4"><input id="fq" class="form-control" placeholder="Cari nama / kode" value="${esc(q)}"></div>
<div class="col-md-3"><select id="fs" class="form-select"><option value="">Semua status</option>${Object.keys(STATUS).map(k => `<option value="${k}" ${k === f ? 'selected' : ''}>${STATUS[k][0]}</option>`).join('')}</select></div>
<div class="col-md-5 text-md-end"><button id="seed" class="btn btn-outline-wg btn-sm">Tambahkan pesanan</button> <button id="rst" class="btn btn-outline-danger btn-sm">Hapus semua</button> <button id="out" class="btn btn-sm btn-secondary">Keluar</button></div></div>
<div class="table-responsive"><table class="table align-middle bg-white"><thead><tr><th>Kode</th><th>Pemesan</th><th>Paket</th><th>Berangkat</th><th>Peserta</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>
${l.length ? l.map(b => `<tr><td>${esc(b.id)}</td><td>${esc(b.nama)}<div class="small text-muted">${esc(b.email)}</div></td><td>${esc(pkg(b.paketId).nama)}</td><td>${tgl(b.berangkat)}</td><td>${b.peserta}</td><td>${rp(b.total)}</td>
<td><select class="form-select form-select-sm st" data-id="${b.id}">${Object.keys(STATUS).map(k => `<option value="${k}" ${k === efektif(b) ? 'selected' : ''}>${STATUS[k][0]}</option>`).join('')}</select></td>
<td class="text-end"><a class="btn btn-sm btn-outline-wg" href="invoice.html?id=${b.id}">Invoice</a> <button class="btn btn-sm btn-outline-danger del" data-id="${b.id}" aria-label="Hapus">✕</button></td></tr>`).join('') : '<tr><td colspan="8" class="text-center text-muted py-4">Belum ada pesanan.</td></tr>'}</tbody></table></div></div>`;
      $('#fs').addEventListener('input', dash); $('#fq').addEventListener('change', dash);
      document.querySelectorAll('.st').forEach(s => s.addEventListener('change', () => { upd(s.dataset.id, b => { b.status = s.value; if (s.value === 'menunggu_pembayaran') b.kedaluwarsa = Date.now() + 30 * 60000; }); toast('Status diperbarui'); dash(); }));
      document.querySelectorAll('.del').forEach(d => d.addEventListener('click', () => { if (confirm('Hapus pesanan ini?')) { setB(getB().filter(b => b.id !== d.dataset.id)); dash(); } }));
      $('#out').addEventListener('click', () => { sessionStorage.removeItem('waygo:admin'); login(); });
      $('#rst').addEventListener('click', () => { if (confirm('Hapus semua pesanan?')) { setB([]); dash(); } });
      $('#seed').addEventListener('click', () => {
        const nama = ['Rina Putri', 'Budi Santoso', 'Dewi Lestari', 'Andi Pratama'], st = ['dikonfirmasi', 'menunggu_pembayaran', 'dikonfirmasi', 'dibatalkan'];
        setB(all.concat(nama.map((n, i) => { const p = P[i * 2 % P.length], j = p.jadwal[0], k = i + 1; return { id: 'WG-ORD' + (Date.now() + i).toString(36).toUpperCase(), paketId: p.id, jadwalId: j.id, berangkat: j.berangkat, peserta: k, nama: n, email: n.split(' ')[0].toLowerCase() + '@contoh.id', telepon: '0812345678' + i, catatan: '', total: k * p.hargaPerOrang, status: st[i], metode: 'qris', dibuat: Date.now() - i * 864e5, kedaluwarsa: Date.now() + 18e5 }; })));
        dash();
      });
    };
    sessionStorage.getItem('waygo:admin') ? dash() : login();
  };

  /* ---------- mulai ---------- */
  const key = document.body.dataset.page;
  const navMap = { home: 'index.html', destinasi: 'destinasi.html', paket: 'paket.html', detail: 'paket.html', booking: 'paket.html', pesanan: 'pesanan.html', kontak: 'kontak.html' };
  layout(navMap[key]);
  (pages[key] || (() => notFound('Halaman tidak ditemukan')))();
})();
