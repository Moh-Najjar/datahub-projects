import type { Locale, Localized } from '@datahub/shared-types';
import { attendanceActions, type AttendanceActionMessages } from '@/i18n/sections/attendance';
import { leaveForm, requestList, type LeaveFormMessages, type RequestListMessages } from '@/i18n/sections/leave';
import { documentMessages, payrollMessages, type DocumentMessages, type PayrollMessages } from '@/i18n/sections/payrollDocuments';
import { reasons } from '@/i18n/sections/reasons';
import { teamMessages, type TeamMessages } from '@/i18n/sections/team';
import type { AttendanceStatus } from '@/features/attendance/types';
import type { EmploymentStatus, EmploymentType, Gender, MaritalStatus, Relationship } from '@/features/profile/types';
import type { Role } from '@/services/auth/permissions';

/** A day count plus its already formatted number (languages disagree on plural forms). */
type CountMessage = (count: number, formatted: string) => string;

/** UI strings for DataHubHR. Every key must exist in both languages (enforced by `Localized`). */
export interface Messages {
  punch: AttendanceActionMessages;
  reasons: Record<string, string>;
  leaveForm: LeaveFormMessages;
  requestList: RequestListMessages;
  quick: { attendance: string; requestLeave: string; payslips: string; documents: string };
  payroll: PayrollMessages;
  documents: DocumentMessages;
  team: TeamMessages;
  tabs: { home: string; requests: string; attendance: string; notifications: string; profile: string };
  common: { retry: string; loading: string; seeAll: string; today: string; demoData: string; demoDataHint: string; back: string };
  errors: { title: string; generic: string; network: string; forbidden: string; notFound: string; conflict: string; action: string; invalid: string };
  notFound: { title: string; message: string; home: string };
  auth: {
    appName: string;
    subtitle: string;
    devTitle: string;
    devHint: string;
    signInAs: (name: string) => string;
    unavailableTitle: string;
    unavailableMessage: string;
    reasons: { expired: string; noAccess: string; failed: string };
    signOut: string;
    signOutTitle: string;
    signOutMessage: string;
    cancel: string;
  };
  roles: Record<Role, string>;
  profile: {
    readOnly: string;
    none: string;
    sections: { job: string; employment: string; contact: string; personal: string; emergency: string; account: string };
    fields: {
      employeeNumber: string; department: string; position: string; location: string; manager: string;
      employmentType: string; hireDate: string; contractStart: string; contractEnd: string; probationEnd: string;
      workEmail: string; personalEmail: string; phone: string; alternativePhone: string; address: string; city: string; country: string;
      dateOfBirth: string; gender: string; nationality: string; maritalStatus: string;
      name: string; relationship: string; signedInAs: string; role: string;
    };
    employmentTypes: Record<EmploymentType, string>;
    statuses: Record<EmploymentStatus, string>;
    genders: Record<Gender, string>;
    maritalStatuses: Record<MaritalStatus, string>;
    relationships: Record<Relationship, string>;
    /** ISO country codes; an unlisted code is shown as it is. */
    countries: Record<string, string>;
  };
  home: {
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    openProfile: string;
    openNotifications: string;
    unread: (formatted: string) => string;
    quickActions: string;
    noRecordTitle: string;
    noRecordMessage: string;
  };
  attendance: {
    today: string;
    noShift: string;
    noShiftHint: string;
    checkIn: string;
    checkOut: string;
    worked: string;
    late: string;
    notRecorded: string;
    holidayToday: (name: string) => string;
    nextShift: string;
    totalWorked: string;
    dailyAverage: string;
    thisMonth: string;
    attendedOf: (attended: string, workingDays: string) => string;
    present: string;
    lateDays: string;
    absent: string;
    onLeave: string;
    noDays: string;
    status: Record<AttendanceStatus, string>;
  };
  leave: {
    balances: string;
    remaining: string;
    noLimit: string;
    usedOf: (used: string, allocated: string) => string;
    pendingAmount: (formatted: string) => string;
    noBalances: string;
    pendingRequests: string;
    noPending: string;
    pending: string;
    days: CountMessage;
  };
  holidays: { title: string; empty: string };
  notifications: { title: string; empty: string; unreadItem: string; noUnread: string; markAll: string; details: string; open: string; noPush: string };
}

