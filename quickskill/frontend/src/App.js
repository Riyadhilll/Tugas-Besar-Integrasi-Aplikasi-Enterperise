import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import MyCourses from './pages/MyCourses';
import CreateCourse from './pages/CreateCourse';
import ManageCourse from './pages/ManageCourse';
import VideoPlayer from './pages/VideoPlayer';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentPage('login');
  };

  const navigateTo = (page, courseId = null) => {
    setCurrentPage(page);
    if (courseId) {
      setSelectedCourseId(courseId);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <Login onLogin={handleLogin} onNavigate={navigateTo} />;
      case 'register':
        return <Register onRegister={handleLogin} onNavigate={navigateTo} />;
      case 'dashboard':
        return <Dashboard user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      case 'courses':
        return <Courses user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      case 'course-detail':
        return <CourseDetail courseId={selectedCourseId} user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      case 'my-courses':
        return <MyCourses user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      case 'create-course':
        return <CreateCourse user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      case 'manage-course':
        return <ManageCourse courseId={selectedCourseId} user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      case 'video-player':
        return <VideoPlayer courseId={selectedCourseId} user={user} token={token} onNavigate={navigateTo} onLogout={handleLogout} />;
      default:
        return <Login onLogin={handleLogin} onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
}

export default App;