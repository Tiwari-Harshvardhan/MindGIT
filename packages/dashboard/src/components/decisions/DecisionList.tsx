import React, { useState } from 'react';
import { Decision } from '../../types';
import Card from '../common/Card';
import { formatDate, formatTimeAgo } from '../../utils/formatters';
import { ChevronDown, ChevronUp, GitBranch } from 'lucide-react';

interface DecisionListProps {
  decisions: Decision[];
  loading?: boolean;
  showProject?: boolean;
}

const DecisionList: React.FC<DecisionListProps> = ({
  decisions,
  loading = false,
  showProject = false,
}) => {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (decisions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No decisions yet</p>
        <p className="text-sm text-gray-400 mt-1">
          Decisions will appear here as you work on your projects.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {decisions.map((decision) => (
        <Card key={decision.id} className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {showProject && decision.project && (
                  <span className="text-xs px-2 py-1 bg-primary-50 text-primary-700 rounded-full">
                    {decision.project.name}
                  </span>
                )}
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <GitBranch className="w-3 h-3" />
                  {formatDate(decision.createdAt)}
                </span>
                <span className="text-xs text-gray-400">
                  {formatTimeAgo(decision.createdAt)}
                </span>
                {decision.confidence && (
                  <span className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
                    {Math.round(decision.confidence * 100)}% confident
                  </span>
                )}
              </div>
              <h4 className="font-semibold text-gray-900 mt-1">
                {decision.decision}
              </h4>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {decision.reason}
              </p>
            </div>
            <button
              onClick={() => setExpanded(expanded === decision.id ? null : decision.id)}
              className="text-gray-400 hover:text-gray-600 ml-4 flex-shrink-0"
            >
              {expanded === decision.id ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </button>
          </div>

          {expanded === decision.id && (
            <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
              {decision.alternatives && decision.alternatives.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Alternatives Considered</p>
                  <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                    {decision.alternatives.map((alt, i) => (
                      <li key={i}>{alt}</li>
                    ))}
                  </ul>
                </div>
              )}
              {decision.context && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Context</p>
                  <p className="text-sm text-gray-600 mt-1">{decision.context}</p>
                </div>
              )}
              {decision.relatedTo && decision.relatedTo.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Related To</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {decision.relatedTo.map((tag, i) => (
                      <span
                        key={i}
                        className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-xs text-gray-400">
                ID: {decision.id}
              </p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};

export default DecisionList;