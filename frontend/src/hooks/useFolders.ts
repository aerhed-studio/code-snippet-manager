import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { foldersApi } from '../lib/api';
import { QUERY_KEYS } from '../lib/constants';

export function useFolders() {
  return useQuery({ 
    queryKey: [QUERY_KEYS.FOLDERS], 
    queryFn: () => foldersApi.list() 
  });
}

export function useCreateFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: foldersApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.FOLDERS] }),
  });
}

export function useUpdateFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => foldersApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.FOLDERS] }),
  });
}

export function useDeleteFolder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => foldersApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.FOLDERS] }),
  });
}