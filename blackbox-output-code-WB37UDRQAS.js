// models/User.js
const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['free', 'premium'], default: 'free' },
  interests: [String], // e.g., ['Cardiology', 'Neurology']
  subscriptionEnd: Date, // For premium expiry
});
module.exports = mongoose.model('User', userSchema);

// models/Paper.js
const paperSchema = new mongoose.Schema({
  title: String,
  author: String,
  category: String, // e.g., 'Cardiology'
  content: String, // Or file URL for uploads
  isPremium: { type: Boolean, default: false },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model('Paper', paperSchema);

// models/Post.js (for ideas/discussions)
const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: String,
  replies: [{ user: mongoose.Schema.Types.ObjectId, content: String, date: Date }],
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model('Post', postSchema);