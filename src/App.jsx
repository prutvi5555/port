import React, { useState, useEffect } from 'react';
import Portfolio from './components/Portfolio.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

function App() {
  const [currentView, setCurrentView] = useState('portfolio'); // 'portfolio' | 'admin'
  const [token, setToken] = useState(localStorage.getItem('admin_token') || null);
  const [adminUsername, setAdminUsername] = useState('');

  useEffect(() => {
    // Check if token is valid
    if (token) {
      fetch('/api/auth/verify', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Invalid token');
        })
        .then(data => {
          setAdminUsername(data.username);
        })
        .catch(err => {
          console.error(err);
          handleLogout();
        });
    }
  }, [token]);

  const handleLogin = (newToken) => {
    localStorage.setItem('admin_token', newToken);
    setToken(newToken);
    setCurrentView('admin');
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
    setAdminUsername('');
    setCurrentView('portfolio');
  };

  return (
    <div className="app-container">
      {/* Background Orbs */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>

      {/* Navigation Header */}
      <nav className="navbar">
        <div className="nav-logo cursor-pointer" onClick={() => setCurrentView('portfolio')}>
          <span className="text-gradient">Portfolio</span>
        </div>
        
        {currentView === 'portfolio' ? (
          <ul className="nav-links">
            <li><a href="#hero" className="nav-link">Home</a></li>
            <li><a href="#about" className="nav-link">About</a></li>
            <li><a href="#projects" className="nav-link">Projects</a></li>
            <li><a href="#contact" className="nav-link">Contact</a></li>
          </ul>
        ) : (
          <div className="nav-links">
            <span className="nav-link active">Admin Portal</span>
          </div>
        )}

        <div>
          {currentView === 'portfolio' ? (
            <button 
              className="nav-admin-btn"
              onClick={() => setCurrentView(token ? 'admin' : 'admin')} // Go to dashboard if token exists, else login is shown in Admin view
            >
              {token ? 'Dashboard' : 'Admin Login'}
            </button>
          ) : (
            <button 
              className="nav-admin-btn"
              onClick={() => setCurrentView('portfolio')}
            >
              Back to Site
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main style={{ paddingTop: '70px', minHeight: 'calc(100vh - 70px)' }}>
        {currentView === 'portfolio' ? (
          <Portfolio />
        ) : (
          <AdminDashboard 
            token={token} 
            onLogin={handleLogin} 
            onLogout={handleLogout} 
            username={adminUsername}
          />
        )}
      </main>

      {/* Simple Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '30px 20px',
        color: 'var(--text-dark)',
        fontSize: '0.9rem',
        borderTop: '1px solid var(--border-glass)',
        backgroundColor: 'var(--bg-darker)'
      }}>
        <p>&copy; {new Date().getFullYear()} Portfolio. Designed with Vanilla CSS.</p>
      </footer>
    </div>
  );
}

export default App;
