import type { Localized } from '@datahub/shared-types';
import type { LeaveAction, LeaveStatus } from '@/features/leave/types';

export interface LeaveFormMessages {
  requestLeave: string;
  type: string;
  dates: string;
  chooseStart: string;
  chooseEnd: string;
  from: string;
  to: string;
  reason: string;
  reasonOptional: string;
  attachment: string;
  attachmentRequired: string;
  attachmentHint: string;
  chooseFile: string;
  removeFile: string;
  preview: string;
  counted: string;
  remainingAfter: string;
  excluded: (names: string) => string;
  submit: string;
  submitTitle: string;
  submitMessage: (days: string) => string;
  submitted: string;
  viewRequest: string;
  details: string;
  number: string;
  period: string;
  duration: string;
  noReason: string;
  rejectionReason: string;
  history: string;
  system: string;
  cancel: string;
  cancelTitle: string;
  cancelMessage: string;
  cancelled: string;
  status: Record<LeaveStatus, string>;
  actions: Record<LeaveAction, string>;
}

export interface RequestListMessages {
  kind: string;
  status: string;
  all: string;
  leave: string;
  attendance: string;
  empty: string;
  correction: string;
}

export const leaveForm: Localized<LeaveFormMessages> = {
  en: {
    requestLeave: 'Request leave',
    type: 'Leave type',
    dates: 'Dates',
    chooseStart: 'Choose the first day.',
    chooseEnd: 'Choose the last day, or submit for one day.',
    from: 'From',
    to: 'To',
    reason: 'Reason',
    reasonOptional: 'Optional',
    attachment: 'Supporting document',
    attachmentRequired: 'Required for this leave type.',
    attachmentHint: 'Simulated: only the file name and size are recorded. Nothing is uploaded.',
    chooseFile: 'Choose a file',
    removeFile: 'Remove file',
    preview: 'Preview',
    counted: 'Leave days',
    remainingAfter: 'Balance after this request',
    excluded: (names) => `Holidays not counted: ${names}`,
    submit: 'Submit request',
    submitTitle: 'Submit this request?',
    submitMessage: (days) => `Leave days: ${days}`,
    submitted: 'Your request was submitted.',
    viewRequest: 'View request',
    details: 'Leave request',
    number: 'Request number',
    period: 'Period',
    duration: 'Leave days',
    noReason: 'No reason given',
    rejectionReason: 'Reason for rejection',
    history: 'History',
    system: 'Automatic',
    cancel: 'Cancel request',
    cancelTitle: 'Cancel this leave request?',
    cancelMessage: 'The days go back to your balance.',
    cancelled: 'The request was cancelled.',
    status: { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', cancelled: 'Cancelled' },
    actions: { submitted: 'Submitted', approved: 'Approved', rejected: 'Rejected', cancelled: 'Cancelled' },
  },
  ar: {
    requestLeave: 'طلب إجازة',
    type: 'نوع الإجازة',
    dates: 'التواريخ',
    chooseStart: 'اختر اليوم الأول.',
    chooseEnd: 'اختر اليوم الأخير، أو أرسل الطلب ليوم واحد.',
    from: 'من',
    to: 'إلى',
    reason: 'السبب',
    reasonOptional: 'اختياري',
    attachment: 'المستند الداعم',
    attachmentRequired: 'مطلوب لهذا النوع من الإجازات.',
    attachmentHint: 'محاكاة: يُسجَّل اسم الملف وحجمه فقط، ولا يُرفع أي شيء.',
    chooseFile: 'اختيار ملف',
    removeFile: 'إزالة الملف',
    preview: 'معاينة',
    counted: 'أيام الإجازة',
    remainingAfter: 'الرصيد بعد هذا الطلب',
    excluded: (names) => `عطل غير محتسبة: ${names}`,
    submit: 'إرسال الطلب',
    submitTitle: 'إرسال هذا الطلب؟',
    submitMessage: (days) => `أيام الإجازة: ${days}`,
    submitted: 'تم إرسال طلبك.',
    viewRequest: 'عرض الطلب',
    details: 'طلب إجازة',
    number: 'رقم الطلب',
    period: 'الفترة',
    duration: 'أيام الإجازة',
    noReason: 'لم يُذكر سبب',
    rejectionReason: 'سبب الرفض',
    history: 'سجل الطلب',
    system: 'تلقائي',
    cancel: 'إلغاء الطلب',
    cancelTitle: 'إلغاء طلب الإجازة؟',
    cancelMessage: 'تعود الأيام إلى رصيدك.',
    cancelled: 'تم إلغاء الطلب.',
    status: { pending: 'قيد الانتظار', approved: 'معتمد', rejected: 'مرفوض', cancelled: 'ملغى' },
    actions: { submitted: 'تقديم', approved: 'موافقة', rejected: 'رفض', cancelled: 'إلغاء' },
  },
};

export const requestList: Localized<RequestListMessages> = {
  en: { kind: 'Request type', status: 'Status', all: 'All', leave: 'Leave', attendance: 'Attendance', empty: 'No requests match.', correction: 'Attendance correction' },
  ar: { kind: 'نوع الطلب', status: 'الحالة', all: 'الكل', leave: 'الإجازات', attendance: 'الحضور', empty: 'لا توجد طلبات مطابقة.', correction: 'تصحيح حضور' },
};
