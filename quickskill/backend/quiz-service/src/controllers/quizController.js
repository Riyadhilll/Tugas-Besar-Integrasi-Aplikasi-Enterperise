const pool = require('../config/database');

// Create quiz
exports.createQuiz = async (req, res) => {
  try {
    const { video_id, question, option_a, option_b, option_c, option_d, correct_answer } = req.body;
    
    if (!video_id || !question || !option_a || !option_b || !option_c || !option_d || !correct_answer) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (!['A', 'B', 'C', 'D'].includes(correct_answer)) {
      return res.status(400).json({ error: 'Correct answer must be A, B, C, or D' });
    }
    
    // Check if user is instructor and owns the video's course
    const videoCheck = await pool.query(
      `SELECT c.instructor_id FROM videos v
       JOIN courses c ON v.course_id = c.id
       WHERE v.id = $1`,
      [video_id]
    );
    
    if (videoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    if (videoCheck.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const result = await pool.query(
      `INSERT INTO quizzes (video_id, question, option_a, option_b, option_c, option_d, correct_answer)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [video_id, question, option_a, option_b, option_c, option_d, correct_answer]
    );
    
    res.status(201).json({ 
      message: 'Quiz created successfully',
      quiz: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get quizzes for a video
exports.getQuizzesByVideo = async (req, res) => {
  try {
    const { video_id } = req.params;
    
    const result = await pool.query(
      `SELECT id, video_id, question, option_a, option_b, option_c, option_d, created_at
       FROM quizzes
       WHERE video_id = $1`,
      [video_id]
    );
    
    res.json({ quizzes: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Submit quiz answer
exports.submitQuiz = async (req, res) => {
  try {
    const { quiz_id, answer, video_id } = req.body;
    
    if (!quiz_id || !answer || !video_id) {
      return res.status(400).json({ error: 'Quiz ID, answer, and video ID are required' });
    }
    
    if (!['A', 'B', 'C', 'D'].includes(answer)) {
      return res.status(400).json({ error: 'Answer must be A, B, C, or D' });
    }
    
    const quizResult = await pool.query(
      'SELECT * FROM quizzes WHERE id = $1',
      [quiz_id]
    );
    
    if (quizResult.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    const quiz = quizResult.rows[0];
    const isCorrect = quiz.correct_answer === answer;
    const score = isCorrect ? 100 : 0;
    
    // Update progress with score
    await pool.query(
      `INSERT INTO progress (user_id, video_id, completed, score, completed_at)
       VALUES ($1, $2, true, $3, NOW())
       ON CONFLICT (user_id, video_id)
       DO UPDATE SET score = $3, completed = true, completed_at = NOW()`,
      [req.user.id, video_id, score]
    );
    
    res.json({ 
      correct: isCorrect,
      correct_answer: quiz.correct_answer,
      score: score,
      message: isCorrect ? 'Correct answer!' : 'Wrong answer'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get quiz results for a user
exports.getUserQuizResults = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.id as video_id, v.title as video_title, 
              c.title as course_title, p.score, p.completed_at
       FROM progress p
       JOIN videos v ON p.video_id = v.id
       JOIN courses c ON v.course_id = c.id
       WHERE p.user_id = $1 AND p.score IS NOT NULL
       ORDER BY p.completed_at DESC`,
      [req.user.id]
    );
    
    res.json({ results: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update quiz
exports.updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { question, option_a, option_b, option_c, option_d, correct_answer } = req.body;
    
    // Check authorization
    const quizCheck = await pool.query(
      `SELECT c.instructor_id FROM quizzes q
       JOIN videos v ON q.video_id = v.id
       JOIN courses c ON v.course_id = c.id
       WHERE q.id = $1`,
      [id]
    );
    
    if (quizCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    if (quizCheck.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const result = await pool.query(
      `UPDATE quizzes 
       SET question = $1, option_a = $2, option_b = $3, option_c = $4, option_d = $5, correct_answer = $6
       WHERE id = $7
       RETURNING *`,
      [question, option_a, option_b, option_c, option_d, correct_answer, id]
    );
    
    res.json({ 
      message: 'Quiz updated successfully',
      quiz: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete quiz
exports.deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check authorization
    const quizCheck = await pool.query(
      `SELECT c.instructor_id FROM quizzes q
       JOIN videos v ON q.video_id = v.id
       JOIN courses c ON v.course_id = c.id
       WHERE q.id = $1`,
      [id]
    );
    
    if (quizCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    if (quizCheck.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await pool.query('DELETE FROM quizzes WHERE id = $1', [id]);
    
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};