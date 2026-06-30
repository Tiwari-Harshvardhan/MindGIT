import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { ResumeProject } from './ResumeProject';
import { QuickSnapshot } from './QuickSnapshot';
import { IntentionInput } from './IntentionInput';
import './Popup.css';

const Popup: React.FC = () => {
  const [projects, setProjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

 const loadProjects = async () => {
  try {
    console.log('📊 Loading projects...');
    const response = await chrome.runtime.sendMessage({
      type: 'get-projects',
    });
    console.log('📊 Response from background:', response);
    
    if (response && response.success) {
      const projectNames = response.projects || [];
      console.log('📊 Project names:', projectNames);
      setProjects(projectNames);
    } else {
      // Fallback: try to get from storage
      const stored = await chrome.storage.local.get('projects');
      console.log('📊 Storage projects:', stored);
      if (stored.projects) {
        setProjects(stored.projects);
      }
    }
  } catch (error) {
    console.error('Failed to load projects:', error);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="popup-container">
      <header className="popup-header">
        <h1>🧠 MindGit</h1>
        <span className="version">v0.1.0</span>
      </header>

      <div className="popup-content">
        <section className="section">
          <h2>Resume Project</h2>
          <ResumeProject projects={projects} loading={loading} />
        </section>

        <section className="section">
          <h2>Quick Actions</h2>
          <QuickSnapshot />
        </section>

        <section className="section">
          <h2>Set Intention</h2>
          <IntentionInput />
        </section>
      </div>

      <footer className="popup-footer">
        <span className="status">Active</span>
        <span className="events-count">{projects.length} projects</span>
      </footer>
    </div>
  );
};

// Mount popup
const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(<Popup />);
}

export default Popup;