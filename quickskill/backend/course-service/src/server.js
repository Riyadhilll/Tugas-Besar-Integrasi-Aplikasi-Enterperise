const express = require('express');
const cors = require('cors');
require('dotenv').config();

const courseRoutes = require('./routes/courseRoutes');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.use('/api/courses', courseRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Course Service is running' });
});

app.listen(PORT, () => {
  console.log(`Course Service running on port ${PORT}`);
});