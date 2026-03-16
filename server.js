const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();

// Import Routes
const enquiryRoutes = require('./routes/enquiryRoutes');
const followupRoutes = require('./routes/followupRoutes');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static Files
app.use(express.static(path.join(__dirname, 'public')));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.get('/', (req, res) => {
  res.render('dashboard');
});

app.use('/', enquiryRoutes);
app.use('/', followupRoutes);

// Cache Control
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
});

// Server Start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});