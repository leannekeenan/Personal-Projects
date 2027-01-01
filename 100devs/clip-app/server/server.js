import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

const app = express();
app.use(express.json());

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

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
  app.listen(3000, () => console.log('Server on http://localhost:3000'));
} catch (error) {
  console.error('Could not connect:', error.message);
  process.exit(1);
}