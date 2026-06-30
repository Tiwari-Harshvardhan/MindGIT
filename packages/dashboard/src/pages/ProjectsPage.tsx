import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getProjects } from '../services/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProjectCard from '../components/projects/ProjectCard';
import ProjectForm from '../components/projects/ProjectForm';

const ProjectsPage: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const { data: projects, isLoading, refetch } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-500 mt-1">Manage all your tracked projects</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="w-full sm:w-auto">
          + New Project
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <ProjectForm
            onSuccess={() => {
              setShowForm(false);
              refetch();
            }}
            onCancel={() => setShowForm(false)}
          />
        </Card>
      )}

      {projects && projects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {projects.map((project: any) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="block h-full">
              <ProjectCard project={project} />
            </Link>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <p className="text-gray-500">No projects yet.</p>
          <p className="text-sm text-gray-400 mt-1">
            Start using ChatGPT or Claude to automatically track your work.
          </p>
          <Button 
            variant="primary" 
            className="mt-4"
            onClick={() => setShowForm(true)}
          >
            Create Your First Project
          </Button>
        </Card>
      )}
    </div>
  );
};

export default ProjectsPage;