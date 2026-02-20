require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const port = process.env.PORT || 3000;

// Import models
const Note = require('./models/note');
const User = require('./models/user');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // set true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Flash messages middleware
app.use(flash());

// Middleware to pass flash messages to views
app.use((req, res, next) => {
  res.locals.messages = req.flash();
  res.locals.user = req.session.userId ? { id: req.session.userId, name: req.session.userName } : null;
  next();
});

// Connect to MongoDB
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

connectDB();

// ===== MIDDLEWARE =====

// Middleware to check if user is authenticated (session-based)
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    return next();
  }
  res.redirect('/login');
};

// Middleware to verify JWT token (API routes)
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Bearer token
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-jwt-secret-key-change-in-production');
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// ===== AUTH ROUTES =====

// ===== API JWT ROUTES (for frontend/mobile apps) =====

// API Signup (POST) - returns JWT token
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create new user
    const user = new User({ name, email, password });
    await user.save();

    // Generate JWT token
    const token = user.generateToken();

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Signup failed' });
  }
});

// API Login (POST) - returns JWT token
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = user.generateToken();

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// API Get current user (GET) - requires JWT token
app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// ===== WEB ROUTES (Session-based) =====
app.get('/signup', (req, res) => {
  if (req.session.userId) return res.redirect('/');
  res.render('signup');
});

// Signup (POST)
app.post('/signup', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      req.flash('error', 'All fields are required');
      return res.redirect('/signup');
    }

    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match');
      return res.redirect('/signup');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'Email already registered');
      return res.redirect('/signup');
    }

    // Create new user
    const user = new User({ name, email, password });
    await user.save();

    // Auto-login after signup
    req.session.userId = user._id;
    req.session.userName = user.name;
    req.flash('success', `Welcome ${user.name}! Your account has been created.`);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Signup failed. Please try again.');
    res.redirect('/signup');
  }
});

// Login page (GET)
app.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/');
  res.render('login');
});

// Login (POST)
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      req.flash('error', 'Email and password are required');
      return res.redirect('/login');
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/login');
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/login');
    }

    // Set session
    req.session.userId = user._id;
    req.session.userName = user.name;
    req.flash('success', `Welcome back, ${user.name}!`);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/login');
  }
});

// Logout
app.get('/logout', (req, res) => {
  const userName = req.session.userName;
  req.session.destroy((err) => {
    if (err) console.error(err);
    req.flash('success', `Goodbye, ${userName}!`);
    res.redirect('/login');
  });
});

// ===== NOTES ROUTES (Protected) =====

// ===== API NOTES ROUTES (JWT-protected) =====

// Create a new note (API)
app.post('/api/notes', verifyToken, async (req, res) => {
  try {
    const { title, content, fileName, fileData } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        error: "Title and content are required"
      });
    }

    const newNote = new Note({
      userId: req.userId,
      title,
      content,
      fileName: fileName || null,
      fileData: fileData || null
    });

    await newNote.save();

    res.status(201).json({
      message: "Note created successfully",
      note: newNote
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get all notes for current user (API)
app.get('/api/notes', verifyToken, async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({
      message: "Notes retrieved successfully",
      notes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get single note (API)
app.get('/api/notes/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findOne({ _id: id, userId: req.userId });

    if (!note) {
      return res.status(404).json({
        error: "Note not found"
      });
    }

    res.json({ note });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Delete a note (API)
app.delete('/api/notes/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Note.findOneAndDelete({ _id: id, userId: req.userId });

    if (!result) {
      return res.status(404).json({
        error: "Note not found"
      });
    }

    res.json({
      message: "Note deleted successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Full update (API PUT)
app.put('/api/notes/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, fileName, fileData } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.userId },
      { title, content, fileName, fileData },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json({ 
      message: "Note updated successfully",
      note
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Partial update (API PATCH)
app.patch('/api/notes/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.json({
      message: "Note updated successfully",
      note
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ===== WEB NOTES ROUTES (Session-protected) =====

// Home page
app.get('/', isAuthenticated, (req, res) => {
  res.render('index', { userName: req.session.userName });
});

// Create a new note
app.post('/notes', isAuthenticated, async (req, res) => {
  try {
    const { title, content, fileName, fileData } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required"
      });
    }

    const newNote = new Note({
      title,
      content,
      fileName: fileName || null,
      fileData: fileData || null
    });

    await newNote.save();

    res.status(201).json({
      message: "Note added successfully",
      note: newNote
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get all notes
app.get('/get-notes', isAuthenticated, async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Delete a note
app.delete('/delete-notes/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Note.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({
        message: "Note not found"
      });
    }

    res.json({
      message: "Note deleted successfully"
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Full update (PUT)
app.put('/notes/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, fileName, fileData } = req.body;

    const note = await Note.findByIdAndUpdate(
      id,
      { title, content, fileName, fileData },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json({ 
      message: "Note fully updated (PUT)",
      note
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Partial update (PATCH)
app.patch('/notes/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const note = await Note.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json({
      message: "Note partially updated (PATCH)",
      note
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

