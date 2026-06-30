import React, { useState } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import { CreateDecisionInput } from '../../types';

interface DecisionFormProps {
  onSubmit: (data: CreateDecisionInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const DecisionForm: React.FC<DecisionFormProps> = ({ onSubmit, onCancel, loading = false }) => {
  const [formData, setFormData] = useState<CreateDecisionInput>({
    decision: '',
    reason: '',
    alternatives: [],
    confidence: 0.5,
    context: '',
  });

  const [alternativesInput, setAlternativesInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.decision.trim()) {
      alert('Decision is required');
      return;
    }
    if (!formData.reason.trim()) {
      alert('Reason is required');
      return;
    }
    await onSubmit(formData);
  };

  const handleAddAlternative = () => {
    if (alternativesInput.trim()) {
      setFormData({
        ...formData,
        alternatives: [...(formData.alternatives || []), alternativesInput.trim()],
      });
      setAlternativesInput('');
    }
  };

  const handleRemoveAlternative = (index: number) => {
    setFormData({
      ...formData,
      alternatives: (formData.alternatives || []).filter((_, i) => i !== index),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Decision"
        placeholder="What decision was made?"
        value={formData.decision}
        onChange={(e) => setFormData({ ...formData, decision: e.target.value })}
        required
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Reason
        </label>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Why was this decision made?"
          rows={3}
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Alternatives Considered
        </label>
        <div className="flex gap-2">
          <Input
            placeholder="Enter alternative..."
            value={alternativesInput}
            onChange={(e) => setAlternativesInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddAlternative();
              }
            }}
          />
          <Button type="button" variant="secondary" size="sm" onClick={handleAddAlternative}>
            Add
          </Button>
        </div>
        {formData.alternatives && formData.alternatives.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.alternatives.map((alt, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
              >
                {alt}
                <button
                  type="button"
                  onClick={() => handleRemoveAlternative(i)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Confidence: {Math.round((formData.confidence || 0.5) * 100)}%
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={formData.confidence || 0.5}
          onChange={(e) =>
            setFormData({ ...formData, confidence: parseFloat(e.target.value) })
          }
          className="w-full"
        />
      </div>

      <Input
        label="Context (optional)"
        placeholder="Additional context about this decision"
        value={formData.context || ''}
        onChange={(e) => setFormData({ ...formData, context: e.target.value })}
      />

      <div className="flex gap-3 pt-4">
        <Button type="submit" loading={loading}>
          Add Decision
        </Button>
        <Button variant="ghost" onClick={onCancel} type="button">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default DecisionForm;