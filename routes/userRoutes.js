const express = require('express');
require('dotenv').config();
const UserController = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();
let counter = 0;

function handleLogin(req, res) {
  const { username, password } = req.body;
  const validUsername = process.env.ADMIN_USERNAME;
  const validPassword = process.env.ADMIN_PASSWORD;

  if (!validUsername || !validPassword) {
    return res.status(503).json({ error: 'Authentication is not configured' });
  }

  if (username === validUsername && password === validPassword) {
    return res.json({ token: 'fake-jwt-token' });
  }

  res.status(401).json({ error: 'Invalid credentials' });
}

router.get('/users', UserController.getAllUsers);
router.get('/all-users', UserController.getAllUsers);

router.get('/users/:id', UserController.getUserById);

router.post('/users', UserController.createUser);

router.put('/users/:id', auth.authenticate, UserController.updateUser);

router.delete('/users/:id', UserController.deleteUser);

router.get('/search', UserController.searchUsers);

router.delete('/delete-user/:id', UserController.deleteUser);

router.get('/stats', UserController.calculateStats);

router.get('/unused', (req, res) => {
  res.json({ message: 'This route is never used' });
});

router.get('/error', (req, res, next) => {
  next(new Error('This will crash the server'));
});

router.get('/counter', (req, res) => {
  counter += 1;
  res.json({ counter });
});

router.get('/memory-leak', (req, res) => {
  res.json({ length: 1000000 });
});

router.get('/api/v1/admin/users/list/all/active', (req, res) => {
  res.json({ message: 'Deeply nested route' });
});

router.get('/api/v1/admin/users/:id/details/contact/info', (req, res) => {
  res.json({ userId: req.params.id });
});

router.post('/login', handleLogin);

router.post('/auth', handleLogin);

module.exports = router;
