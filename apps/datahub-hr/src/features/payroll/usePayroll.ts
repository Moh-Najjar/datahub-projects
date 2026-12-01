import { useQuery } from '@tanstack/react-query';
import { payrollApi } from '@/features/payroll/payrollApi';
import type { ListParams } from '@/services/api/types';

export const useMyCompensation = () =>
  useQuery({ queryKey: ['payroll', 'compensation'], queryFn: ({ signal }) => payrollApi.getMyCompensation({ signal }) });

export const useMyPayslips = (params: ListParams) =>
  useQuery({ queryKey: ['payroll', 'payslips', params], queryFn: ({ signal }) => payrollApi.getMyPayslips(params, { signal }) });

export const useMyPayslip = (id: string) =>
  useQuery({ queryKey: ['payroll', 'payslip', id], queryFn: ({ signal }) => payrollApi.getMyPayslip(id, { signal }) });
