const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.static(__dirname));

app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const SECRET = 'my_shop_secret_key_change_later';

const db = mysql.createConnection({
  host: 'localhost',
  port: 3308,
  user: 'root',
  password: 'Surekhaa1706@',
  database: 'shopping',
  allowPublicKeyRetrieval: true
});

db.connect((err) => {
  if (err) return console.error('MySQL connection failed:', err.message);
  console.log('MySQL connected!');
});

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'Please login first' });
  }
}

app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, password venum' });
  }
  const hash = await bcrypt.hash(password, 10);
  db.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, hash],
    (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: 'Intha email already irukku' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'Register aayiduchu' });
    }
  );
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Email alladhu password thappu' });
    }
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(400).json({ error: 'Email alladhu password thappu' });
    }
    const token = jwt.sign({ id: user.id, name: user.name }, SECRET, { expiresIn: '7d' });
    res.json({ token, name: user.name });
  });
});

app.get('/api/profile', auth, (req, res) => {
  db.query('SELECT id, name, email FROM users WHERE id = ?', [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  });
});

app.get('/api/favorites', auth, (req, res) => {
  db.query(
    `SELECT p.* FROM favorites f
     JOIN products p ON p.id = f.product_id
     WHERE f.user_id = ?`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post('/api/favorites/:productId', auth, (req, res) => {
  db.query(
    'INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)',
    [req.user.id, req.params.productId],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Favorite-la serthuttom' });
    }
  );
});

app.delete('/api/favorites/:productId', auth, (req, res) => {
  db.query(
    'DELETE FROM favorites WHERE user_id = ? AND product_id = ?',
    [req.user.id, req.params.productId],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Favorite-la irundhu eduthuttom' });
    }
  );
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});
