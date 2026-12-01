import { useQuery } from '@tanstack/react-query';
import { profileApi } from '@/features/profile/profileApi';

export const useMyProfile = () =>
  useQuery({ queryKey: ['profile', 'me'], queryFn: ({ signal }) => profileApi.getMyProfile({ signal }) });
