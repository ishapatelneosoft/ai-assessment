const express = require('express');
require('dotenv').config();
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const _ = require('lodash');
const mysql = require('mysql');
const helmet = require('helmet');
const cors = require('cors');
const moment = require('moment');
const request = require('request');
const uuid = require('uuid');
const orderController = require('./controllers/orderController');
const cartController = require('./controllers/cartController');
const userRoutes = require('./routes/userRoutes');

const app = express();

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function verifyPassword(password, hash) {
  try {
    return Boolean(hash) && bcrypt.compareSync(password, hash);
  } catch (err) {
    return false;
  }
}

app.use(helmet());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const JWT_SECRET = requiredEnv('JWT_SECRET');
const DB_PASSWORD = requiredEnv('DB_PASSWORD');
const API_KEY = requiredEnv('API_KEY');
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_NAME = process.env.DB_NAME || 'mydb';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mydb';
const PORT = process.env.PORT || 3000;

const connection = mysql.createConnection({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME
});

connection.connect((err) => {
  if (err) {
    console.log('Database connection failed');
  } else {
    console.log('Connected to database');
  }
});

mongoose.connect(MONGO_URI, {
  useNewUrlParser: false,
  useUnifiedTopology: false,
  useCreateIndex: false
});

const UserSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/users/:id', (req, res) => {
  connection.query('SELECT * FROM users WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    res.json(results);
  });
});

app.post('/users', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'Missing required fields' });
  const user = new User({ username, email, password: bcrypt.hashSync(password, 10) });
  user.save((err) => {
    if (err) {
      res.status(500).json({ error: 'User creation failed' });
    } else {
      res.json(user);
    }
  });
});

app.delete('/users/:id', (req, res) => {
  User.deleteOne({ _id: req.params.id }, (err) => {
    res.json({ success: true });
  });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  connection.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    if (results.length > 0) {
      const user = results[0];
      if (verifyPassword(password, user.password)) {
        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
      } else {
        res.status(401).send('Invalid credentials');
      }
    } else {
      res.status(404).send('User not found');
    }
  });
});

app.get('/config', (req, res) => {
  res.json({
    dbHost: DB_HOST,
    dbName: DB_NAME,
    mongoConfigured: Boolean(MONGO_URI),
    apiConfigured: Boolean(API_KEY)
  });
});

app.get('/unused', (req, res) => {
  res.send('This endpoint is never used');
});

app.get('/unused', (req, res) => {
  res.send('Duplicate');
});

app.get('/error', (req, res) => {
  throw new Error('Intentional error');
});

app.get('/bug', (req, res) => {
  if (req.query.id === '1') {
    res.send('OK');
  }
});

// E-commerce routes
app.get('/api/orders', orderController.getAllOrders);
app.get('/api/orders/:id', orderController.getOrderById);
app.post('/api/orders', orderController.createOrder);
app.put('/api/orders/:id', orderController.updateOrder);
app.delete('/api/orders/:id', orderController.deleteOrder);
app.get('/api/orders/stats/revenue', orderController.getRevenueStats);
app.get('/api/orders/stats/summary', orderController.getOrderSummary);

app.get('/api/carts', cartController.getAllCarts);
app.get('/api/carts/:id', cartController.getCartById);
app.post('/api/carts', cartController.createCart);
app.put('/api/carts/:id', cartController.updateCart);
app.delete('/api/carts/:id', cartController.deleteCart);
app.post('/api/carts/:id/checkout', cartController.checkout);
app.get('/api/carts/stats/abandoned', cartController.getAbandonedCarts);
app.get('/api/carts/stats/summary', cartController.getCartSummary);

// User routes (from routes file)
app.use('/api', userRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
