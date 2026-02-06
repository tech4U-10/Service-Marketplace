'use strict';
require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));
app.use(morgan('dev'));

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/proconnect';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

// Service schema and model
const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3 },
  description: { type: String, required: true, trim: true, minlength: 5 },
  price: { type: Number, required: true, min: 0 },
  createdAt: { type: Date, default: Date.now }
});
const Service = mongoose.model('Service', serviceSchema);

// Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.get('/api/services', async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 }).lean();
    res.json(services);
  } catch (err) {
    console.error('GET /api/services error:', err);
    res.status(500).json({ message: 'Failed to fetch services. Please try again later.' });
  }
});

app.post('/api/services', async (req, res) => {
  try {
    const { title, description, price } = req.body;
    if (!title || typeof title !== 'string' || title.trim().length < 3) return res.status(400).json({ message: 'Title is required (min 3 characters).' });
    if (!description || typeof description !== 'string' || description.trim().length < 5) return res.status(400).json({ message: 'Description is required (min 5 characters).' });
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) return res.status(400).json({ message: 'Price must be a non-negative number.' });

    const newService = new Service({ title: title.trim(), description: description.trim(), price: parsedPrice });
    const saved = await newService.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('POST /api/services error:', err);
    res.status(500).json({ message: 'Failed to add service. Please try again.' });
  }
});

app.delete('/api/services/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid service ID.' });
    const deleted = await Service.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Service not found.' });
    res.json({ message: 'Service deleted successfully.', id: deleted._id });
  } catch (err) {
    console.error('DELETE /api/services/:id error:', err);
    res.status(500).json({ message: 'Failed to delete service. Please try again.' });
  }
});

// Serve frontend in production (assumes frontend build output is in ../frontend/dist)
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(__dirname, '..', 'frontend', 'dist');
  app.use(express.static(frontendPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// Fallback
app.use((req, res) => res.status(404).json({ message: 'Endpoint not found.' }));

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

process.on('SIGINT', () => {
  console.info('SIGINT received. Shutting down.');
  server.close(() => {
    mongoose.connection.close(false, () => {
      console.log('Mongo connection closed.');
      process.exit(0);
    });
  });
});
