import { compensationOf, payslipOf, payslipSummaries } from '@/features/payroll/payrollMock';
import type { Compensation, Payslip, PayslipSummary } from '@/features/payroll/types';
import { employeeOf } from '@/features/profile/profileMock';
import { queryCollection } from '@/services/api/mock/collection';
import { mockRequest, type Caller, type RequestOptions } from '@/services/api/mock/mockRequest';
import type { ListParams, Paginated } from '@/services/api/types';
import { FEATURE_PERMISSIONS } from '@/services/auth/features';

const requires = FEATURE_PERMISSIONS.payroll;
const me = (caller: Caller) => employeeOf(caller.userId);

export const payrollApi = {
  getMyCompensation: (options?: RequestOptions): Promise<Compensation> =>
    mockRequest((c) => compensationOf(me(c)), { ...options, requires }),

  getMyPayslips: (params: ListParams, options?: RequestOptions): Promise<Paginated<PayslipSummary>> =>
    mockRequest((c) => queryCollection(payslipSummaries(me(c), Date.now()), params), { ...options, requires }),

  getMyPayslip: (id: string, options?: RequestOptions): Promise<Payslip> =>
    mockRequest((c) => payslipOf(me(c), id, Date.now()), { ...options, requires }),
};
