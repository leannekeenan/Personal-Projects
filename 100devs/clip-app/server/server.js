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

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');
  app.listen(3000, () => console.log('Server on http://localhost:3000'));
} catch (error) {
  console.error('Could not connect:', error.message);
  process.exit(1);
}