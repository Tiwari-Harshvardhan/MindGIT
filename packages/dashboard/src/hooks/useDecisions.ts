import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDecisions,
  getProjectDecisions,
  getAllDecisions,
  createDecision,
} from '../services/api';
import type { CreateDecisionInput } from '../types';

export const useDecisions = (projectId: string) => {
  return useQuery({
    queryKey: ['decisions', projectId],
    queryFn: () => getDecisions(projectId),
    enabled: !!projectId,
  });
};

export const useAllDecisions = () => {
  return useQuery({
    queryKey: ['decisions', 'all'],
    queryFn: getAllDecisions,
  });
};

export const useProjectDecisions = (projectId: string) => {
  return useQuery({
    queryKey: ['decisions', 'project', projectId],
    queryFn: () => getProjectDecisions(projectId),
    enabled: !!projectId,
  });
};

export const useCreateDecision = (projectId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateDecisionInput) => createDecision(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decisions', projectId] });
      queryClient.invalidateQueries({ queryKey: ['decisions', 'all'] });
    },
  });
};