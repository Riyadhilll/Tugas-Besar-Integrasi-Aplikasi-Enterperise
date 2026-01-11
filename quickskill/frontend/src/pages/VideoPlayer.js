import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function VideoPlayer({ courseId, user, token, onNavigate, onLogout }) {
  const [course, setCourse] = useState(null);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    fetchCourse();
    fetchProgress();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`${API_URL}/api/courses/${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setCourse(data.course);
      if (data.course.videos && data.course.videos.length > 0) {
        setCurrentVideo(data.course.videos[0]);
        fetchQuizzes(data.course.videos[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const response = await fetch(`${API_URL}/api/courses/progress/${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setProgress(data.progress || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuizzes = async (videoId) => {
    try {
      const response = await fetch(`${API_URL}/api/quizzes/video/${videoId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setQuizzes(data.quizzes || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVideoSelect = (video) => {
    setCurrentVideo(video);
    setShowQuiz(false);
    setQuizResult(null);
    setSelectedAnswer('');
    fetchQuizzes(video.id);
  };

  const handleCompleteVideo = async () => {
    try {
      await fetch(`${API_URL}/api/courses/progress`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ video_id: currentVideo.id })
      });
      
      if (quizzes.length > 0) {
        setShowQuiz(true);
      } else {
        alert('Video marked as completed!');
        fetchProgress();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    if (!selectedAnswer) {
      alert('Please select an answer');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/quizzes/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          quiz_id: quizzes[0].id,
          answer: selectedAnswer,
          video_id: currentVideo.id
        })
      });
      
      const data = await response.json();
      setQuizResult(data);
      fetchProgress();
    } catch (err) {
      console.error(err);
    }
  };

  const isVideoCompleted = (videoId) => {
    return progress.find(p => p.id === videoId)?.completed || false;
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!course) return <div className="error">Course not found</div>;

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="nav-brand">QuickSkill</div>
        <div className="nav-links">
          <button onClick={() => onNavigate('my-courses')} className="nav-link">← Back to My Courses</button>
          <button onClick={onLogout} className="btn btn-secondary">Logout</button>
        </div>
      </nav>

      <div className="container">
        <h1 style={{marginBottom: '8px'}}>{course.title}</h1>
        <p style={{color: '#6b7280', marginBottom: '24px'}}>by {course.instructor_name}</p>

        <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px'}}>
          {/* Video Player */}
          <div>
            {currentVideo ? (
              <div className="card">
                <h2>{currentVideo.title}</h2>
                <div style={{position: 'relative', paddingBottom: '56.25%', height: 0, marginTop: '16px', marginBottom: '16px', background: '#000', borderRadius: '8px'}}>
                  {currentVideo.url ? (
                    <iframe
                      src={currentVideo.url}
                      style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '8px', border: 'none'}}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      title={currentVideo.title}
                    />
                  ) : (
                    <div style={{position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#fff', textAlign: 'center'}}>
                      <p>Video URL not available</p>
                    </div>
                  )}
                </div>
                
                {!showQuiz && !isVideoCompleted(currentVideo.id) && (
                  <button onClick={handleCompleteVideo} className="btn btn-primary" style={{width: '100%'}}>
                    ✓ Mark as Complete {quizzes.length > 0 && '& Take Quiz'}
                  </button>
                )}

                {isVideoCompleted(currentVideo.id) && (
                  <div style={{padding: '16px', background: '#d1fae5', borderRadius: '8px', textAlign: 'center'}}>
                    ✅ Completed
                  </div>
                )}

                {/* Quiz Section */}
                {showQuiz && quizzes.length > 0 && !quizResult && (
                  <div style={{marginTop: '24px', padding: '24px', background: '#f9fafb', borderRadius: '8px'}}>
                    <h3 style={{marginBottom: '16px'}}>Quiz Time!</h3>
                    <form onSubmit={handleSubmitQuiz}>
                      <p style={{fontWeight: '600', marginBottom: '16px'}}>{quizzes[0].question}</p>
                      
                      {['A', 'B', 'C', 'D'].map(option => (
                        <label key={option} style={{display: 'block', marginBottom: '12px', cursor: 'pointer'}}>
                          <input
                            type="radio"
                            name="answer"
                            value={option}
                            checked={selectedAnswer === option}
                            onChange={(e) => setSelectedAnswer(e.target.value)}
                            style={{marginRight: '8px'}}
                          />
                          <span>{option}. {quizzes[0][`option_${option.toLowerCase()}`]}</span>
                        </label>
                      ))}

                      <button type="submit" className="btn btn-primary" style={{marginTop: '16px', width: '100%'}}>
                        Submit Answer
                      </button>
                    </form>
                  </div>
                )}

                {/* Quiz Result */}
                {quizResult && (
                  <div style={{
                    marginTop: '24px', 
                    padding: '24px', 
                    background: quizResult.correct ? '#d1fae5' : '#fee2e2', 
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    <h3 style={{marginBottom: '8px'}}>
                      {quizResult.correct ? '✅ Correct!' : '❌ Wrong Answer'}
                    </h3>
                    <p style={{marginBottom: '8px'}}>
                      Correct answer: <strong>{quizResult.correct_answer}</strong>
                    </p>
                    <p style={{fontSize: '24px', fontWeight: 'bold'}}>Score: {quizResult.score}</p>
                    <button 
                      onClick={() => {
                        setShowQuiz(false);
                        setQuizResult(null);
                        setSelectedAnswer('');
                      }}
                      className="btn btn-primary"
                      style={{marginTop: '16px'}}
                    >
                      Continue
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="card">
                <p style={{textAlign: 'center', color: '#6b7280', padding: '40px'}}>
                  No videos available yet
                </p>
              </div>
            )}
          </div>

          {/* Video List */}
          <div>
            <div className="card">
              <h3 style={{marginBottom: '16px'}}>Course Content</h3>
              {course.videos && course.videos.length > 0 ? (
                course.videos.map((video, index) => (
                  <div 
                    key={video.id}
                    onClick={() => handleVideoSelect(video)}
                    style={{
                      padding: '12px',
                      marginBottom: '8px',
                      background: currentVideo?.id === video.id ? '#eef2ff' : '#f9fafb',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: currentVideo?.id === video.id ? '2px solid #667eea' : '2px solid transparent',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                      {isVideoCompleted(video.id) ? (
                        <span style={{fontSize: '20px'}}>✅</span>
                      ) : (
                        <span style={{fontSize: '20px'}}>📹</span>
                      )}
                      <div style={{flex: 1}}>
                        <div style={{fontWeight: '600', fontSize: '14px'}}>
                          {index + 1}. {video.title}
                        </div>
                        <div style={{fontSize: '12px', color: '#6b7280', marginTop: '4px'}}>
                          {video.duration} min
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{color: '#6b7280', fontSize: '14px'}}>No videos yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;