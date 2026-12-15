if (!process.env.VERCEL) {
  const dns = require('dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Connect to MongoDB before any other API route
app.use('/api', async (req, res, next) => {
  try { await connectDB(); next(); }
  catch (e) { res.status(500).json({ error: 'Database connection failed: ' + e.message }); }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/ai', require('./routes/ai'));

// Run a normal server locally, and export the app for Vercel
if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log('Server running on port ' + port));
}
module.exports = app;