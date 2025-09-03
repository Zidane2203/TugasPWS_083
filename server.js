const express = require('express');
const multer = require('multer');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Folder upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Static folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static('public'));

// POST /api/records
app.post('/api/records', upload.single('gambar'), (req, res) => {
  const { nama, tinggi, tanggal } = req.body;
  const gambar = req.file ? '/uploads/' + req.file.filename : '';
  const sql = 'INSERT INTO records (nama, tinggi, tanggal, gambar) VALUES (?, ?, ?, ?)';
  db.query(sql, [nama, tinggi, tanggal, gambar], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Data berhasil disimpan', id: result.insertId });
  });
});

// GET /api/records
app.get('/api/records', (req, res) => {
  const sql = 'SELECT * FROM records';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// PUT /api/records/:id
app.put('/api/records/:id', upload.single('gambar'), (req, res) => {
  const id = req.params.id;
  const { nama, tinggi, tanggal } = req.body;
  const gambar = req.file ? '/uploads/' + req.file.filename : null;

  let sql, params;
  if (gambar) {
    sql = 'UPDATE records SET nama=?, tinggi=?, tanggal=?, gambar=? WHERE id=?';
    params = [nama, tinggi, tanggal, gambar, id];
  } else {
    sql = 'UPDATE records SET nama=?, tinggi=?, tanggal=? WHERE id=?';
    params = [nama, tinggi, tanggal, id];
  }

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Data berhasil diperbarui' });
  });
});

// DELETE /api/records/:id
app.delete('/api/records/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'DELETE FROM records WHERE id=?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Data berhasil dihapus' });
  });
});

// Jalankan server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
