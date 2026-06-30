import React, { useState } from 'react';

interface ResumeProjectProps {
  projects: string[];
  loading: boolean;
}

export const ResumeProject: React.FC<ResumeProjectProps> = ({ projects, loading }) => {
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [context, setContext] = useState<string | null>(null);
  const [loadingContext, setLoadingContext] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResume = async () => {
    if (!selectedProject) return;
    setLoadingContext(true);
    setError(null);
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'get-project-context',
        projectId: selectedProject,
      });
      if (response && response.success) {
        setContext(response.context);
      } else {
        setError(response?.error || 'Failed to get context');
      }
    } catch (err) {
      console.error('Failed to get context:', err);
      setError('Error loading context');
    } finally {
      setLoadingContext(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading projects...</div>;
  }

  if (projects.length === 0) {
    return (
      <div className="empty-state">
        <p>No projects tracked yet.</p>
        <p style={{ fontSize: 12, marginTop: 4 }}>
          Start using ChatGPT or Claude to begin tracking.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <select
          className="input input-sm"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          style={{ flex: 1 }}
        >
          <option value="">Select project...</option>
          {projects.map((project) => (
            <option key={project} value={project}>
              {project}
            </option>
          ))}
        </select>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleResume}
          disabled={!selectedProject || loadingContext}
        >
          {loadingContext ? 'Loading...' : 'Resume'}
        </button>
      </div>

      {error && (
        <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
          ❌ {error}
        </div>
      )}

      {context && (
        <div className="snapshot-preview">
          <div dangerouslySetInnerHTML={{ __html: context }} />
        </div>
      )}
    </div>
  );
};