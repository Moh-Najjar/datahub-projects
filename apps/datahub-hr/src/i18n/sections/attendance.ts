import type { Localized } from '@datahub/shared-types';
import type { CorrectionStatus } from '@/features/attendance/types';

export interface AttendanceActionMessages {
  checkIn: string;
  checkOut: string;
  checkInTitle: string;
  checkOutTitle: string;
  confirmMessage: string;
  checkedIn: string;
  checkedOut: string;
  done: string;
  simulated: string;
  shiftTitle: string;
  hours: string;
  breakTime: string;
  grace: string;
  workDays: string;
  minutes: (formatted: string) => string;
  history: string;
  noRecords: string;
  previousMonth: string;
  nextMonth: string;
  lateBy: (duration: string) => string;
  missingCheckOut: string;
  missingCheckIn: string;
  dayTitle: string;
  requestCorrection: string;
  corrections: string;
  noCorrections: string;
  correctionTitle: string;
  correctionHint: string;
  newCheckIn: string;
  newCheckOut: string;
  timeHint: string;
  reason: string;
  submit: string;
  submitted: string;
  cancelRequest: string;
  cancelTitle: string;
  cancelMessage: string;
  keep: string;
  correctionStatus: Record<CorrectionStatus, string>;
}

export const attendanceActions: Localized<AttendanceActionMessages> = {
  en: {
    checkIn: 'Check in',
    checkOut: 'Check out',
    checkInTitle: 'Check in now?',
    checkOutTitle: 'Check out now?',
    confirmMessage: 'This is a simulation. No location or identity is verified.',
    checkedIn: 'Check-in recorded (simulated).',
    checkedOut: 'Check-out recorded (simulated).',
    done: 'Today’s attendance is complete.',
    simulated: 'Check-in and check-out are simulated. Location and biometric verification are not part of this version.',
    shiftTitle: 'My shift',
    hours: 'Hours',
    breakTime: 'Break',
    grace: 'Late after',
    workDays: 'Working days',
    minutes: (n) => `${n} min`,
    history: 'History',
    noRecords: 'No attendance records in this month.',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    lateBy: (d) => `Late by ${d}`,
    missingCheckOut: 'Check-out is missing',
    missingCheckIn: 'No check-in recorded',
    dayTitle: 'Attendance day',
    requestCorrection: 'Request a correction',
    corrections: 'Correction requests',
    noCorrections: 'No correction requests.',
    correctionTitle: 'Attendance correction',
    correctionHint: 'Propose the correct times. The request stays pending: HR approval is not available in this version.',
    newCheckIn: 'Correct check-in',
    newCheckOut: 'Correct check-out',
    timeHint: '24-hour time, for example 08:05. Leave empty if it is already right.',
    reason: 'Reason',
    submit: 'Submit request',
    submitted: 'Correction request submitted.',
    cancelRequest: 'Cancel request',
    cancelTitle: 'Cancel this request?',
    cancelMessage: 'The request will be marked as cancelled.',
    keep: 'Keep',
    correctionStatus: { pending: 'Pending', cancelled: 'Cancelled' },
  },
  ar: {
    checkIn: 'تسجيل الدخول',
    checkOut: 'تسجيل الخروج',
    checkInTitle: 'تسجيل الدخول الآن؟',
    checkOutTitle: 'تسجيل الخروج الآن؟',
    confirmMessage: 'هذه محاكاة. لا يتم التحقق من الموقع أو الهوية.',
    checkedIn: 'تم تسجيل الدخول (محاكاة).',
    checkedOut: 'تم تسجيل الخروج (محاكاة).',
    done: 'اكتمل حضور اليوم.',
    simulated: 'تسجيل الدخول والخروج محاكاة. التحقق من الموقع والبصمة ليس جزءًا من هذه النسخة.',
    shiftTitle: 'ورديتي',
    hours: 'الساعات',
    breakTime: 'الاستراحة',
    grace: 'يُحتسب التأخير بعد',
    workDays: 'أيام العمل',
    minutes: (n) => `${n} دقيقة`,
    history: 'السجل',
    noRecords: 'لا توجد سجلات حضور في هذا الشهر.',
    previousMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
    lateBy: (d) => `متأخر ${d}`,
    missingCheckOut: 'تسجيل الخروج مفقود',
    missingCheckIn: 'لم يُسجَّل دخول',
    dayTitle: 'يوم الحضور',
    requestCorrection: 'طلب تصحيح',
    corrections: 'طلبات التصحيح',
    noCorrections: 'لا توجد طلبات تصحيح.',
    correctionTitle: 'تصحيح الحضور',
    correctionHint: 'اقترح الأوقات الصحيحة. يبقى الطلب قيد الانتظار: موافقة الموارد البشرية غير متاحة في هذه النسخة.',
    newCheckIn: 'وقت الدخول الصحيح',
    newCheckOut: 'وقت الخروج الصحيح',
    timeHint: 'بنظام 24 ساعة، مثل 08:05. اتركه فارغًا إذا كان صحيحًا.',
    reason: 'السبب',
    submit: 'إرسال الطلب',
    submitted: 'تم إرسال طلب التصحيح.',
    cancelRequest: 'إلغاء الطلب',
    cancelTitle: 'إلغاء هذا الطلب؟',
    cancelMessage: 'سيُعلَّم الطلب بأنه ملغى.',
    keep: 'إبقاء',
    correctionStatus: { pending: 'قيد الانتظار', cancelled: 'ملغى' },
  },
};
