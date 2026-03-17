const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve the frontend

// API Routes
app.use('/api', apiRoutes);

// General error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = require('./config/env').port;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
