import React from 'react';
import Card from '../common/Card';
import { FolderOpen, Clock, GitBranch } from 'lucide-react';

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    description?: string;
    status?: string;
    updatedAt?: string;
    _count?: {
      decisions?: number;
      snapshots?: number;
    };
  };
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer h-full">
      <div className="p-4 flex flex-col h-full">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <FolderOpen className="w-5 h-5 text-primary-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{project.name}</h3>
            {project.description && (
              <p className="text-sm text-gray-500 line-clamp-2 mt-0.5">{project.description}</p>
            )}
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
            {project.status || 'Active'}
          </span>
          
          {project._count?.decisions !== undefined && (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <GitBranch className="w-3 h-3" />
              {project._count.decisions} decisions
            </span>
          )}
          
          {project.updatedAt && (
            <span className="text-xs text-gray-400 flex items-center gap-1 ml-auto">
              <Clock className="w-3 h-3" />
              {new Date(project.updatedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ProjectCard;