import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProjects, getLatestSnapshots } from '../services/api';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FolderOpen, GitBranch, Clock, Activity } from 'lucide-react';

const HomePage: React.FC = () => {
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });

  const { data: snapshots, isLoading: snapshotsLoading } = useQuery({
    queryKey: ['snapshots', 'latest'],
    queryFn: getLatestSnapshots,
  });

  if (projectsLoading || snapshotsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = [
    { label: 'Projects', value: projects?.length || 0, icon: FolderOpen },
    { label: 'Decisions', value: 0, icon: GitBranch },
    { label: 'Snapshots', value: snapshots?.length || 0, icon: Clock },
    { label: 'Active Today', value: 0, icon: Activity },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your projects.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Projects" subtitle="Your active projects">
          {projects && projects.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {projects.slice(0, 5).map((project: any) => (
                <div key={project.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{project.name}</p>
                    {project.description && (
                      <p className="text-sm text-gray-500">{project.description}</p>
                    )}
                  </div>
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                    {project.status || 'Active'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No projects yet. Start tracking your work!</p>
          )}
        </Card>

        <Card title="Recent Snapshots" subtitle="Latest project summaries">
          {snapshots && snapshots.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {snapshots.slice(0, 5).map((snapshot: any) => (
                <div key={snapshot.id} className="py-3">
                  <p className="font-medium text-gray-900">{snapshot.project?.name || 'Unknown'}</p>
                  <p className="text-sm text-gray-600 line-clamp-2">{snapshot.summary20}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(snapshot.date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No snapshots yet. Generate one at the end of the day!</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default HomePage;