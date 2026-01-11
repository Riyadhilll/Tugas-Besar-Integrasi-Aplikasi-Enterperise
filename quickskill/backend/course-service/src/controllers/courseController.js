const pool = require('../config/database');

// Get all courses
exports.getAllCourses = async (req, res) => {
  try {
    const { category } = req.query;
    
    let query = `
      SELECT c.*, u.name as instructor_name, 
             COUNT(DISTINCT v.id) as video_count,
             COUNT(DISTINCT e.id) as student_count
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      LEFT JOIN videos v ON c.id = v.course_id
      LEFT JOIN enrollments e ON c.id = e.course_id
    `;
    
    const params = [];
    if (category) {
      query += ' WHERE c.category = $1';
      params.push(category);
    }
    
    query += ' GROUP BY c.id, u.name ORDER BY c.created_at DESC';
    
    const result = await pool.query(query, params);
    res.json({ courses: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get course by ID
exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const courseResult = await pool.query(
      `SELECT c.*, u.name as instructor_name
       FROM courses c
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    
    if (courseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    const videosResult = await pool.query(
      'SELECT * FROM videos WHERE course_id = $1 ORDER BY order_index',
      [id]
    );
    
    const course = courseResult.rows[0];
    course.videos = videosResult.rows;
    
    res.json({ course });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create course
exports.createCourse = async (req, res) => {
  try {
    const { title, description, category, thumbnail_url } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }
    
    if (req.user.role !== 'instructor') {
      return res.status(403).json({ error: 'Only instructors can create courses' });
    }
    
    const result = await pool.query(
      `INSERT INTO courses (title, description, instructor_id, category, thumbnail_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description, req.user.id, category, thumbnail_url]
    );
    
    res.status(201).json({ 
      message: 'Course created successfully',
      course: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update course
exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, thumbnail_url } = req.body;
    
    const courseCheck = await pool.query(
      'SELECT * FROM courses WHERE id = $1',
      [id]
    );
    
    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (courseCheck.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const result = await pool.query(
      `UPDATE courses 
       SET title = $1, description = $2, category = $3, thumbnail_url = $4
       WHERE id = $5
       RETURNING *`,
      [title, description, category, thumbnail_url, id]
    );
    
    res.json({ 
      message: 'Course updated successfully',
      course: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete course
exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    
    const courseCheck = await pool.query(
      'SELECT * FROM courses WHERE id = $1',
      [id]
    );
    
    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (courseCheck.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await pool.query('DELETE FROM courses WHERE id = $1', [id]);
    
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Add video to course
exports.addVideo = async (req, res) => {
  try {
    const { course_id, title, url, duration, order_index } = req.body;
    
    if (!course_id || !title || !url) {
      return res.status(400).json({ error: 'Course ID, title, and URL are required' });
    }
    
    const courseCheck = await pool.query(
      'SELECT * FROM courses WHERE id = $1',
      [course_id]
    );
    
    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    if (courseCheck.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const result = await pool.query(
      `INSERT INTO videos (course_id, title, url, duration, order_index)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [course_id, title, url, duration || 0, order_index || 0]
    );
    
    res.status(201).json({ 
      message: 'Video added successfully',
      video: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Enroll in course
exports.enrollCourse = async (req, res) => {
  try {
    const { course_id } = req.body;
    
    const courseCheck = await pool.query(
      'SELECT * FROM courses WHERE id = $1',
      [course_id]
    );
    
    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    const enrollCheck = await pool.query(
      'SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2',
      [req.user.id, course_id]
    );
    
    if (enrollCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Already enrolled' });
    }
    
    await pool.query(
      'INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2)',
      [req.user.id, course_id]
    );
    
    res.status(201).json({ message: 'Enrolled successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get enrolled courses
exports.getEnrolledCourses = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name as instructor_name,
              COUNT(DISTINCT v.id) as video_count,
              COUNT(DISTINCT p.id) FILTER (WHERE p.completed = true) as completed_videos
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN users u ON c.instructor_id = u.id
       LEFT JOIN videos v ON c.id = v.course_id
       LEFT JOIN progress p ON v.id = p.video_id AND p.user_id = $1
       WHERE e.user_id = $1
       GROUP BY c.id, u.name, e.enrolled_at
       ORDER BY e.enrolled_at DESC`,
      [req.user.id]
    );
    
    res.json({ courses: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark video as completed
exports.markVideoCompleted = async (req, res) => {
  try {
    const { video_id } = req.body;
    
    const videoCheck = await pool.query(
      'SELECT * FROM videos WHERE id = $1',
      [video_id]
    );
    
    if (videoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    await pool.query(
      `INSERT INTO progress (user_id, video_id, completed, completed_at)
       VALUES ($1, $2, true, NOW())
       ON CONFLICT (user_id, video_id)
       DO UPDATE SET completed = true, completed_at = NOW()`,
      [req.user.id, video_id]
    );
    
    res.json({ message: 'Progress saved' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user progress for a course
exports.getCourseProgress = async (req, res) => {
  try {
    const { course_id } = req.params;
    
    const result = await pool.query(
      `SELECT v.id, v.title, v.duration, 
              COALESCE(p.completed, false) as completed,
              p.score
       FROM videos v
       LEFT JOIN progress p ON v.id = p.video_id AND p.user_id = $1
       WHERE v.course_id = $2
       ORDER BY v.order_index`,
      [req.user.id, course_id]
    );
    
    res.json({ progress: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};