/* ============================================================
   Crafted Aura — Product API
   ------------------------------------------------------------
   Five routes, one collection. Built to be boring on purpose:
   easy to read, easy to host for free, easy to hand off.

   GET    /api/products        (public   — storefront reads this)
   POST   /api/products        (owner only)
   PUT    /api/products/:id    (owner only)
   DELETE /api/products/:id    (owner only)

   "Owner only" = the request must send a header:
     x-admin-passcode: <ADMIN_PASSCODE>
   matching the ADMIN_PASSCODE env var below. Swap this for real
   login (email/password, JWT, etc.) before this becomes a
   business you depend on — a shared passcode is a fine start,
   not a permanent security model.
============================================================ */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' })); // generous enough for several compressed product photos per item

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'aura2026';

if (!MONGO_URI) {
  console.error('Missing MONGO_URI in .env — see README.md to set up a free MongoDB Atlas cluster.');
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, trim: true },
  images: { type: [String], default: [] }, // base64 data-URLs, in display order — [0] is the cover photo
  palette: { type: String, default: 'sunset' },
  charm: { type: String, default: '' },
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

function requireAdmin(req, res, next) {
  if (req.get('x-admin-passcode') !== ADMIN_PASSCODE) {
    return res.status(401).json({ error: 'Incorrect or missing passcode.' });
  }
  next();
}

// ---------- Public ----------
app.get('/api/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: 1 });
  res.json(products);
});

// ---------- Owner only ----------
app.post('/api/products', requireAdmin, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/products/:id', requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json({ ok: true });
});

app.get('/', (req, res) => res.send('Crafted Aura API is running.'));

app.listen(PORT, () => console.log(`Crafted Aura API listening on port ${PORT}`));
