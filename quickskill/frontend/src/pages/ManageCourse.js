import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function ManageCourse({ courseId, user, token, onNavigate, onLogout }) {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [videoForm, setVideoForm] = useState({
    title: '',
    url: '',
    duration: '',
    order_index: 0
  });
  const [quizForm, setQuizForm] = useState({
    video_id: '',
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A'
  });
  const [message, setMessage] = useState('');
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [showEditCourse, setShowEditCourse] = useState(false);
  const [editCourseForm, setEditCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    thumbnail_url: ''
  });

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`${API_URL}/api/courses/${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setCourse(data.course);
      setEditCourseForm({
        title: data.course.title,
        description: data.course.description,
        category: data.course.category,
        thumbnail_url: data.course.thumbnail_url || ''
      });
    } catch (err) {
      setMessage('Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVideo = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/api/courses/videos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...videoForm,
          course_id: courseId
        })
      });

      if (response.ok) {
        setMessage('✅ Video added successfully!');
        setVideoForm({ title: '', url: '', duration: '', order_index: 0 });
        setShowVideoForm(false);
        fetchCourse();
      } else {
        const data = await response.json();
        setMessage(data.error || 'Failed to add video');
      }
    } catch (err) {
      setMessage('Failed to add video');
    }
  };

  const handleAddQuiz = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/api/quizzes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(quizForm)
      });

      if (response.ok) {
        setMessage('✅ Quiz added successfully!');
        setQuizForm({
          video_id: '',
          question: '',
          option_a: '',
          option_b: '',
          option_c: '',
          option_d: '',
          correct_answer: 'A'
        });
        setShowQuizForm(false);
      } else {
        const data = await response.json();
        setMessage(data.error || 'Failed to add quiz');
      }
    } catch (err) {
      setMessage('Failed to add quiz');
    }
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/api/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editCourseForm)
      });

      if (response.ok) {
        setMessage('✅ Course updated successfully!');
        setShowEditCourse(false);
        fetchCourse();
      } else {
        const data = await response.json();
        setMessage(data.error || 'Failed to update course');
      }
    } catch (err) {
      setMessage('Failed to update course');
    }
  };

  const handleDeleteCourse = async () => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Course deleted successfully');
        onNavigate('courses');
      } else {
        const data = await response.json();
        setMessage(data.error || 'Failed to delete course');
      }
    } catch (err) {
      setMessage('Failed to delete course');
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
          <button onClick={() => onNavigate('courses')} className="nav-link">Courses</button>
          <button onClick={onLogout} className="btn btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="container">
        <button onClick={() => onNavigate('courses')} className="btn btn-secondary" style={{marginBottom: '20px'}}>
          ← Back
        </button>

        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
          <div>
            <h1 style={{marginBottom: '8px'}}>Manage: {course.title}</h1>
            <p style={{color: '#6b7280', marginBottom: '0'}}>{course.description}</p>
          </div>
          <div style={{display: 'flex', gap: '12px'}}>
            <button onClick={() => setShowEditCourse(!showEditCourse)} className="btn btn-secondary">
              ✏️ Edit Course
            </button>
            <button onClick={handleDeleteCourse} className="btn btn-danger">
              🗑️ Delete Course
            </button>
          </div>
        </div>

        {message && <div className={message.includes('✅') ? 'success' : 'error'} style={{marginBottom: '20px'}}>{message}</div>}

        {/* Edit Course Form */}
        {showEditCourse && (
          <div className="card" style={{marginBottom: '24px'}}>
            <h2 style={{marginBottom: '20px'}}>Edit Course Details</h2>
            <form onSubmit={handleUpdateCourse}>
              <div className="input-group">
                <label>Course Title</label>
                <input
                  type="text"
                  value={editCourseForm.title}
                  onChange={(e) => setEditCourseForm({...editCourseForm, title: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Description</label>
                <textarea
                  value={editCourseForm.description}
                  onChange={(e) => setEditCourseForm({...editCourseForm, description: e.target.value})}
                  rows="4"
                  required
                />
              </div>

              <div className="input-group">
                <label>Category</label>
                <input
                  type="text"
                  value={editCourseForm.category}
                  onChange={(e) => setEditCourseForm({...editCourseForm, category: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Thumbnail URL</label>
                <input
                  type="url"
                  value={editCourseForm.thumbnail_url}
                  onChange={(e) => setEditCourseForm({...editCourseForm, thumbnail_url: e.target.value})}
                />
              </div>

              <div style={{display: 'flex', gap: '12px'}}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" onClick={() => setShowEditCourse(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Videos Section */}
        <div className="card">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
            <h2>Videos ({course.videos?.length || 0})</h2>
            <button onClick={() => setShowVideoForm(!showVideoForm)} className="btn btn-primary">
              {showVideoForm ? 'Cancel' : '+ Add Video'}
            </button>
          </div>

          {showVideoForm && (
            <form onSubmit={handleAddVideo} style={{marginBottom: '24px', padding: '20px', background: '#f9fafb', borderRadius: '8px'}}>
              <h3 style={{marginBottom: '16px'}}>Add New Video</h3>
              
              <div className="input-group">
                <label>Video Title</label>
                <input
                  type="text"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({...videoForm, title: e.target.value})}
                  placeholder="e.g., Introduction to React Hooks"
                  required
                />
              </div>

              <div className="input-group">
                <label>Video URL (YouTube/Vimeo embed)</label>
                <input
                  type="url"
                  value={videoForm.url}
                  onChange={(e) => setVideoForm({...videoForm, url: e.target.value})}
                  placeholder="https://www.youtube.com/embed/xxxxx"
                  required
                />
                <small style={{color: '#6b7280', display: 'block', marginTop: '4px'}}>
                  YouTube: https://www.youtube.com/embed/VIDEO_ID<br/>
                  Vimeo: https://player.vimeo.com/video/VIDEO_ID
                </small>
              </div>

              <div className="input-group">
                <label>Duration (minutes)</label>
                <input
                  type="number"
                  value={videoForm.duration}
                  onChange={(e) => setVideoForm({...videoForm, duration: e.target.value})}
                  placeholder="10"
                  min="1"
                  max="30"
                />
              </div>

              <div className="input-group">
                <label>Bagian</label>
                <input
                  type="number"
                  value={videoForm.order_index}
                  onChange={(e) => setVideoForm({...videoForm, order_index: e.target.value})}
                  placeholder="0"
                  min="0"
                />
              </div>

              <button type="submit" className="btn btn-primary">Add Video</button>
            </form>
          )}

          {/* Video List */}
          {course.videos && course.videos.length > 0 ? (
            course.videos.map((video, index) => (
              <div key={video.id} className="card" style={{marginBottom: '12px'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                  <div style={{flex: 1}}>
                    <h4>{index + 1}. {video.title}</h4>
                    <p style={{color: '#6b7280', fontSize: '14px', marginTop: '4px'}}>
                      Duration: {video.duration} min | Bagian {video.order_index}
                    </p>
                    <a href={video.url} target="_blank" rel="noopener noreferrer" style={{color: '#667eea', fontSize: '14px'}}>
                      View Video →
                    </a>
                  </div>
                  <button 
                    onClick={() => {
                      setQuizForm({...quizForm, video_id: video.id});
                      setShowQuizForm(true);
                    }}
                    className="btn btn-secondary"
                    style={{marginLeft: '12px'}}
                  >
                    Add Quiz
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p style={{color: '#6b7280', textAlign: 'center', padding: '20px'}}>No videos yet. Add your first video!</p>
          )}
        </div>

        {/* Quiz Form */}
        {showQuizForm && (
          <div className="card" style={{marginTop: '24px'}}>
            <h2 style={{marginBottom: '20px'}}>Add Quiz for Video</h2>
            <form onSubmit={handleAddQuiz}>
              <div className="input-group">
                <label>Question</label>
                <textarea
                  value={quizForm.question}
                  onChange={(e) => setQuizForm({...quizForm, question: e.target.value})}
                  placeholder="What is React?"
                  rows="3"
                  required
                />
              </div>

              <div className="input-group">
                <label>Option A</label>
                <input
                  type="text"
                  value={quizForm.option_a}
                  onChange={(e) => setQuizForm({...quizForm, option_a: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Option B</label>
                <input
                  type="text"
                  value={quizForm.option_b}
                  onChange={(e) => setQuizForm({...quizForm, option_b: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Option C</label>
                <input
                  type="text"
                  value={quizForm.option_c}
                  onChange={(e) => setQuizForm({...quizForm, option_c: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Option D</label>
                <input
                  type="text"
                  value={quizForm.option_d}
                  onChange={(e) => setQuizForm({...quizForm, option_d: e.target.value})}
                  required
                />
              </div>

              <div className="input-group">
                <label>Correct Answer</label>
                <select
                  value={quizForm.correct_answer}
                  onChange={(e) => setQuizForm({...quizForm, correct_answer: e.target.value})}
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              <div style={{display: 'flex', gap: '12px'}}>
                <button type="submit" className="btn btn-primary">Add Quiz</button>
                <button type="button" onClick={() => setShowQuizForm(false)} className="btn btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageCourse;