const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  text: String,
  sentAt: { type: Date, default: Date.now },
  read: { type: Boolean, default: false },
});

module.exports = mongoose.model('Message', messageSchema);
