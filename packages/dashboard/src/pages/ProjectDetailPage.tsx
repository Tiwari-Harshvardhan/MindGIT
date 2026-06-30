import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProject, getProjectSnapshots, getProjectDecisions, generateSnapshot } from '../services/api';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import { ArrowLeft, GitBranch, Clock, Activity, RefreshCw } from 'lucide-react';

const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [generating, setGenerating] = useState(false);

  const { data: project, isLoading: projectLoading, refetch: _refetchProject } = useQuery({
  queryKey: ['projects', projectId],
  queryFn: async () => {
    console.log('🔍 Fetching project with ID:', projectId);
    try {
      const result = await getProject(projectId!);
      console.log('✅ Project found:', result);
      return result;
    } catch (error) {
      console.error('❌ Error fetching project:', error);
      throw error;
    }
  },
  enabled: !!projectId,
  retry: 1,
});

  const { data: snapshots, isLoading: snapshotsLoading, refetch: refetchSnapshots } = useQuery({
    queryKey: ['snapshots', projectId],
    queryFn: () => getProjectSnapshots(projectId!),
    enabled: !!projectId,
  });

  const { data: decisions, isLoading: decisionsLoading } = useQuery({
    queryKey: ['decisions', projectId],
    queryFn: () => getProjectDecisions(projectId!),
    enabled: !!projectId,
  });

  const handleGenerateSnapshot = async () => {
    setGenerating(true);
    try {
      const result = await generateSnapshot(projectId!, []);
      if (result) {
        await refetchSnapshots();
        alert('✅ Snapshot generated successfully!');
      }
    } catch (error) {
      alert('❌ Failed to generate snapshot: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setGenerating(false);
    }
  };

  if (projectLoading || snapshotsLoading || decisionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Project not found</p>
        <p className="text-sm text-gray-400 mt-2">
          The project may have been deleted or the ID is incorrect.
        </p>
        <Link to="/projects" className="text-primary-500 hover:underline mt-2 inline-block">
          Back to projects
        </Link>
      </div>
    );
  }

  const stats = [
    { label: 'Decisions', value: decisions?.length || 0, icon: GitBranch },
    { label: 'Snapshots', value: snapshots?.length || 0, icon: Clock },
    { label: 'Status', value: project.status || 'Active', icon: Activity },
  ];

  const latestSnapshot = snapshots && snapshots.length > 0 ? snapshots[0] : null;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <Link to="/projects">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">{project.name}</h1>
          {project.description && (
            <p className="text-gray-500 mt-1">{project.description}</p>
          )}
        </div>
        <Button 
          onClick={handleGenerateSnapshot} 
          loading={generating}
          className="w-full sm:w-auto"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Generate Snapshot
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary-500" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Latest Snapshot */}
      {latestSnapshot && (
        <Card title="Latest Snapshot" className="mb-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-500">⚡ 20-Second Summary</p>
              <p className="text-gray-700 mt-1">{latestSnapshot.summary20}</p>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-500">📝 2-Minute Summary</p>
              <p className="text-gray-700 mt-1 whitespace-pre-wrap">{latestSnapshot.summary2m}</p>
            </div>
            {latestSnapshot.progress && latestSnapshot.progress.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-500">✅ Progress</p>
                <ul className="list-disc list-inside text-gray-700 mt-1">
                  {latestSnapshot.progress.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {latestSnapshot.blockers && latestSnapshot.blockers.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-500">🚧 Blockers</p>
                <ul className="list-disc list-inside text-gray-700 mt-1">
                  {latestSnapshot.blockers.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {latestSnapshot.nextActions && latestSnapshot.nextActions.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-500">🎯 Next Actions</p>
                <ul className="list-disc list-inside text-gray-700 mt-1">
                  {latestSnapshot.nextActions.map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-xs text-gray-400 pt-4 border-t border-gray-200">
              Generated: {new Date(latestSnapshot.date).toLocaleString()}
            </p>
          </div>
        </Card>
      )}

      {/* Recent Decisions */}
      {decisions && decisions.length > 0 && (
        <Card title="Recent Decisions" subtitle="Key decisions made in this project">
          <div className="space-y-4">
            {decisions.slice(0, 5).map((decision: any) => (
              <div key={decision.id} className="border-l-4 border-primary-500 pl-4">
                <p className="font-medium text-gray-900">{decision.decision}</p>
                <p className="text-sm text-gray-600 mt-1">{decision.reason}</p>
                {decision.alternatives && decision.alternatives.length > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    Alternatives: {decision.alternatives.join(', ')}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-gray-400">
                    {new Date(decision.createdAt).toLocaleDateString()}
                  </span>
                  {decision.confidence && (
                    <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                      {Math.round(decision.confidence * 100)}% confident
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* No Data State */}
      {!latestSnapshot && decisions?.length === 0 && (
        <Card className="text-center py-12">
          <p className="text-gray-500">No data available yet.</p>
          <p className="text-sm text-gray-400 mt-2">
            Start using ChatGPT or Claude to capture conversations,
            <br />or generate a snapshot to see a summary.
          </p>
          <Button 
            variant="primary" 
            className="mt-4"
            onClick={handleGenerateSnapshot}
            loading={generating}
          >
            Generate Your First Snapshot
          </Button>
        </Card>
      )}
    </div>
  );
};

export default ProjectDetailPage;