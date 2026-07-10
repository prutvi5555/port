import React, { useState, useEffect } from 'react';

function AdminDashboard({ token, onLogin, onLogout, username }) {
  // Login Form state
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'messages'
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);

  // Project Editor state (Add/Edit)
  const [editingProject, setEditingProject] = useState(null); // null means not editing/creating, {} or project object means editing
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    category: 'Full Stack',
    techStack: '',
    githubUrl: '',
    liveUrl: '',
    imageUrl: '',
    featured: false
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [savingProject, setSavingProject] = useState(false);

  // Expanded Message state
  const [expandedMessage, setExpandedMessage] = useState(null);

  // Fetch Projects and Messages if authenticated
  useEffect(() => {
    if (token) {
      fetchProjects();
      fetchMessages();
    }
  }, [token]);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('Failed to load projects');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProjects(false);
    }
  };

  const fetchMessages = async () => {
    setLoadingMessages(true);
    try {
      const res = await fetch('/api/messages', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load messages');
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Login handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });
      const data = await res.json();

      if (res.ok) {
        onLogin(data.token);
      } else {
        setLoginError(data.error || 'Authentication failed. Please check credentials.');
      }
    } catch (err) {
      console.error(err);
      setLoginError('Server connection error. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  // Project Editor handlers
  const handleOpenAddForm = () => {
    setEditingProject({ isNew: true });
    setProjectForm({
      title: '',
      description: '',
      category: 'Full Stack',
      techStack: '',
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
      featured: false
    });
    setFormError('');
    setFormSuccess('');
  };

  const handleOpenEditForm = (proj) => {
    setEditingProject(proj);
    setProjectForm({
      title: proj.title,
      description: proj.description,
      category: proj.category,
      techStack: proj.techStack,
      githubUrl: proj.githubUrl || '',
      liveUrl: proj.liveUrl || '',
      imageUrl: proj.imageUrl || '',
      featured: proj.featured || false
    });
    setFormError('');
    setFormSuccess('');
  };

  const handleProjectFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setSavingProject(true);

    if (!projectForm.title || !projectForm.description || !projectForm.category || !projectForm.techStack) {
      setFormError('Required fields: Title, Description, Category, Tech Stack.');
      setSavingProject(false);
      return;
    }

    const url = editingProject.isNew 
      ? '/api/projects' 
      : `/api/projects/${editingProject.id}`;
    const method = editingProject.isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(projectForm)
      });
      const data = await res.json();

      if (res.ok) {
        setFormSuccess(editingProject.isNew ? 'Project created successfully!' : 'Project updated successfully!');
        fetchProjects();
        setTimeout(() => setEditingProject(null), 1200);
      } else {
        setFormError(data.error || 'Failed to save project.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Network error. Failed to save.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== id));
      } else {
        alert('Failed to delete project');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Messages Actions
  const handleToggleRead = async (msg) => {
    try {
      const res = await fetch(`/api/messages/${msg.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ read: !msg.read })
      });

      if (res.ok) {
        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, read: !m.read } : m));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== id));
        if (expandedMessage && expandedMessage.id === id) {
          setExpandedMessage(null);
        }
      } else {
        alert('Failed to delete message.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Render Login View if not authenticated
  if (!token) {
    return (
      <div className="admin-login-container">
        <form className="admin-login-form glass-panel" onSubmit={handleLoginSubmit}>
          <div className="login-logo">
            <span className="text-gradient">Portfolio Admin</span>
          </div>
          <p className="login-subtitle">Please enter credentials to manage your portfolio workspace.</p>
          
          {loginError && <div className="form-alert alert-error">{loginError}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="login-username">Username</label>
            <input
              type="text"
              id="login-username"
              className="form-control"
              value={loginData.username}
              onChange={e => setLoginData(prev => ({ ...prev, username: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              type="password"
              id="login-password"
              className="form-control"
              value={loginData.password}
              onChange={e => setLoginData(prev => ({ ...prev, password: e.target.value }))}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loginLoading}
            style={{ width: '100%', marginTop: '10px' }}
          >
            {loginLoading ? 'Logging In...' : 'Log In'}
          </button>
        </form>
      </div>
    );
  }

  // Render Main Dashboard if authenticated
  return (
    <div className="admin-dashboard-view">
      <div className="admin-dashboard-header glass-panel">
        <div className="admin-user-info">
          <h3>Welcome back, <span className="text-gradient">{username || 'Admin'}</span></h3>
          <p>Portfolio Database Management Panel</p>
        </div>
        <div className="admin-actions">
          <button className="btn btn-secondary btn-sm" onClick={onLogout}>Logout</button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="admin-tabs">
        <button 
          className={`admin-tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => { setActiveTab('projects'); setEditingProject(null); }}
        >
          Projects Manager
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
          onClick={() => { setActiveTab('messages'); setEditingProject(null); }}
        >
          Messages Inbox ({messages.filter(m => !m.read).length} unread)
        </button>
      </div>

      {/* --- PROJECTS MANAGER VIEW --- */}
      {activeTab === 'projects' && (
        <div className="admin-tab-content">
          {!editingProject ? (
            <div>
              <div className="admin-action-row">
                <h3>Portfolio Projects</h3>
                <button className="btn btn-primary" onClick={handleOpenAddForm}>+ Add Project</button>
              </div>

              {loadingProjects ? (
                <div className="loading-spinner">Loading database projects...</div>
              ) : (
                <div className="admin-projects-list">
                  {projects.length === 0 ? (
                    <p style={{ color: 'var(--text-dark)' }}>No projects found in database.</p>
                  ) : (
                    projects.map(proj => (
                      <div key={proj.id} className="admin-project-item glass-panel">
                        <div className="admin-proj-img" style={{ backgroundImage: `url(${proj.imageUrl})` }}></div>
                        <div className="admin-proj-details">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h4>{proj.title}</h4>
                            <span className="tech-tag" style={{ fontSize: '0.75rem' }}>{proj.category}</span>
                            {proj.featured && <span className="featured-badge" style={{ position: 'static', padding: '2px 8px', fontSize: '0.7rem' }}>Featured</span>}
                          </div>
                          <p>{proj.description.substring(0, 100)}...</p>
                        </div>
                        <div className="admin-item-actions">
                          <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditForm(proj)}>Edit</button>
                          <button className="btn btn-secondary btn-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => handleDeleteProject(proj.id)}>Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            // ADD / EDIT PROJECT FORM
            <div className="project-editor-container glass-panel">
              <h3>{editingProject.isNew ? 'Create New Project' : `Edit: ${editingProject.title}`}</h3>
              
              {formError && <div className="form-alert alert-error">{formError}</div>}
              {formSuccess && <div className="form-alert alert-success">{formSuccess}</div>}

              <form onSubmit={handleProjectFormSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="title">Project Title *</label>
                    <input
                      type="text"
                      id="title"
                      className="form-control"
                      value={projectForm.title}
                      onChange={e => setProjectForm(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="category">Category *</label>
                    <select
                      id="category"
                      className="form-control"
                      value={projectForm.category}
                      onChange={e => setProjectForm(prev => ({ ...prev, category: e.target.value }))}
                      required
                    >
                      <option value="Frontend">Frontend</option>
                      <option value="Backend">Backend</option>
                      <option value="Full Stack">Full Stack</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label" htmlFor="techStack">Tech Stack (comma separated) *</label>
                    <input
                      type="text"
                      id="techStack"
                      className="form-control"
                      placeholder="React, Node.js, Express, PostgreSQL"
                      value={projectForm.techStack}
                      onChange={e => setProjectForm(prev => ({ ...prev, techStack: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label" htmlFor="description">Description *</label>
                    <textarea
                      id="description"
                      rows="4"
                      className="form-control"
                      value={projectForm.description}
                      onChange={e => setProjectForm(prev => ({ ...prev, description: e.target.value }))}
                      required
                    ></textarea>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="imageUrl">Image URL</label>
                    <input
                      type="text"
                      id="imageUrl"
                      className="form-control"
                      placeholder="https://images.unsplash.com/..."
                      value={projectForm.imageUrl}
                      onChange={e => setProjectForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="githubUrl">GitHub URL</label>
                    <input
                      type="text"
                      id="githubUrl"
                      className="form-control"
                      value={projectForm.githubUrl}
                      onChange={e => setProjectForm(prev => ({ ...prev, githubUrl: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="liveUrl">Live URL</label>
                    <input
                      type="text"
                      id="liveUrl"
                      className="form-control"
                      value={projectForm.liveUrl}
                      onChange={e => setProjectForm(prev => ({ ...prev, liveUrl: e.target.value }))}
                    />
                  </div>

                  <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px', paddingTop: '30px' }}>
                    <input
                      type="checkbox"
                      id="featured"
                      style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }}
                      checked={projectForm.featured}
                      onChange={e => setProjectForm(prev => ({ ...prev, featured: e.target.checked }))}
                    />
                    <label className="form-label" htmlFor="featured" style={{ margin: 0, cursor: 'pointer' }}>Feature on Home Page</label>
                  </div>
                </div>

                <div className="form-actions" style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                  <button type="submit" className="btn btn-primary" disabled={savingProject}>
                    {savingProject ? 'Saving...' : 'Save Project'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingProject(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* --- MESSAGES INBOX VIEW --- */}
      {activeTab === 'messages' && (
        <div className="admin-tab-content">
          <h3>Inbox Messages</h3>
          <div className="inbox-container">
            {loadingMessages ? (
              <div className="loading-spinner">Loading inbox messages...</div>
            ) : (
              <div className="inbox-grid">
                {/* Message list */}
                <div className="messages-list-panel">
                  {messages.length === 0 ? (
                    <p style={{ color: 'var(--text-dark)' }}>No messages received yet.</p>
                  ) : (
                    messages.map(msg => (
                      <div 
                        key={msg.id} 
                        className={`message-inbox-item glass-panel ${!msg.read ? 'unread' : ''} ${expandedMessage && expandedMessage.id === msg.id ? 'active' : ''}`}
                        onClick={() => setExpandedMessage(msg)}
                      >
                        <div className="msg-header">
                          <strong>{msg.name}</strong>
                          <span className="msg-date">{new Date(msg.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="msg-subject">{msg.subject}</div>
                        <div className="msg-snippet">{msg.message.substring(0, 60)}...</div>
                      </div>
                    ))
                  )}
                </div>

                {/* Message display panel */}
                <div className="message-detail-panel glass-panel">
                  {expandedMessage ? (
                    <div className="msg-detail-content">
                      <div className="msg-detail-header">
                        <div>
                          <h2>{expandedMessage.subject}</h2>
                          <div style={{ marginTop: '5px', color: 'var(--text-muted)' }}>
                            From: <strong>{expandedMessage.name}</strong> ({expandedMessage.email})
                          </div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginTop: '2px' }}>
                            Received: {new Date(expandedMessage.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="msg-actions">
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleToggleRead(expandedMessage)}
                          >
                            Mark {expandedMessage.read ? 'Unread' : 'Read'}
                          </button>
                          <button 
                            className="btn btn-secondary btn-sm"
                            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                            onClick={() => handleDeleteMessage(expandedMessage.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      
                      <div className="msg-body">
                        {expandedMessage.message}
                      </div>
                    </div>
                  ) : (
                    <div className="no-msg-selected">
                      <p>Select a message from the list to view details.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
