import React from 'react';
import { Decision } from '../../types';
import Card from '../common/Card';
import { formatDateTime } from '../../utils/formatters';
import { ArrowLeft, GitBranch, Clock} from 'lucide-react';

interface DecisionDetailProps {
  decision: Decision;
  onBack: () => void;
}

const DecisionDetail: React.FC<DecisionDetailProps> = ({ decision, onBack }) => {
  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to decisions
      </button>

      <Card>
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{decision.decision}</h2>
            <p className="text-gray-600 mt-2">{decision.reason}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Created</p>
                <p className="text-sm font-medium text-gray-700">
                  {formatDateTime(decision.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Project</p>
                <p className="text-sm font-medium text-gray-700">
                  {decision.project?.name || 'Unknown'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 text-gray-400 flex items-center justify-center">
                <span className="text-xs">%</span>
              </div>
              <div>
                <p className="text-xs text-gray-500">Confidence</p>
                <p className="text-sm font-medium text-gray-700">
                  {Math.round(decision.confidence * 100)}%
                </p>
              </div>
            </div>
          </div>

          {decision.alternatives && decision.alternatives.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Alternatives Considered</h3>
              <ul className="space-y-2">
                {decision.alternatives.map((alt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{alt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {decision.context && (
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Context</h3>
              <p className="text-gray-600">{decision.context}</p>
            </div>
          )}

          {decision.relatedTo && decision.relatedTo.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Related Tags</h3>
              <div className="flex flex-wrap gap-2">
                {decision.relatedTo.map((tag, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default DecisionDetail;