require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Volunteer = require('./models/Volunteer');
const Educator = require('./models/Educator');

const app = express();

// Middleware
app.use(
  cors({
    origin: ['http://localhost:5000', 'http://localhost:3000', 'http://127.0.0.1:5500', '*'],
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'MVP Volunteer & Educator API' });
});

// Registration endpoints
app.post('/api/volunteer/register', async (req, res, next) => {
  try {
    const { name, email, phone, city, qualification, experience } = req.body || {};

    if (!name || !email || !phone || !city || !qualification || !experience) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    const volunteer = await Volunteer.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city: city.trim(),
      qualification: qualification.trim(),
      experience: experience.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Volunteer registered successfully.',
      data: { id: volunteer._id },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A volunteer with this email or phone already exists.',
      });
    }
    return next(err);
  }
});

app.post('/api/educator/register', async (req, res, next) => {
  try {
    const { name, email, phone, city, qualification, experience } = req.body || {};

    if (!name || !email || !phone || !city || !qualification || !experience) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    const educator = await Educator.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city: city.trim(),
      qualification: qualification.trim(),
      experience: experience.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Educator registered successfully.',
      data: { id: educator._id },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An educator with this email or phone already exists.',
      });
    }
    return next(err);
  }
});

// 404 handler for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  // Basic logging; in production, hook this to a logger
  // console.error(err);

  const statusCode = err.status || 500;
  const message =
    err.message ||
    'An unexpected error occurred while processing your request. Please try again later.';

  res.status(statusCode).json({
    success: false,
    message,
  });
});

// Database connection & server start
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mvp_volunteer_portal';

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`MVP Volunteer API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const Volunteer = require('./models/Volunteer');
const Educator = require('./models/Educator');

const app = express();

// Middleware
app.use(
  cors({
    origin: '*',
  })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'MVP Volunteer API is running' });
});

// Helpers
const requiredFields = ['name', 'email', 'phone', 'city', 'qualification', 'experience'];

function validateBody(body) {
  const missing = requiredFields.filter((field) => !body[field] || String(body[field]).trim().length === 0);
  if (missing.length) {
    const error = new Error(`Missing required fields: ${missing.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
}

// Routes
app.post('/api/volunteer/register', async (req, res, next) => {
  try {
    validateBody(req.body);

    const payload = {
      ...req.body,
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      phone: String(req.body.phone).trim(),
      city: req.body.city.trim(),
      qualification: req.body.qualification.trim(),
      experience: req.body.experience.trim(),
    };

    const volunteer = await Volunteer.create(payload);

    res.status(201).json({
      success: true,
      message: 'Volunteer registered successfully',
      data: { id: volunteer._id },
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/educator/register', async (req, res, next) => {
  try {
    validateBody(req.body);

    const payload = {
      ...req.body,
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      phone: String(req.body.phone).trim(),
      city: req.body.city.trim(),
      qualification: req.body.qualification.trim(),
      experience: req.body.experience.trim(),
    };

    const educator = await Educator.create(payload);

    res.status(201).json({
      success: true,
      message: 'Science Educator registered successfully',
      data: { id: educator._id },
    });
  } catch (err) {
    next(err);
  }
});

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mvp_portal';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const volunteerRoutes = require('./routes/volunteer');
const educatorRoutes = require('./routes/educator');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mvp-portal';

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

app.use('/api/volunteer', volunteerRoutes);
app.use('/api/educator', educatorRoutes);

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
