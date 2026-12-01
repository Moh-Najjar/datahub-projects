import { useQuery } from '@tanstack/react-query';
import { documentsApi } from '@/features/documents/documentsApi';
import type { ListParams } from '@/services/api/types';

export const useMyDocuments = (params: ListParams) =>
  useQuery({ queryKey: ['documents', 'list', params], queryFn: ({ signal }) => documentsApi.getMyDocuments(params, { signal }) });

export const useMyDocument = (id: string) =>
  useQuery({ queryKey: ['documents', 'item', id], queryFn: ({ signal }) => documentsApi.getMyDocument(id, { signal }) });
