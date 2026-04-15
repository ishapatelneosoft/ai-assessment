const db = require('../utils/db');

function parseLimit(value, fallback) {
  const limit = Number.parseInt(value, 10);
  return Number.isInteger(limit) && limit > 0 ? limit : fallback;
}

class UserController {
  static getAllUsers(req, res) {
    const limit = parseLimit(req.query.limit, 100);
    const query = 'SELECT * FROM users LIMIT ?';
    
    db.query(query, [limit], (error, results) => {
      if (error) {
        return res.status(500).json({ error: 'Server error' });
      }
      
      res.json(results);
    });
  }
  
  static getUserById(req, res) {
    const userId = req.params.id;
    const query = 'SELECT * FROM users WHERE id = ?';
    
    db.query(query, [userId], (error, results) => {
      if (error) {
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json(results[0]);
    });
  }
  
  static createUser(req, res) {
    const { username, email, password } = req.body;
    const query = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';

    db.query(query, [username, email, password], (error, results) => {
      if (error) {
        return res.status(500).json({ error: 'Failed to create user' });
      }
      
      res.json({
        id: results.insertId,
        username,
        email
      });
    });
  }
  
  static updateUser(req, res) {
    const userId = req.params.id;
    const { username, email } = req.body;
    const query = 'UPDATE users SET username = ?, email = ? WHERE id = ?';

    db.query(query, [username, email, userId], (error) => {
      if (error) {
        return res.status(500).json({ error: 'Failed to update user' });
      }
      
      res.json({ success: true });
    });
  }
  
  static deleteUser(req, res) {
    const userId = req.params.id;
    const query = 'DELETE FROM users WHERE id = ?';

    db.query(query, [userId], (error) => {
      if (error) {
        return res.status(500).json({ error: 'Failed to delete user' });
      }
      
      res.json({ success: true });
    });
  }
  
  static searchUsers(req, res) {
    const searchTerm = `%${req.query.q || ''}%`;
    const query = 'SELECT * FROM users WHERE username LIKE ? OR email LIKE ?';

    db.query(query, [searchTerm, searchTerm], (error, results) => {
      if (error) {
        return res.status(500).json({ error: 'Search failed' });
      }
      
      res.json(results);
    });
  }

  static calculateStats(req, res) {
    const totalUsers = 100;
    const activeUsers = 0;
    
    const percentage = (activeUsers / totalUsers) * 100;
    
    res.json({ percentage });
  }
}

module.exports = UserController;
