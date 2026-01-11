import React, { useState } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function CreateCourse({ user, token, onNavigate, onLogout }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    thumbnail_url: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${API_URL}/api/courses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('✅ Course created successfully!');
        setTimeout(() => onNavigate('courses'), 1500);
      } else {
        setMessage(data.error || 'Failed to create course');
      }
    } catch (err) {
      setMessage('Failed to create course');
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
          <button onClick={() => onNavigate('create-course')} className="nav-link active">Create Course</button>
          <button onClick={onLogout} className="btn btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="container">
        <h1 style={{marginBottom: '24px'}}>Create New Course</h1>

        <div className="card" style={{maxWidth: '600px'}}>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Course Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Introduction to React"
                required
              />
            </div>

            <div className="input-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what students will learn..."
                rows="4"
                required
              />
            </div>

            <div className="input-group">
              <label>Category</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g., Programming, Design, Business"
                required
              />
            </div>

            <div className="input-group">
              <label>Thumbnail URL (optional)</label>
              <input
                type="url"
                name="thumbnail_url"
                value={formData.thumbnail_url}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            {message && <div className={message.includes('✅') ? 'success' : 'error'}>{message}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Course'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateCourse;