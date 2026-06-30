import React, { useState } from 'react';
import { Snapshot } from '../../types';
import Card from '../common/Card';
import { formatDateTime } from '../../utils/formatters';
import { Clock, ChevronDown, ChevronUp, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

interface SnapshotViewerProps {
  snapshot: Snapshot;
}

const SnapshotViewer: React.FC<SnapshotViewerProps> = ({ snapshot }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-900">
              {formatDateTime(snapshot.date)}
            </span>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-gray-400 hover:text-gray-600"
          >
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {/* 20 Second Summary */}
        <div className="bg-primary-50 rounded-lg p-4">
          <p className="text-sm font-medium text-primary-700 mb-1">⚡ 20-Second Summary</p>
          <p className="text-gray-700">{snapshot.summary20}</p>
        </div>

        {/* 2 Minute Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm font-medium text-gray-700 mb-1">📝 2-Minute Summary</p>
          <p className="text-gray-700">{snapshot.summary2m}</p>
        </div>

        {expanded && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            {snapshot.summary10m && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">📄 Detailed Summary</p>
                <p className="text-gray-600 whitespace-pre-wrap text-sm">
                  {snapshot.summary10m}
                </p>
              </div>
            )}

            {snapshot.progress && snapshot.progress.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Progress
                </p>
                <ul className="space-y-1">
                  {snapshot.progress.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {snapshot.blockers && snapshot.blockers.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  Blockers
                </p>
                <ul className="space-y-1">
                  {snapshot.blockers.map((blocker, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-red-500 mt-0.5">⚠</span>
                      {blocker}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {snapshot.nextActions && snapshot.nextActions.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <ArrowRight className="w-4 h-4 text-primary-500" />
                  Next Actions
                </p>
                <ul className="space-y-1">
                  {snapshot.nextActions.map((action, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-primary-500 mt-0.5">→</span>
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {snapshot.decisions && snapshot.decisions.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Decisions Made</p>
                <div className="space-y-2">
                  {snapshot.decisions.map((d, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                      <p className="font-medium text-gray-900 text-sm">{d.decision}</p>
                      <p className="text-sm text-gray-600 mt-1">{d.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default SnapshotViewer;