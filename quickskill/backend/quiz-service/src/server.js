const express = require('express');
const cors = require('cors');
require('dotenv').config();

const quizRoutes = require('./routes/quizRoutes');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

app.use('/api/quizzes', quizRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Quiz Service is running' });
});

app.listen(PORT, () => {
  console.log(`Quiz Service running on port ${PORT}`);
});