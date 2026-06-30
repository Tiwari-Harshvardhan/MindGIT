import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAllDecisions } from '../services/api';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';

const DecisionsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data: decisions, isLoading } = useQuery({
    queryKey: ['decisions', 'all'],
    queryFn: getAllDecisions,
  });

  const filteredDecisions = decisions?.filter((d: any) =>
    d.decision.toLowerCase().includes(search.toLowerCase()) ||
    d.reason.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Decision Ledger</h1>
        <p className="text-gray-500 mt-1">Track every decision made across all projects</p>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search decisions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filteredDecisions && filteredDecisions.length > 0 ? (
        <div className="space-y-4">
          {filteredDecisions.map((decision: any) => {
            // Skip decisions with low confidence or generic content
            if (decision.confidence < 0.4 && decision.decision.length < 30) return null;
            
            return (
              <Card key={decision.id}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {decision.project?.name && (
                        <span className="text-xs px-2 py-1 bg-primary-50 text-primary-700 rounded-full">
                          {decision.project.name}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {new Date(decision.createdAt).toLocaleDateString()}
                      </span>
                      {decision.confidence && decision.confidence > 0.5 && (
                        <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                          {Math.round(decision.confidence * 100)}% confident
                        </span>
                      )}
                      {decision.confidence && decision.confidence <= 0.5 && decision.confidence > 0.3 && (
                        <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full">
                          {Math.round(decision.confidence * 100)}% confident
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mt-2">
                      {decision.decision}
                    </h3>
                    <p className="text-gray-600 mt-1 line-clamp-2">{decision.reason}</p>
                    {decision.alternatives && decision.alternatives.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-500">Alternatives considered:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {decision.alternatives.map((alt: string, i: number) => (
                            <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                              {alt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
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

                {expanded === decision.id && decision.context && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm font-medium text-gray-500">Context</p>
                    <p className="text-sm text-gray-600 mt-1">{decision.context}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <p className="text-gray-500">No decisions found</p>
          <p className="text-sm text-gray-400 mt-1">
            Decisions will appear here as you work on your projects.
          </p>
        </Card>
      )}
    </div>
  );
};

export default DecisionsPage;