const en: Messages = {
  punch: attendanceActions.en,
  reasons: reasons.en,
  leaveForm: leaveForm.en,
  requestList: requestList.en,
  quick: { attendance: 'Attendance', requestLeave: 'Request leave', payslips: 'Payslips', documents: 'Documents' },
  payroll: payrollMessages.en,
  documents: documentMessages.en,
  team: teamMessages.en,
  tabs: { home: 'Home', requests: 'My requests', attendance: 'Attendance', notifications: 'Notifications', profile: 'Profile' },
  common: {
    retry: 'Try again',
    loading: 'Loading',
    seeAll: 'See all',
    today: 'Today',
    demoData: 'Demo data',
    demoDataHint: 'All people and records shown here are fictional.',
    back: 'Back',
  },
  errors: {
    title: 'Something went wrong',
    generic: 'This information could not be loaded.',
    network: 'Check your connection and try again.',
    forbidden: 'You do not have access to this information.',
    notFound: 'This information is no longer available.',
    conflict: 'This has already changed. Refresh and try again.',
    action: 'That did not work. Please try again.',
    invalid: 'Check this value.',
  },
  notFound: { title: 'Page not found', message: 'This screen does not exist.', home: 'Go to Home' },
  auth: {
    appName: 'DataHubHR',
    subtitle: 'Employee self-service',
    devTitle: 'Development sign-in',
    devHint: 'Fictional accounts for building the app. Not part of production builds.',
    signInAs: (name) => `Sign in as ${name}`,
    unavailableTitle: 'Sign-in is not available yet',
    unavailableMessage: 'DataHubHR will sign you in through the DataHub Workspace. This is not ready for the mobile app yet.',
    reasons: {
      expired: 'Your session has ended. Please sign in again.',
      noAccess: 'This account has no access to DataHubHR.',
      failed: 'Sign-in did not work. Please try again.',
    },
    signOut: 'Sign out',
    signOutTitle: 'Sign out?',
    signOutMessage: 'Your HR information will be removed from this app.',
    cancel: 'Cancel',
  },
  roles: {
    'system-admin': 'System Administrator',
    'hr-admin': 'HR Administrator',
    'hr-manager': 'HR Manager',
    'department-manager': 'Department Manager',
    employee: 'Employee',
    recruiter: 'Recruiter',
    'payroll-officer': 'Payroll Officer',
  },
  profile: {
    readOnly: 'To change any of these details, contact HR.',
    none: '—',
    sections: { job: 'Job information', employment: 'Employment', contact: 'Contact', personal: 'Personal information', emergency: 'Emergency contact', account: 'Account' },
    fields: {
      employeeNumber: 'Employee number', department: 'Department', position: 'Position', location: 'Location', manager: 'Manager',
      employmentType: 'Employment type', hireDate: 'Hire date', contractStart: 'Contract start', contractEnd: 'Contract end', probationEnd: 'Probation end',
      workEmail: 'Work email', personalEmail: 'Personal email', phone: 'Phone', alternativePhone: 'Alternative phone', address: 'Address', city: 'City', country: 'Country',
      dateOfBirth: 'Date of birth', gender: 'Gender', nationality: 'Nationality', maritalStatus: 'Marital status',
      name: 'Name', relationship: 'Relationship', signedInAs: 'Signed in as', role: 'Role',
    },
    employmentTypes: { 'full-time': 'Full-time', 'part-time': 'Part-time', contract: 'Contract', temporary: 'Temporary', intern: 'Internship' },
    statuses: { active: 'Active', inactive: 'Inactive' },
    genders: { male: 'Male', female: 'Female' },
    maritalStatuses: { single: 'Single', married: 'Married', divorced: 'Divorced', widowed: 'Widowed' },
    relationships: { spouse: 'Spouse', parent: 'Parent', sibling: 'Sibling', child: 'Child', relative: 'Relative', friend: 'Friend' },
    countries: { JO: 'Jordan', PS: 'Palestine', EG: 'Egypt', LB: 'Lebanon', IQ: 'Iraq', SA: 'Saudi Arabia', AE: 'United Arab Emirates' },
  },
  home: {
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    openProfile: 'Open my profile',
    openNotifications: 'Open notifications',
    unread: (n) => `Unread: ${n}`,
    quickActions: 'Quick actions',
    noRecordTitle: 'No employee record',
    noRecordMessage: 'Your account is not linked to an employee record yet. Contact HR.',
  },
  attendance: {
    today: "Today's attendance",
    noShift: 'No shift today',
    noShiftHint: 'Today is not one of your working days.',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    worked: 'Worked',
    late: 'Late',
    notRecorded: '—',
    holidayToday: (name) => `Public holiday: ${name}`,
    nextShift: 'Next shift',
    totalWorked: 'Total worked',
    dailyAverage: 'Daily average',
    thisMonth: 'This month',
    attendedOf: (a, w) => `Attended ${a} of ${w} working days`,
    present: 'Attended',
    lateDays: 'Late',
    absent: 'Absent',
    onLeave: 'On leave',
    noDays: 'No attendance has been recorded this month yet.',
    status: {
      present: 'Present',
      late: 'Late',
      absent: 'Absent',
      'on-leave': 'On leave',
      'half-day': 'Half day',
      incomplete: 'Incomplete',
      scheduled: 'Not started',
    },
  },
  leave: {
    balances: 'Leave balances',
    remaining: 'remaining',
    noLimit: 'No limit',
    usedOf: (u, a) => `Used ${u} of ${a}`,
    pendingAmount: (n) => `Pending: ${n}`,
    noBalances: 'No leave balances yet.',
    pendingRequests: 'Pending requests',
    noPending: 'You have no requests waiting for approval.',
    pending: 'Pending',
    days: (count, n) => (count === 1 ? `${n} day` : `${n} days`),
  },
  holidays: { title: 'Upcoming holidays', empty: 'No upcoming holidays.' },
  notifications: {
    title: 'Recent notifications',
    empty: 'You have no notifications.',
    unreadItem: 'Unread',
    noUnread: 'You have read everything.',
    markAll: 'Mark all as read',
    details: 'Notification',
    open: 'Open',
    noPush: 'Notifications appear here only. Push notifications are not available yet.',
  },
};

