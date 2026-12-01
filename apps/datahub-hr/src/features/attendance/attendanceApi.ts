import {
  cancelCorrection,
  corrections,
  createCorrection,
  dayRecord,
  history,
  monthSummary,
  punch,
  todayAttendance,
} from '@/features/attendance/attendanceMock';
import type { AttendanceHistory, AttendanceRecord, Correction, CorrectionInput, MonthSummary, TodayAttendance } from '@/features/attendance/types';
import { employeeOf } from '@/features/profile/profileMock';
import { queryCollection } from '@/services/api/mock/collection';
import { mockRequest, type Caller, type RequestOptions } from '@/services/api/mock/mockRequest';
import type { ListParams, Paginated } from '@/services/api/types';
import { FEATURE_PERMISSIONS } from '@/services/auth/features';

const requires = FEATURE_PERMISSIONS.attendance;
const me = (caller: Caller) => employeeOf(caller.userId);

export const attendanceApi = {
  getMyToday: (options?: RequestOptions): Promise<TodayAttendance> =>
    mockRequest((c) => todayAttendance(me(c), Date.now()), { ...options, requires }),

  getMyMonthSummary: (options?: RequestOptions): Promise<MonthSummary> =>
    mockRequest((c) => monthSummary(me(c), Date.now()), { ...options, requires }),

  getMyHistory: (month: string, options?: RequestOptions): Promise<AttendanceHistory> =>
    mockRequest((c) => history(me(c), month, Date.now()), { ...options, requires }),

  getMyRecord: (date: string, options?: RequestOptions): Promise<AttendanceRecord> =>
    mockRequest((c) => dayRecord(me(c), date, Date.now()), { ...options, requires }),

  /* SIMULATED punches. The backend has no self check-in permission yet; own-attendance access stands in for it. */
  checkIn: (): Promise<AttendanceRecord> => mockRequest((c) => punch(me(c), 'in', Date.now()), { requires }),

  checkOut: (): Promise<AttendanceRecord> => mockRequest((c) => punch(me(c), 'out', Date.now()), { requires }),

  getMyCorrections: (params: ListParams, options?: RequestOptions): Promise<Paginated<Correction>> =>
    mockRequest(
      (c) => {
        const { id } = me(c);
        return queryCollection(corrections.all().filter((x) => x.employeeId === id), params);
      },
      { ...options, requires },
    ),

  createCorrection: (input: CorrectionInput): Promise<Correction> =>
    mockRequest((c) => createCorrection(me(c), input, Date.now()), { requires }),

  cancelCorrection: (id: string): Promise<Correction> => mockRequest((c) => cancelCorrection(me(c), id), { requires }),
};
