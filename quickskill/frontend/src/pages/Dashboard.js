import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function Dashboard({ user, token, onNavigate, onLogout }) {
  const [stats, setStats] = useState({
    coursesCount: 0,
    videosCompleted: 0,
    averageScore: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      if (user.role === 'student') {
        // Fetch enrolled courses
        const coursesRes = await fetch(`${API_URL}/api/courses/enrolled/my`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const coursesData = await coursesRes.json();
        
        // Calculate completed videos
        const courses = coursesData.courses || [];
        const totalCompleted = courses.reduce((sum, course) => sum + (course.completed_videos || 0), 0);
        
        // Fetch quiz results for average score
        const quizRes = await fetch(`${API_URL}/api/quizzes/results`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const quizData = await quizRes.json();
        const results = quizData.results || [];
        const avgScore = results.length > 0 
          ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length)
          : 0;
        
        setStats({
          coursesCount: courses.length,
          videosCompleted: totalCompleted,
          averageScore: avgScore
        });
      } else {
        // Instructor - fetch created courses
        const coursesRes = await fetch(`${API_URL}/api/courses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const coursesData = await coursesRes.json();
        const myCourses = (coursesData.courses || []).filter(c => c.instructor_id === user.id);
        
        setStats({
          coursesCount: myCourses.length,
          videosCompleted: 0,
          averageScore: 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-brand">QuickSkill</div>
        <div className="nav-links">
          <button onClick={() => onNavigate('dashboard')} className="nav-link active">Dashboard</button>
          <button onClick={() => onNavigate('courses')} className="nav-link">Browse Courses</button>
          {user.role === 'student' && (
            <button onClick={() => onNavigate('my-courses')} className="nav-link">My Courses</button>
          )}
          {user.role === 'instructor' && (
            <button onClick={() => onNavigate('create-course')} className="nav-link">Create Course</button>
          )}
          <button onClick={onLogout} className="btn btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="container">
        <div className="welcome-section">
          <h1>Welcome back, {user.name}!</h1>
          <p>Role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{stats.coursesCount}</div>
            <div className="stat-label">
              {user.role === 'student' ? 'Courses Enrolled' : 'Courses Created'}
            </div>
          </div>

          {user.role === 'student' && (
            <>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-value">{stats.videosCompleted}</div>
                <div className="stat-label">Videos Completed</div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-value">{stats.averageScore}%</div>
                <div className="stat-label">Average Score</div>
              </div>
            </>
          )}

          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-value">{user.points || 0}</div>
            <div className="stat-label">Points Earned</div>
          </div>
        </div>

        <div className="action-section">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button onClick={() => onNavigate('courses')} className="action-btn">
              <span className="action-icon">🔍</span>
              <span>Browse Courses</span>
            </button>
            
            {user.role === 'student' && (
              <button onClick={() => onNavigate('my-courses')} className="action-btn">
                <span className="action-icon">📖</span>
                <span>Continue Learning</span>
              </button>
            )}
            
            {user.role === 'instructor' && (
              <button onClick={() => onNavigate('create-course')} className="action-btn">
                <span className="action-icon">➕</span>
                <span>Create New Course</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;