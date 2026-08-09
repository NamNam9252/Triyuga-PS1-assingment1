const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Helper: read JSON file
const readJSON = (filename) => {
  const filePath = path.join(__dirname, 'data', filename);
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
};

// Helper: write JSON file
const writeJSON = (filename, data) => {
  const filePath = path.join(__dirname, 'data', filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

// ─── Products ────────────────────────────────────────────
app.get('/api/products', (req, res) => {
  try {
    const products = readJSON('products.json');
    // Simulate slight network delay for realistic async experience
    setTimeout(() => {
      res.json(products);
    }, 400);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load products' });
  }
});

// ─── Auth: Login ─────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const users = readJSON('users.json');
    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Return user info (without password) and a fake token
    const token = `token_${uuidv4()}`;
    res.json({
      user: { id: user.id, name: user.name, email: user.email },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Auth: Register ──────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const users = readJSON('users.json');

    // Check if email already exists
    if (users.find((u) => u.email === email)) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const newUser = {
      id: `u${Date.now()}`,
      name,
      email,
      password,
    };

    users.push(newUser);
    writeJSON('users.json', users);

    const token = `token_${uuidv4()}`;
    res.status(201).json({
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Start Server ────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🛒 Shopping Cart API running on http://localhost:${PORT}`);
});
