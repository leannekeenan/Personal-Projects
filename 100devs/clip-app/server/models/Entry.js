import mongoose from 'mongoose';

const entrySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activity: {
    type: String,
    required: true,
    enum: ['Start Shift', 'Patrol', 'Meeting', 'Event', 'Training', 'Break', 'Lunch', 'Off'],
  },
  campus: { type: String, required: true },
  at: { type: Date, default: Date.now },
});

export default mongoose.model('Entry', entrySchema);