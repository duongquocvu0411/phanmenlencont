require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Swagger
const { swaggerUi, specs } = require('./swagger');
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// Routes
const contRoutes = require('./routes/cont.routes');
const  ExportItems = require('./routes/exportitem.routes');
const  contLoadRoutes = require('./routes/contload.routes');
app.use('/api/conts', contRoutes);
app.use('/api/exportitems',ExportItems);
app.use('/api/conts',contLoadRoutes);

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: 'NOT_FOUND' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = err.message || 'SERVER_ERROR';
  res.status(status).json({ success: false, message });
});

module.exports = app;
