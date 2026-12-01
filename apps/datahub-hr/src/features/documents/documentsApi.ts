import { documentOf, documentsOf } from '@/features/documents/documentsMock';
import type { EmployeeDocument } from '@/features/documents/types';
import { employeeOf } from '@/features/profile/profileMock';
import { queryCollection } from '@/services/api/mock/collection';
import { mockRequest, type Caller, type RequestOptions } from '@/services/api/mock/mockRequest';
import type { ListParams, Paginated } from '@/services/api/types';
import { FEATURE_PERMISSIONS } from '@/services/auth/features';

const requires = FEATURE_PERMISSIONS.documents;
const me = (caller: Caller) => employeeOf(caller.userId);

export const documentsApi = {
  getMyDocuments: (params: ListParams, options?: RequestOptions): Promise<Paginated<EmployeeDocument>> =>
    mockRequest((c) => queryCollection(documentsOf(me(c), Date.now()), params), { ...options, requires }),

  getMyDocument: (id: string, options?: RequestOptions): Promise<EmployeeDocument> =>
    mockRequest((c) => documentOf(me(c), id, Date.now()), { ...options, requires }),
};
