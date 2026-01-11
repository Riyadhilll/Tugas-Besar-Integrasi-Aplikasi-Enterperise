import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function Courses({ user, token, onNavigate, onLogout }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API_URL}/api/courses`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-brand">QuickSkill</div>
        <div className="nav-links">
          <button onClick={() => onNavigate('dashboard')} className="nav-link">Dashboard</button>
          <button onClick={() => onNavigate('courses')} className="nav-link active">Browse Courses</button>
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
        <h1 style={{marginBottom: '24px'}}>All Courses</h1>

        {loading && <div className="loading">Loading courses...</div>}
        {error && <div className="error">{error}</div>}

        <div className="grid">
  {courses.map(course => (
    <div key={course.id} className="card" style={{cursor: 'pointer'}} 
         onClick={() => onNavigate('course-detail', course.id)}>
      <img src={course.thumbnail_url || 'https://via.placeholder.com/400x200'} 
           alt={course.title} 
           style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '16px'}} />
      <h3>{course.title}</h3>
      <p style={{color: '#6b7280', fontSize: '14px', marginBottom: '12px'}}>
        {course.description?.substring(0, 100)}...
      </p>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#6b7280'}}>
        <span>👨‍🏫 {course.instructor_name}</span>
        <span>📹 {course.video_count || 0} videos</span>
      </div>
      
      {user.role === 'instructor' && course.instructor_id === user.id && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onNavigate('manage-course', course.id);
          }} 
          className="btn btn-primary" 
          style={{marginTop: '12px', width: '100%'}}
        >
          Manage Course
        </button>
      )}
    </div>
  ))}
</div>

        {courses.length === 0 && !loading && (
          <div style={{textAlign: 'center', padding: '40px', color: '#6b7280'}}>
            No courses available yet
          </div>
        )}
      </div>
    </div>
  );
}

export default Courses;