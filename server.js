// Server Node.js (Express) untuk WAYGO: menyajikan file statis + API JSON ringan (tanpa database).
const express = require('express');
const path = require('path');

// Muat data katalog yang sama dengan yang dipakai browser (public/js/data.js).
global.window = {};
require('./public/js/data.js');
const { packages, destinations } = global.window.WAYGO_DATA;

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use((req, res, next) => { res.set('X-Content-Type-Options', 'nosniff'); next(); });

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'WAYGO', waktu: new Date().toISOString() }));
app.get('/api/destinations', (req, res) => res.json(destinations));
app.get('/api/packages', (req, res) => {
  const { destinasi, q } = req.query;
  let l = packages;
  if (destinasi) l = l.filter(p => p.destinasiSlug === destinasi);
  if (q) l = l.filter(p => (p.nama + ' ' + p.deskripsi).toLowerCase().includes(String(q).toLowerCase()));
  res.json(l);
});
app.get('/api/packages/:id', (req, res) => {
  const p = packages.find(x => x.id === req.params.id);
  p ? res.json(p) : res.status(404).json({ pesan: 'Paket tidak ditemukan' });
});

app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: '1h' }));
app.use((req, res) => res.status(404).send('Halaman tidak ditemukan'));

app.listen(PORT, () => console.log(`WAYGO berjalan di http://localhost:${PORT}`));
