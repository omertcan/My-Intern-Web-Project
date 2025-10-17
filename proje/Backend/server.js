const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "canmrkt"
});

// Ürünleri getiren route
app.get('/urunler', (req, res) => {
    const sql = "SELECT * FROM urunler";
    db.query(sql, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

// Kullanıcıları getirme route'u
app.get('/users', (req, res) => {
    const sql = "SELECT * FROM users";
    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Veritabanı hatası' });
        }
        return res.json(result);
    });
});

app.post('/register', (req, res) => {
    const { name, email, password } = req.body;

    // Şifreyi hashleme
    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Şifre hashleme hatası' });
        }

        const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
        db.query(sql, [name, email, hashedPassword], (err, result) => {
            if (err) {
                console.error("Veritabanı hatası:", err); // Hata detayını konsola yazdır
                return res.status(500).json({ success: false, message: 'Veritabanı hatası' });
            }
            res.json({ success: true, message: 'Kayıt başarılı' });
        });
    });
});


// Kullanıcı giriş route'u
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Veritabanı hatası' });
        }

        if (result.length === 0) {
            return res.status(401).json({ success: false, message: 'Kullanıcı bulunamadı' });
        }

        const user = result[0];

        // Şifre kontrolü
        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Şifre kontrol hatası' });
            }

            if (!isMatch) {
                return res.status(401).json({ success: false, message: 'Şifre yanlış' });
            }

            // Başarılı giriş
            res.json({ success: true, message: 'Giriş başarılı' });
        });
    });
});


app.listen(8081, () => {
    console.log("listening");
});
