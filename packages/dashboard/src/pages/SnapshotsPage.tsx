import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom'; 
import { getAllSnapshots, generateSnapshot } from '../services/api';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import { Clock, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

const SnapshotsPage: React.FC = () => {
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);
  const { data: snapshots, isLoading, refetch } = useQuery({
    queryKey: ['snapshots', 'all'],
    queryFn: getAllSnapshots,
  });

  const handleGenerateSnapshot = async (projectId: string) => {
    setGenerating(projectId);
    try {
      await generateSnapshot(projectId, []);
      await refetch();
      alert('✅ Snapshot generated successfully!');
    } catch (error) {
      alert('❌ Failed to generate snapshot');
    } finally {
      setGenerating(null);
    }
  };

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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Snapshots</h1>
        <p className="text-gray-500 mt-1">Quick summaries of your project progress</p>
      </div>

      {snapshots && snapshots.length > 0 ? (
        <div className="space-y-4">
          {snapshots.map((snapshot: any) => (
            <Card key={snapshot.id}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-medium text-gray-900">
                      {snapshot.project?.name || 'Unknown Project'}
                    </span>
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(snapshot.date).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-500">⚡ 20-Second Summary</p>
                    <p className="text-gray-700 mt-1">{snapshot.summary20}</p>
                  </div>

                  {expanded === snapshot.id && (
                    <div className="mt-4 space-y-4 border-t border-gray-200 pt-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">📝 2-Minute Summary</p>
                        <p className="text-gray-700 mt-1 whitespace-pre-wrap">{snapshot.summary2m}</p>
                      </div>
                      {snapshot.summary10m && (
                        <div>
                          <p className="text-sm font-medium text-gray-500">📄 Detailed Summary</p>
                          <p className="text-gray-700 mt-1 whitespace-pre-wrap text-sm">
                            {snapshot.summary10m}
                          </p>
                        </div>
                      )}
                      {snapshot.progress && snapshot.progress.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-500">✅ Progress</p>
                          <ul className="list-disc list-inside text-gray-700 mt-1">
                            {snapshot.progress.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {snapshot.nextActions && snapshot.nextActions.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-500">🎯 Next Actions</p>
                          <ul className="list-disc list-inside text-gray-700 mt-1">
                            {snapshot.nextActions.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
                  <button
                    onClick={() => setExpanded(expanded === snapshot.id ? null : snapshot.id)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                  >
                    {expanded === snapshot.id ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleGenerateSnapshot(snapshot.projectId)}
                    loading={generating === snapshot.projectId}
                    className="whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3 mr-1" />
                    Regenerate
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <p className="text-gray-500">No snapshots yet</p>
          <p className="text-sm text-gray-400 mt-2">
            Snapshots give you a quick recap of your project progress.
          </p>
          <p className="text-sm text-gray-400">
            Click "Generate Snapshot" on a project page to create one.
          </p>
          <Link to="/projects">
            <Button variant="primary" className="mt-4">
              Go to Projects
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
};

export default SnapshotsPage;