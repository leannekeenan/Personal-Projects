import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import User from './models/User.js';
import Entry from './models/Entry.js';

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ database: mongoose.connection.readyState === 1 });
});

app.post('/api/signup', async (req, res) => {
  const { firstName, lastName, employeeId, email, password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ firstName, lastName, employeeId, email, passwordHash });
    res.status(201).json({ message: 'Account created.' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'That email or employee ID is already registered.' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Please fill in every field.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000,
  });
  res.json({ firstName: user.firstName, lastName: user.lastName, employeeId: user.employeeId });
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('token').json({ message: 'Logged out.' });
});

app.get('/api/me', async (req, res) => {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ error: 'Please log in.' });
    res.json({ firstName: user.firstName });
  } catch {
    res.status(401).json({ error: 'Please log in.' });
  }
});

function requireUser(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in.' });
  }
}

app.get('/api/entries', requireUser, async (req, res) => {
  // "today" holds recent history, newest first
  const today = await Entry.find({ user: req.userId }).sort({ at: -1 }).limit(100);
  res.json({ current: today[0]?.activity ?? 'Off', today });
});

app.post('/api/entries', requireUser, async (req, res) => {
  const { activity, campus } = req.body ?? {};
  try {
    await Entry.create({ user: req.userId, activity, campus });
    res.status(201).json({ message: 'Saved.' });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Could not save that entry.' });
  }
});

app.get('/api/hours', requireUser, async (req, res) => {
  const since = new Date(req.query.since);
  if (Number.isNaN(since.getTime())) return res.status(400).json({ error: 'Bad date.' });

  // the last tap before this period may still be running when it starts
  const before = await Entry.findOne({ user: req.userId, at: { $lt: since } }).sort({ at: -1 });
  const after = await Entry.find({ user: req.userId, at: { $gte: since } }).sort({ at: 1 });
  res.json(before ? [before, ...after] : after);
});

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
  app.listen(3000, () => console.log('Server on http://localhost:3000'));
} catch (error) {
  console.error('Could not connect:', error.message);
  process.exit(1);
}