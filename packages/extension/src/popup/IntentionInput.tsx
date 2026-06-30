import React, { useState } from 'react';

export const IntentionInput: React.FC = () => {
  const [intention, setIntention] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!intention.trim()) return;
    setSubmitting(true);
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'set-intention',
        payload: {
          projectId: 'current',
          content: intention.trim(),
        },
      });
      if (response.success) {
        setSuccess(true);
        setIntention('');
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Failed to set intention:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="intention-input-group">
        <input
          className="input input-sm"
          placeholder="What are you about to do?"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit();
          }}
          disabled={submitting}
        />
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSubmit}
          disabled={submitting || !intention.trim()}
        >
          {submitting ? 'Saving...' : 'Save'}
        </button>
      </div>
      {success && (
        <div style={{ fontSize: 12, color: '#22c55e', marginTop: 4 }}>
          ✓ Intention saved!
        </div>
      )}
    </div>
  );
};