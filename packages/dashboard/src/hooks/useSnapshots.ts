import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSnapshots,
  getLatestSnapshots,
  getProjectSnapshots,
  generateSnapshot,
} from '../services/api';

export const useSnapshots = (projectId?: string) => {
  return useQuery({
    queryKey: ['snapshots', projectId],
    queryFn: () => getSnapshots(projectId),
  });
};

export const useLatestSnapshots = () => {
  return useQuery({
    queryKey: ['snapshots', 'latest'],
    queryFn: getLatestSnapshots,
  });
};

export const useProjectSnapshots = (projectId: string) => {
  return useQuery({
    queryKey: ['snapshots', projectId],
    queryFn: () => getProjectSnapshots(projectId),
    enabled: !!projectId,
  });
};

export const useGenerateSnapshot = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ projectId, events }: { projectId: string; events: any[] }) =>
      generateSnapshot(projectId, events),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ['snapshots', projectId] });
      queryClient.invalidateQueries({ queryKey: ['snapshots', 'latest'] });
    },
  });
};