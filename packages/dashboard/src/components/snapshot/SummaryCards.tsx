import React, { useState } from 'react';
import Card from '../common/Card';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface SummaryCardsProps {
  summaries: {
    twentySecond: string;
    twoMinute: string;
    tenMinute?: string;
  };
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ summaries }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-4">
      {/* 20 Second */}
      <Card className="p-4 bg-primary-50 border-primary-200">
        <p className="text-xs font-medium text-primary-600 mb-1">⚡ 20-Second Summary</p>
        <p className="text-gray-700">{summaries.twentySecond}</p>
      </Card>

      {/* 2 Minute */}
      <Card className="p-4">
        <p className="text-xs font-medium text-gray-500 mb-1">📝 2-Minute Summary</p>
        <p className="text-gray-700">{summaries.twoMinute}</p>
      </Card>

      {/* 10 Minute (expanded) */}
      {summaries.tenMinute && (
        <Card className="p-4">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center justify-between w-full"
          >
            <p className="text-xs font-medium text-gray-500">📄 Detailed Summary</p>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {expanded && (
            <p className="text-gray-600 text-sm mt-3 whitespace-pre-wrap">
              {summaries.tenMinute}
            </p>
          )}
        </Card>
      )}
    </div>
  );
};

export default SummaryCards;