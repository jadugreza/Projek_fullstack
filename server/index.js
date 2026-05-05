const express = require('express');
const mysql = require('mysql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_belajar' // <-- Pastikan ini nama DB di phpMyAdmin
});

db.connect((err) => {
    if (err) console.error("Gagal koneksi ke MySQL:", err);
    else console.log("Database terhubung!");
});

// AMBIL DATA
app.get('/api/tugas', (req, res) => {
    db.query('SELECT * FROM tugas', (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

// TAMBAH DATA
app.post('/api/tugas', (req, res) => {
    const { nama_tugas, prioritas } = req.body;
    const sql = "INSERT INTO tugas (nama_tugas, prioritas, selesai) VALUES (?, ?, 0)";
    db.query(sql, [nama_tugas, prioritas || 2], (err, result) => {
        if (err) return res.json(err);
        return res.json(result);
    });
});

// EDIT DATA (Teks & Status Selesai)
app.put('/api/tugas/:id', (req, res) => {
    const { id } = req.params;
    const { nama_tugas, selesai } = req.body;

    if (nama_tugas !== undefined) {
        // Jika yang dikirim nama_tugas (Edit Teks)
        db.query('UPDATE tugas SET nama_tugas = ? WHERE id = ?', [nama_tugas, id], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Teks berhasil diubah" });
        });
    } else {
        // Jika yang dikirim status selesai (Toggle Checklist)
        db.query('UPDATE tugas SET selesai = ? WHERE id = ?', [selesai, id], (err) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Status berhasil diubah" });
        });
    }
});

// HAPUS DATA
app.delete('/api/tugas/:id', (req, res) => {
    db.query('DELETE FROM tugas WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Berhasil dihapus" });
    });
});

app.listen(3001, () => console.log("Server aktif di port 3001"));