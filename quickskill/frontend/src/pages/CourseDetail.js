import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function CourseDetail({ courseId, user, token, onNavigate, onLogout }) {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCourseDetail();
  }, [courseId]);

  const fetchCourseDetail = async () => {
  try {
    const response = await fetch(`${API_URL}/api/courses/${courseId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    setCourse(data.course);
    
    // Check if already enrolled
    if (user.role === 'student') {
      const enrollResponse = await fetch(`${API_URL}/api/courses/enrolled/my`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const enrollData = await enrollResponse.json();
      const enrolled = enrollData.courses?.some(c => c.id === parseInt(courseId));
      setIsEnrolled(enrolled);
    }
  } catch (err) {
    setMessage('Failed to load course');
  } finally {
    setLoading(false);
  }
};

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const response = await fetch(`${API_URL}/api/courses/enroll`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ course_id: courseId })
      });
      
      if (response.ok) {
        setMessage('✅ Enrolled successfully!');
        setTimeout(() => onNavigate('video-player', courseId), 1500);
      } else {
        const data = await response.json();
        setMessage(data.error || 'Enrollment failed');
      }
    } catch (err) {
      setMessage('Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!course) return <div className="error">Course not found</div>;

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-brand">QuickSkill</div>
        <div className="nav-links">
          <button onClick={() => onNavigate('dashboard')} className="nav-link">Dashboard</button>
          <button onClick={() => onNavigate('courses')} className="nav-link">Browse Courses</button>
          <button onClick={onLogout} className="btn btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="container">
        <button onClick={() => onNavigate('courses')} className="btn btn-secondary" style={{marginBottom: '20px'}}>
          ← Back to Courses
        </button>

        <div className="card">
          <img src={course.thumbnail_url || 'https://via.placeholder.com/800x400'} 
               alt={course.title} 
               style={{width: '100%', height: '300px', objectFit: 'cover', borderRadius: '12px', marginBottom: '24px'}} />
          
          <h1>{course.title}</h1>
          <p style={{color: '#6b7280', marginBottom: '8px'}}>By {course.instructor_name}</p>
          <p style={{marginBottom: '24px'}}>{course.description}</p>

          {user.role === 'student' && (
          <div>
            {message && <div className={message.includes('✅') ? 'success' : 'error'}>{message}</div>}
            
            {isEnrolled ? (
              <button onClick={() => onNavigate('video-player', courseId)} className="btn btn-primary">
                Start Learning →
              </button>
            ) : (
              <button onClick={handleEnroll} className="btn btn-primary" disabled={enrolling}>
                {enrolling ? 'Enrolling...' : 'Enroll in Course'}
              </button>
            )}
          </div>
        )}
          <h2 style={{marginTop: '40px', marginBottom: '20px'}}>Course Content</h2>
          {course.videos && course.videos.length > 0 ? (
            <div>
              {course.videos.map((video, index) => (
                <div key={video.id} className="card" style={{marginBottom: '12px'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                    <div style={{fontSize: '24px'}}>📹</div>
                    <div style={{flex: 1}}>
                      <h4>{index + 1}. {video.title}</h4>
                      <p style={{color: '#6b7280', fontSize: '14px'}}>{video.duration} minutes</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{color: '#6b7280'}}>No videos yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseDetail;