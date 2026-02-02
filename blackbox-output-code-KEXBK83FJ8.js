const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Razorpay = require('razorpay');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

const User = require('./models/User');
const Paper = require('./models/Paper');
const Post = require('./models/Post');

// Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Middleware for auth
const auth = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ msg: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

// Routes
app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashedPassword });
  await user.save();
  res.json({ msg: 'User registered' });
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(400).json({ msg: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({ token, user });
});

app.post('/subscribe', auth, async (req, res) => {
  const options = {
    amount: 5000, // ₹50 in paisa
    currency: 'INR',
    receipt: `receipt_${Date.now()}`,
  };
  const order = await razorpay.orders.create(options);
  res.json(order);
});

app.post('/verify-payment', auth, async (req, res) => {
  // Verify payment signature (implement Razorpay verification logic)
  const user = await User.findById(req.user.id);
  user.role = 'premium';
  user.subscriptionEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  await user.save();
  res.json({ msg: 'Subscription activated' });
});

app.get('/papers', auth, async (req, res) => {
  const { category } = req.query;
  const user = await User.findById(req.user.id);
  let papers = await Paper.find(category ? { category } : {});
  if (user.role !== 'premium') papers = papers.filter(p => !p.isPremium);
  res.json(papers);
});

app.post('/papers', auth, async (req, res) => {
  const paper = new Paper({ ...req.body, uploadedBy: req.user.id });
  await paper.save();
  res.json(paper);
});

app.get('/posts', auth, async (req, res) => {
  const posts = await Post.find().populate('author', 'name');
  res.json(posts);
});

app.post('/posts', auth, async (req, res) => {
  const post = new Post({ ...req.body, author: req.user.id });
  await post.save();
  res.json(post);
});

// Networking: Find users with similar interests
app.get('/network', auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  const similarUsers = await User.find({ interests: { $in: user.interests }, _id: { $ne: user._id } });
  res.json(similarUsers);
});

app.listen(5000, () => console.log('Server running on port 5000'));