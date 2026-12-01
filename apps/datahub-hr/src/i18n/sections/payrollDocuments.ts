import type { Localized } from '@datahub/shared-types';
import type { DocumentStatus } from '@/features/documents/types';

export interface PayrollMessages {
  title: string;
  payslip: string;
  salary: string;
  history: string;
  empty: string;
  number: string;
  period: string;
  paymentDate: string;
  paymentStatus: string;
  earnings: string;
  deductions: string;
  gross: string;
  totalDeductions: string;
  net: string;
  print: string;
  printFailed: string;
  fictional: string;
  status: { approved: string; paid: string };
}

export interface DocumentMessages {
  title: string;
  details: string;
  empty: string;
  uploadHint: string;
  category: string;
  reference: string;
  number: string;
  issueDate: string;
  expiry: string;
  noExpiry: string;
  expiresOn: (date: string) => string;
  expiredOn: (date: string) => string;
  expiresSoon: (date: string, days: string) => string;
  replacementRequested: string;
  files: string;
  size: (kilobytes: string) => string;
  noDownload: string;
  status: Record<DocumentStatus, string>;
}

export const payrollMessages: Localized<PayrollMessages> = {
  en: {
    title: 'Payslips',
    payslip: 'Payslip',
    salary: 'Current monthly salary',
    history: 'Payment history',
    empty: 'No payslips yet.',
    number: 'Payslip number',
    period: 'Pay period',
    paymentDate: 'Payment date',
    paymentStatus: 'Payment status',
    earnings: 'Earnings',
    deductions: 'Deductions',
    gross: 'Gross pay',
    totalDeductions: 'Total deductions',
    net: 'Net pay',
    print: 'Print or save as PDF',
    printFailed: 'The payslip was not printed or saved.',
    fictional: 'All salary figures are fictional examples. No payment is made.',
    status: { approved: 'Approved', paid: 'Paid' },
  },
  ar: {
    title: 'قسائم الراتب',
    payslip: 'قسيمة الراتب',
    salary: 'الراتب الشهري الحالي',
    history: 'سجل الدفعات',
    empty: 'لا توجد قسائم راتب بعد.',
    number: 'رقم القسيمة',
    period: 'فترة الراتب',
    paymentDate: 'تاريخ الدفع',
    paymentStatus: 'حالة الدفع',
    earnings: 'المستحقات',
    deductions: 'الاقتطاعات',
    gross: 'إجمالي الراتب',
    totalDeductions: 'إجمالي الاقتطاعات',
    net: 'صافي الراتب',
    print: 'طباعة أو حفظ كملف PDF',
    printFailed: 'لم تُطبع القسيمة ولم تُحفظ.',
    fictional: 'جميع أرقام الرواتب أمثلة وهمية، ولا يتم أي دفع.',
    status: { approved: 'معتمد', paid: 'مدفوع' },
  },
};

export const documentMessages: Localized<DocumentMessages> = {
  en: {
    title: 'My documents',
    details: 'Document',
    empty: 'No documents yet.',
    uploadHint: 'HR adds documents. Uploading from the app is not available.',
    category: 'Category',
    reference: 'Reference',
    number: 'Document number',
    issueDate: 'Issue date',
    expiry: 'Expiry',
    noExpiry: 'No expiry date',
    expiresOn: (d) => `Expires ${d}`,
    expiredOn: (d) => `Expired ${d}`,
    expiresSoon: (d, n) => `Expires ${d} (days left: ${n})`,
    replacementRequested: 'HR asked for a newer version.',
    files: 'Files',
    size: (n) => `${n} KB`,
    noDownload: 'Preview and download are not available: files are simulated and nothing is stored.',
    status: { 'pending-review': 'In review', verified: 'Verified', rejected: 'Rejected', expired: 'Expired' },
  },
  ar: {
    title: 'مستنداتي',
    details: 'المستند',
    empty: 'لا توجد مستندات بعد.',
    uploadHint: 'تضيف الموارد البشرية المستندات. الرفع من التطبيق غير متاح.',
    category: 'الفئة',
    reference: 'المرجع',
    number: 'رقم المستند',
    issueDate: 'تاريخ الإصدار',
    expiry: 'الانتهاء',
    noExpiry: 'بلا تاريخ انتهاء',
    expiresOn: (d) => `ينتهي في ${d}`,
    expiredOn: (d) => `انتهى في ${d}`,
    expiresSoon: (d, n) => `ينتهي في ${d} (الأيام المتبقية: ${n})`,
    replacementRequested: 'طلبت الموارد البشرية نسخة أحدث.',
    files: 'الملفات',
    size: (n) => `${n} كيلوبايت`,
    noDownload: 'المعاينة والتنزيل غير متاحين: الملفات محاكاة ولا يُخزَّن شيء.',
    status: { 'pending-review': 'قيد المراجعة', verified: 'موثّق', rejected: 'مرفوض', expired: 'منتهٍ' },
  },
};
