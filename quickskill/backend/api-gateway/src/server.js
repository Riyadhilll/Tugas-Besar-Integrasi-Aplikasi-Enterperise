const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Service URLs
const USER_SERVICE = process.env.USER_SERVICE_URL || 'http://localhost:3001';
const COURSE_SERVICE = process.env.COURSE_SERVICE_URL || 'http://localhost:3002';
const QUIZ_SERVICE = process.env.QUIZ_SERVICE_URL || 'http://localhost:3003';

// Middleware
app.use(cors());
app.use(express.json());

// Proxy function
const proxyRequest = async (req, res, serviceUrl) => {
  try {
    const response = await axios({
      method: req.method,
      url: `${serviceUrl}${req.originalUrl}`,
      data: req.body,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization || ''
      }
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ error: 'Service unavailable' });
    }
  }
};

// User Service Routes
app.use('/api/users', (req, res) => proxyRequest(req, res, USER_SERVICE));

// Course Service Routes
app.use('/api/courses', (req, res) => proxyRequest(req, res, COURSE_SERVICE));

// Quiz Service Routes
app.use('/api/quizzes', (req, res) => proxyRequest(req, res, QUIZ_SERVICE));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'API Gateway is running',
    services: {
      user: USER_SERVICE,
      course: COURSE_SERVICE,
      quiz: QUIZ_SERVICE
    }
  });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});