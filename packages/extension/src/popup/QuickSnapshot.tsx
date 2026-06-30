import React, { useState } from 'react';

export const QuickSnapshot: React.FC = () => {
  const [generating, setGenerating] = useState(false);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setSuccess(false);
    setSnapshot(null);
    
    try {
      // First, get the projects from storage
      const storageData = await chrome.storage.local.get('projects');
      const projects = storageData.projects || [];
      
      if (projects.length === 0) {
        setError('No projects found. Start using ChatGPT or Claude first!');
        setGenerating(false);
        return;
      }

      // Use the first project
      const projectName = projects[0];
      
      // Get events from local storage
      const eventResponse = await chrome.runtime.sendMessage({
        type: 'get-events',
        projectName: projectName,
      });
      
      if (!eventResponse || !eventResponse.success) {
        setError('No events found for this project');
        setGenerating(false);
        return;
      }

      // Generate snapshot
      const response = await chrome.runtime.sendMessage({
        type: 'generate-snapshot',
        projectId: projectName,
        events: eventResponse.events || [],
      });
      
      if (response && response.success) {
        setSnapshot(response.snapshot?.summary20 || 'Snapshot generated!');
        setSuccess(true);
        setTimeout(() => setSuccess(false), 5000);
      } else {
        setError(response?.error || 'Failed to generate snapshot');
      }
    } catch (err) {
      console.error('Failed to generate snapshot:', err);
      setError('Error generating snapshot: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div>
      <button
        className="btn btn-success btn-sm"
        onClick={handleGenerate}
        disabled={generating}
        style={{ marginBottom: 8 }}
      >
        {generating ? 'Generating...' : 'Generate Today\'s Snapshot'}
      </button>

      {error && (
        <div style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
          ❌ {error}
        </div>
      )}

      {success && (
        <div style={{ color: 'green', fontSize: 12, marginTop: 4 }}>
          ✅ Snapshot generated successfully!
        </div>
      )}

      {snapshot && (
        <div className="snapshot-preview" style={{ marginTop: 8 }}>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
            20-Second Summary
          </div>
          <div>{snapshot}</div>
        </div>
      )}
    </div>
  );
};