/** Arabic counted noun: one, two, few (3–10), many (11–99), other. */
const arabicDays: CountMessage = (count, n) => {
  if (count === 1) return 'يوم واحد';
  if (count === 2) return 'يومان';
  if (!Number.isInteger(count)) return `${n} يوم`;
  const rest = count % 100;
  if (rest >= 3 && rest <= 10) return `${n} أيام`;
  if (rest >= 11) return `${n} يومًا`;
  return `${n} يوم`;
};

const ar: Messages = {
  punch: attendanceActions.ar,
  reasons: reasons.ar,
  leaveForm: leaveForm.ar,
  requestList: requestList.ar,
  quick: { attendance: 'الحضور', requestLeave: 'طلب إجازة', payslips: 'قسائم الراتب', documents: 'المستندات' },
  payroll: payrollMessages.ar,
  documents: documentMessages.ar,
  team: teamMessages.ar,
  tabs: { home: 'الرئيسية', requests: 'طلباتي', attendance: 'الحضور', notifications: 'الإشعارات', profile: 'ملفي' },
  common: {
    retry: 'إعادة المحاولة',
    loading: 'جارٍ التحميل',
    seeAll: 'عرض الكل',
    today: 'اليوم',
    demoData: 'بيانات تجريبية',
    demoDataHint: 'جميع الأشخاص والسجلات المعروضة هنا وهمية.',
    back: 'رجوع',
  },
  errors: {
    title: 'حدث خطأ',
    generic: 'تعذّر تحميل هذه المعلومات.',
    network: 'تحقق من اتصالك ثم أعد المحاولة.',
    forbidden: 'ليس لديك صلاحية للاطلاع على هذه المعلومات.',
    notFound: 'لم تعد هذه المعلومات متاحة.',
    conflict: 'تغيّرت هذه البيانات. حدّث الصفحة ثم أعد المحاولة.',
    action: 'لم تنجح العملية. يرجى المحاولة مرة أخرى.',
    invalid: 'تحقق من هذه القيمة.',
  },
  notFound: { title: 'الصفحة غير موجودة', message: 'هذه الشاشة غير موجودة.', home: 'العودة إلى الرئيسية' },
  auth: {
    appName: 'DataHubHR',
    subtitle: 'الخدمة الذاتية للموظفين',
    devTitle: 'دخول التطوير',
    devHint: 'حسابات وهمية لبناء التطبيق، وليست جزءًا من نسخ الإنتاج.',
    signInAs: (name) => `الدخول باسم ${name}`,
    unavailableTitle: 'تسجيل الدخول غير متاح بعد',
    unavailableMessage: 'سيتم دخولك إلى DataHubHR عبر بوابة DataHub، وهذا غير جاهز لتطبيق الهاتف بعد.',
    reasons: {
      expired: 'انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.',
      noAccess: 'هذا الحساب لا يملك صلاحية استخدام DataHubHR.',
      failed: 'تعذّر تسجيل الدخول. يرجى المحاولة مرة أخرى.',
    },
    signOut: 'تسجيل الخروج',
    signOutTitle: 'تسجيل الخروج؟',
    signOutMessage: 'ستُزال معلومات الموارد البشرية الخاصة بك من هذا التطبيق.',
    cancel: 'إلغاء',
  },
  roles: {
    'system-admin': 'مدير النظام',
    'hr-admin': 'مسؤول الموارد البشرية',
    'hr-manager': 'مدير الموارد البشرية',
    'department-manager': 'مدير القسم',
    employee: 'موظف',
    recruiter: 'مسؤول التوظيف',
    'payroll-officer': 'مسؤول الرواتب',
  },
  profile: {
    readOnly: 'لتعديل أي من هذه البيانات، تواصل مع الموارد البشرية.',
    none: '—',
    sections: { job: 'المعلومات الوظيفية', employment: 'التوظيف', contact: 'معلومات الاتصال', personal: 'المعلومات الشخصية', emergency: 'جهة الاتصال للطوارئ', account: 'الحساب' },
    fields: {
      employeeNumber: 'الرقم الوظيفي', department: 'القسم', position: 'المسمى الوظيفي', location: 'الموقع', manager: 'المدير',
      employmentType: 'نوع التوظيف', hireDate: 'تاريخ التعيين', contractStart: 'بداية العقد', contractEnd: 'نهاية العقد', probationEnd: 'نهاية فترة التجربة',
      workEmail: 'البريد الإلكتروني للعمل', personalEmail: 'البريد الإلكتروني الشخصي', phone: 'الهاتف', alternativePhone: 'هاتف بديل', address: 'العنوان', city: 'المدينة', country: 'الدولة',
      dateOfBirth: 'تاريخ الميلاد', gender: 'الجنس', nationality: 'الجنسية', maritalStatus: 'الحالة الاجتماعية',
      name: 'الاسم', relationship: 'صلة القرابة', signedInAs: 'الحساب', role: 'الدور',
    },
    employmentTypes: { 'full-time': 'دوام كامل', 'part-time': 'دوام جزئي', contract: 'عقد محدد المدة', temporary: 'مؤقت', intern: 'تدريب' },
    statuses: { active: 'نشط', inactive: 'غير نشط' },
    genders: { male: 'ذكر', female: 'أنثى' },
    maritalStatuses: { single: 'أعزب', married: 'متزوج', divorced: 'مطلق', widowed: 'أرمل' },
    relationships: { spouse: 'الزوج/الزوجة', parent: 'أحد الوالدين', sibling: 'أخ/أخت', child: 'ابن/ابنة', relative: 'قريب', friend: 'صديق' },
    countries: { JO: 'الأردن', PS: 'فلسطين', EG: 'مصر', LB: 'لبنان', IQ: 'العراق', SA: 'السعودية', AE: 'الإمارات العربية المتحدة' },
  },
  home: {
    goodMorning: 'صباح الخير',
    goodAfternoon: 'نهارك سعيد',
    goodEvening: 'مساء الخير',
    openProfile: 'فتح ملفي الشخصي',
    openNotifications: 'فتح الإشعارات',
    unread: (n) => `غير المقروءة: ${n}`,
    quickActions: 'إجراءات سريعة',
    noRecordTitle: 'لا يوجد سجل موظف',
    noRecordMessage: 'حسابك غير مرتبط بسجل موظف بعد. تواصل مع الموارد البشرية.',
  },
  attendance: {
    today: 'حضور اليوم',
    noShift: 'لا توجد وردية اليوم',
    noShiftHint: 'اليوم ليس من أيام عملك.',
    checkIn: 'الدخول',
    checkOut: 'الخروج',
    worked: 'ساعات العمل',
    late: 'التأخير',
    notRecorded: '—',
    holidayToday: (name) => `عطلة رسمية: ${name}`,
    nextShift: 'الوردية القادمة',
    totalWorked: 'إجمالي العمل',
    dailyAverage: 'المعدل اليومي',
    thisMonth: 'هذا الشهر',
    attendedOf: (a, w) => `حضرت ${a} من أصل ${w} من أيام العمل`,
    present: 'الحضور',
    lateDays: 'التأخير',
    absent: 'الغياب',
    onLeave: 'الإجازات',
    noDays: 'لم يُسجَّل أي حضور هذا الشهر بعد.',
    status: {
      present: 'حاضر',
      late: 'متأخر',
      absent: 'غائب',
      'on-leave': 'في إجازة',
      'half-day': 'نصف يوم',
      incomplete: 'غير مكتمل',
      scheduled: 'لم يبدأ',
    },
  },
  leave: {
    balances: 'أرصدة الإجازات',
    remaining: 'المتبقي',
    noLimit: 'بلا حد',
    usedOf: (u, a) => `المستخدم ${u} من ${a}`,
    pendingAmount: (n) => `قيد الانتظار: ${n}`,
    noBalances: 'لا توجد أرصدة إجازات بعد.',
    pendingRequests: 'الطلبات المعلّقة',
    noPending: 'لا توجد لديك طلبات بانتظار الموافقة.',
    pending: 'قيد الانتظار',
    days: arabicDays,
  },
  holidays: { title: 'العطل القادمة', empty: 'لا توجد عطل قادمة.' },
  notifications: {
    title: 'أحدث الإشعارات',
    empty: 'لا توجد لديك إشعارات.',
    unreadItem: 'غير مقروء',
    noUnread: 'قرأت كل الإشعارات.',
    markAll: 'تعليم الكل كمقروء',
    details: 'إشعار',
    open: 'فتح',
    noPush: 'تظهر الإشعارات هنا فقط. الإشعارات الفورية غير متاحة بعد.',
  },
};

export const MESSAGES: Localized<Messages> = { en, ar };

export const getMessages = (locale: Locale): Messages => MESSAGES[locale];
