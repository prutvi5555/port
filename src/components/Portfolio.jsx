import React, { useState, useEffect } from 'react';

function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  // Contact Form State
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [formStatus, setFormStatus] = useState({ type: '', text: '' }); // type: 'success' | 'error'
  const [submitting, setSubmitting] = useState(false);

  // Fetch Projects from API
  useEffect(() => {
    fetch('/api/projects')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch projects');
        return res.json();
      })
      .then(data => {
        setProjects(data);
        setFilteredProjects(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching projects:', err);
        setLoading(false);
      });
  }, []);

  // Filter projects by category
  useEffect(() => {
    if (activeCategory === 'All') {
      setFilteredProjects(projects);
    } else {
      setFilteredProjects(projects.filter(p => p.category === activeCategory));
    }
  }, [activeCategory, projects]);

  const categories = ['All', 'Frontend', 'Backend', 'Full Stack'];

  // Handle Contact Form Submit
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus({ type: '', text: '' });

    // Client-side validation
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setFormStatus({ type: 'error', text: 'Please fill out all fields.' });
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok) {
        setFormStatus({ type: 'success', text: 'Thank you! Your message has been sent successfully.' });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setFormStatus({ type: 'error', text: data.error || 'Something went wrong. Please try again.' });
      }
    } catch (err) {
      console.error(err);
      setFormStatus({ type: 'error', text: 'Network error. Please try again later.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="portfolio-view">
      {/* --- HERO SECTION --- */}
      <section id="hero" className="hero-section">
        <div className="hero-content">
          <div className="hero-tag">Welcome to my universe</div>
          <h1 className="hero-title">
            Hi, I'm <span className="text-gradient">Akash Shivapur</span>
          </h1>
          <p className="hero-subtitle">
            I am a student at SDM College of Engineering and Technology, Dharwad, and an aspiring Full-Stack Developer. I craft modern web applications leveraging clean frontend and backend design.
          </p>
          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary">Explore Work</a>
            <a href="#contact" className="btn btn-secondary">Get In Touch</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-cube">
            <div className="cube-face face-front">React</div>
            <div className="cube-face face-back">Express</div>
            <div className="cube-face face-left">Node.js</div>
            <div className="cube-face face-right">Sequelize</div>
            <div className="cube-face face-top">SQLite</div>
            <div className="cube-face face-bottom">REST APIs</div>
          </div>
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section id="about" className="section">
        <h2 className="section-title">About Me</h2>
        <div className="about-grid">
          <div className="about-bio glass-panel">
            <h3>Who I Am</h3>
            <p>
              My name is <strong>Akash Shivapur</strong>. I am currently studying at <strong>SDM College of Engineering and Technology, Dharwad</strong>. I am an aspiring developer with a deep love for building technology that makes a difference. With interest spanning both frontend aesthetics and backend architecture, I aim to bring full-stack projects to life from concept to deployment.
            </p>
            <p style={{ marginTop: '15px' }}>
              My focus is on learning and writing clean, maintainable code, building robust APIs, and implementing responsive, user-centric interfaces with seamless CSS design.
            </p>
            <div className="about-meta">
              <div className="meta-item">
                <strong>Location:</strong> Dharwad, India
              </div>
              <div className="meta-item">
                <strong>Experience:</strong> Student / Developer
              </div>
            </div>
          </div>

          <div className="about-skills glass-panel">
            <h3>Technical Expertise</h3>
            
            <div className="skills-category">
              <h4>Frontend</h4>
              <div className="skills-list">
                <span className="skill-badge">HTML5</span>
                <span className="skill-badge">CSS3 (Vanilla)</span>
                <span className="skill-badge">JavaScript (ES6+)</span>
                <span className="skill-badge">React.js</span>
                <span className="skill-badge">Vite</span>
                <span className="skill-badge">Responsive Design</span>
              </div>
            </div>

            <div className="skills-category">
              <h4>Backend & Database</h4>
              <div className="skills-list">
                <span className="skill-badge">Node.js</span>
                <span className="skill-badge">Express.js</span>
                <span className="skill-badge">RESTful APIs</span>
                <span className="skill-badge">Sequelize ORM</span>
                <span className="skill-badge">SQLite / PostgreSQL</span>
                <span className="skill-badge">JWT Authentication</span>
              </div>
            </div>

            <div className="skills-category">
              <h4>DevOps & Tools</h4>
              <div className="skills-list">
                <span className="skill-badge">Git & GitHub</span>
                <span className="skill-badge">NPM / YARN</span>
                <span className="skill-badge">Docker (Basics)</span>
                <span className="skill-badge">Postman</span>
                <span className="skill-badge">Render / Vercel</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- PROJECTS SECTION --- */}
      <section id="projects" className="section">
        <h2 className="section-title">Featured Projects</h2>
        
        {/* Filters */}
        <div className="project-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Project Grid */}
        {loading ? (
          <div className="loading-spinner">Loading projects...</div>
        ) : (
          <div className="projects-grid">
            {filteredProjects.map(project => (
              <div key={project.id} className="project-card glass-panel">
                <div className="project-card-image" style={{ backgroundImage: `url(${project.imageUrl})` }}>
                  {project.featured && <span className="featured-badge">Featured</span>}
                </div>
                <div className="project-card-content">
                  <span className="project-card-category">{project.category}</span>
                  <h3 className="project-card-title">{project.title}</h3>
                  <p className="project-card-desc">
                    {project.description.length > 120 
                      ? `${project.description.substring(0, 120)}...` 
                      : project.description}
                  </p>
                  
                  {/* Tech Badges */}
                  <div className="project-card-tech">
                    {project.techStack.split(',').map((tech, idx) => (
                      <span key={idx} className="tech-tag">{tech.trim()}</span>
                    ))}
                  </div>

                  <div className="project-card-actions">
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedProject(project)}
                    >
                      View Details
                    </button>
                    <div className="project-links">
                      {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" title="GitHub Repository">
                          <svg className="link-icon" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.11.82-.26.82-.577v-2.234c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22v3.293c0 .319.22.694.825.576C20.565 21.795 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
                          </svg>
                        </a>
                      )}
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" title="Live Preview">
                          <svg className="link-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <line x1="10" y1="14" x2="21" y2="3"></line>
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* --- PROJECT DETAIL MODAL --- */}
      {selectedProject && (
        <div className="modal-backdrop" onClick={() => setSelectedProject(null)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProject(null)}>&times;</button>
            <div className="modal-body">
              <div 
                className="modal-image" 
                style={{ backgroundImage: `url(${selectedProject.imageUrl})` }}
              ></div>
              <div className="modal-info">
                <span className="project-card-category">{selectedProject.category}</span>
                <h2>{selectedProject.title}</h2>
                
                <div style={{ margin: '15px 0' }}>
                  <strong>Tech Stack:</strong>
                  <div className="project-card-tech" style={{ marginTop: '8px' }}>
                    {selectedProject.techStack.split(',').map((tech, idx) => (
                      <span key={idx} className="tech-tag">{tech.trim()}</span>
                    ))}
                  </div>
                </div>

                <p className="modal-description">{selectedProject.description}</p>

                <div className="modal-actions" style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
                  {selectedProject.githubUrl && (
                    <a 
                      href={selectedProject.githubUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-secondary"
                    >
                      GitHub Repo
                    </a>
                  )}
                  {selectedProject.liveUrl && (
                    <a 
                      href={selectedProject.liveUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-accent"
                    >
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CONTACT SECTION --- */}
      <section id="contact" className="section">
        <h2 className="section-title">Get In Touch</h2>
        <div className="contact-container">
          <div className="contact-info glass-panel">
            <h3>Let's Collaborate</h3>
            <p>
              I am open to freelance opportunities, contract work, and full-time roles. If you have a project that needs a developer who cares about quality, let's talk.
            </p>
            <p style={{ marginTop: '15px' }}>
              Drop me a line through the form or reach out directly via my email.
            </p>
            <div className="contact-details">
              <div className="detail-item">
                <strong>Email:</strong> dev.antigravity@example.com
              </div>
              <div className="detail-item">
                <strong>LinkedIn:</strong> linkedin.com/in/dev-antigravity
              </div>
            </div>
          </div>

          <form className="contact-form glass-panel" onSubmit={handleContactSubmit}>
            <h3>Send Message</h3>
            
            {formStatus.text && (
              <div className={`form-alert alert-${formStatus.type}`}>
                {formStatus.text}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="name">Your Name</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                className="form-control"
                value={formData.subject}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="5"
                className="form-control"
                value={formData.message}
                onChange={handleInputChange}
                required
              ></textarea>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', marginTop: '10px' }}
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default Portfolio;
