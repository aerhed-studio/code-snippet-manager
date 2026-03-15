import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { snippetsApi } from '../lib/api';
import { QUERY_KEYS } from '../lib/constants';
import { SearchSnippetsQuery } from '../types/index';

export function useSnippets(params?: SearchSnippetsQuery) {
  return useQuery({ 
    queryKey: [QUERY_KEYS.SNIPPETS, params], 
    queryFn: () => snippetsApi.list(params) 
  });
}

export function useSnippet(id: string) {
  return useQuery({ 
    queryKey: QUERY_KEYS.SNIPPET(id), 
    queryFn: () => snippetsApi.getById(id), 
    enabled: !!id 
  });
}

export function useCreateSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: snippetsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.SNIPPETS] }),
  });
}

export function useUpdateSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => snippetsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.SNIPPETS] }),
  });
}

export function useDeleteSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => snippetsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.SNIPPETS] }),
  });
}

export function useCreateShareToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & any) => snippetsApi.createShareToken(id, data),
    onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: QUERY_KEYS.SNIPPET(id) }),
  });
}