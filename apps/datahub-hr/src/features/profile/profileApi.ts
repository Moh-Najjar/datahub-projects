import { employeeOf } from '@/features/profile/profileMock';
import type { MyProfile } from '@/features/profile/types';
import { mockRequest, type RequestOptions } from '@/services/api/mock/mockRequest';
import { FEATURE_PERMISSIONS } from '@/services/auth/features';

export const profileApi = {
  getMyProfile: (options?: RequestOptions): Promise<MyProfile> =>
    mockRequest((caller) => employeeOf(caller.userId), { ...options, requires: FEATURE_PERMISSIONS.profile }),
};
