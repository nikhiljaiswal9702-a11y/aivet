const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const sign = (u) =>
  jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ error: 'Name, email and a 6+ character password are required' });
    if (await User.findOne({ email }))
      return res.status(409).json({ error: 'Email already registered' });
    const user = await User.create({
      name, email, passwordHash: await bcrypt.hash(password, 10), role: 'owner',
    });
    res.status(201).json({ token: sign(user), user: { id: user._id, name, email, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: sign(user), user: { id: user._id, name: user.name, email, role: user.role } });
});

router.get('/me', protect, async (req, res) => {
  res.json(await User.findById(req.user.id).select('-passwordHash'));
});

module.exports = router;