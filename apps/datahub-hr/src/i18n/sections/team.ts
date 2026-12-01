import type { Localized } from '@datahub/shared-types';

export interface TeamMessages {
  title: string;
  overview: string;
  overviewHint: string;
  attendance: string;
  leave: string;
  noMembers: string;
  dayOff: string;
  month: (attended: string, late: string, absent: string) => string;
  pending: string;
  onLeaveToday: string;
  upcoming: string;
  nobody: string;
  approvals: string;
  waiting: string;
  history: string;
  nothingWaiting: string;
  noHistory: string;
  balance: string;
  allocated: string;
  used: string;
  comment: string;
  commentHint: string;
  approve: string;
  reject: string;
  approveTitle: string;
  rejectTitle: string;
  decisionMessage: string;
  approved: string;
  rejected: string;
}

export const teamMessages: Localized<TeamMessages> = {
  en: {
    title: 'My team',
    overview: 'Team overview',
    overviewHint: 'Attendance and leave',
    attendance: 'Team attendance today',
    leave: 'Team leave',
    noMembers: 'You have no team members.',
    dayOff: 'Day off',
    month: (a, l, x) => `This month — attended: ${a} · late: ${l} · absent: ${x}`,
    pending: 'Requests waiting for a decision',
    onLeaveToday: 'On leave today',
    upcoming: 'Starting in the next 30 days',
    nobody: 'Nobody.',
    approvals: 'Approvals',
    waiting: 'Waiting',
    history: 'History',
    nothingWaiting: 'Nothing is waiting for your decision.',
    noHistory: 'No decided requests yet.',
    balance: 'Employee balance',
    allocated: 'Allocated',
    used: 'Used',
    comment: 'Comment',
    commentHint: 'Optional when approving. Required (at least 5 characters) when rejecting.',
    approve: 'Approve',
    reject: 'Reject',
    approveTitle: 'Approve this request?',
    rejectTitle: 'Reject this request?',
    decisionMessage: 'The employee will see your decision and comment.',
    approved: 'Request approved.',
    rejected: 'Request rejected.',
  },
  ar: {
    title: 'فريقي',
    overview: 'نظرة على الفريق',
    overviewHint: 'الحضور والإجازات',
    attendance: 'حضور الفريق اليوم',
    leave: 'إجازات الفريق',
    noMembers: 'لا يوجد أعضاء في فريقك.',
    dayOff: 'يوم راحة',
    month: (a, l, x) => `هذا الشهر — الحضور: ${a} · التأخير: ${l} · الغياب: ${x}`,
    pending: 'طلبات بانتظار القرار',
    onLeaveToday: 'في إجازة اليوم',
    upcoming: 'تبدأ خلال 30 يومًا',
    nobody: 'لا أحد.',
    approvals: 'الموافقات',
    waiting: 'بانتظار القرار',
    history: 'السجل',
    nothingWaiting: 'لا يوجد ما ينتظر قرارك.',
    noHistory: 'لا توجد طلبات تم البت فيها بعد.',
    balance: 'رصيد الموظف',
    allocated: 'المخصص',
    used: 'المستخدم',
    comment: 'تعليق',
    commentHint: 'اختياري عند الموافقة، ومطلوب (5 أحرف على الأقل) عند الرفض.',
    approve: 'موافقة',
    reject: 'رفض',
    approveTitle: 'الموافقة على هذا الطلب؟',
    rejectTitle: 'رفض هذا الطلب؟',
    decisionMessage: 'سيرى الموظف قرارك وتعليقك.',
    approved: 'تمت الموافقة على الطلب.',
    rejected: 'تم رفض الطلب.',
  },
};
