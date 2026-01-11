import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function MyCourses({ user, token, onNavigate, onLogout }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const response = await fetch(`${API_URL}/api/courses/enrolled/my`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (err) {
      console.error(err);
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
          <button onClick={() => onNavigate('courses')} className="nav-link">Browse Courses</button>
          <button onClick={() => onNavigate('my-courses')} className="nav-link active">My Courses</button>
          <button onClick={onLogout} className="btn btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="container">
        <h1 style={{marginBottom: '24px'}}>My Enrolled Courses</h1>

        {loading && <div className="loading">Loading...</div>}

        <div className="grid">
          {courses.map(course => {
            const progress = course.video_count > 0 
              ? Math.round((course.completed_videos / course.video_count) * 100) 
              : 0;
            
            return (
              <div key={course.id} className="card">
                <h3>{course.title}</h3>
                <p style={{color: '#6b7280', fontSize: '14px', marginBottom: '12px'}}>
                  {course.instructor_name}
                </p>
                <div style={{marginBottom: '12px'}}>
                  <div style={{background: '#e5e7eb', height: '8px', borderRadius: '4px', overflow: 'hidden'}}>
                    <div style={{background: '#667eea', height: '100%', width: `${progress}%`, transition: 'width 0.3s'}}></div>
                  </div>
                  <p style={{fontSize: '14px', color: '#6b7280', marginTop: '8px'}}>
                    {course.completed_videos || 0} / {course.video_count || 0} videos completed
                  </p>
                </div>
                <button onClick={() => onNavigate('video-player', course.id)} className="btn btn-primary">
                  Continue Learning
                </button>
              </div>
            );
          })}
        </div>

        {courses.length === 0 && !loading && (
          <div style={{textAlign: 'center', padding: '40px'}}>
            <p style={{color: '#6b7280', marginBottom: '16px'}}>You haven't enrolled in any courses yet</p>
            <button onClick={() => onNavigate('courses')} className="btn btn-primary">
              Browse Courses
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyCourses;