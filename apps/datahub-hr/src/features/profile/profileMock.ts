import type { MyProfile } from '@/features/profile/types';
import { ApiError } from '@/services/api/types';

/*
 * SIMULATED, FICTIONAL employee records with the Admin Portal's demo ids, names, departments and positions. Personal
 * details are invented here (`.example` e-mails, "000" phone block). The two apps' data is NOT synchronised.
 *
 * The owner receives their own personal details. The Admin Portal only rules on reading OTHER people's
 * (`hr.employees.view.personal`); the future backend must confirm self-access.
 */

const HEADQUARTERS = { id: 'loc-01', name: { en: 'Amman Headquarters', ar: 'المقر الرئيسي - عمّان' } };

const DEMO_EMPLOYEES: readonly MyProfile[] = [
  {
    id: 'emp-0025',
    employeeNumber: 'EMP-0025',
    name: { first: { en: 'Sami', ar: 'سامي' }, last: { en: 'Odeh', ar: 'عودة' } },
    workEmail: 'sami.odeh@staff.datahubhr.test',
    photoUrl: null,
    department: { id: 'dep-eng-swd', name: { en: 'Software Development', ar: 'تطوير البرمجيات' } },
    position: { id: 'pos-03', name: { en: 'Software Engineer', ar: 'مهندس برمجيات' } },
    location: HEADQUARTERS,
    manager: { id: 'emp-0013', name: { en: 'Laila Masri', ar: 'ليلى المصري' } },
    hireDate: '2023-08-13',
    employmentType: 'full-time',
    status: 'active',
    contractStartDate: '2023-08-13',
    contractEndDate: null,
    probationEndDate: null,
    personal: {
      dateOfBirth: '1996-04-18',
      gender: 'male',
      nationality: 'JO',
      maritalStatus: 'single',
      personalEmail: 'samiodeh@mail.example',
      phone: '+962 77 000 0025',
      alternativePhone: '',
      address: 'Building 12, Street 7',
      city: 'Amman',
      country: 'JO',
      emergencyContact: { name: 'Hala Odeh', relationship: 'sibling', phone: '+962 78 000 0125', alternativePhone: '' },
    },
  },
  {
    id: 'emp-0001',
    employeeNumber: 'EMP-0001',
    name: { first: { en: 'Dana', ar: 'دانا' }, last: { en: 'Yousef', ar: 'يوسف' } },
    workEmail: 'dana.yousef@staff.datahubhr.test',
    photoUrl: null,
    department: { id: 'dep-eng', name: { en: 'Engineering', ar: 'الهندسة' } },
    position: { id: 'pos-01', name: { en: 'Engineering Manager', ar: 'مدير هندسة' } },
    location: HEADQUARTERS,
    manager: null,
    hireDate: '2019-03-10',
    employmentType: 'full-time',
    status: 'active',
    contractStartDate: '2019-03-10',
    contractEndDate: null,
    probationEndDate: null,
    personal: {
      dateOfBirth: '1987-09-02',
      gender: 'female',
      nationality: 'JO',
      maritalStatus: 'married',
      personalEmail: 'danayousef@mail.example',
      phone: '+962 79 000 0001',
      alternativePhone: '+962 77 000 0101',
      address: 'Building 3, Street 21',
      city: 'Amman',
      country: 'JO',
      emergencyContact: { name: 'Fadi Yousef', relationship: 'spouse', phone: '+962 78 000 0201', alternativePhone: '' },
    },
  },
];

/** A fictional team member without a sign-in account: work data from the Admin Portal, invented contact data. */
function teamMember(
  id: string,
  first: [string, string],
  last: [string, string],
  gender: 'female' | 'male',
  department: MyProfile['department'],
  position: MyProfile['position'],
  manager: MyProfile['manager'],
  hireDate: string,
): MyProfile {
  const number = id.slice(4);
  return {
    id,
    employeeNumber: `EMP-${number}`,
    name: { first: { en: first[0], ar: first[1] }, last: { en: last[0], ar: last[1] } },
    workEmail: `${first[0]}.${last[0]}@staff.datahubhr.test`.toLowerCase(),
    photoUrl: null,
    department,
    position,
    location: HEADQUARTERS,
    manager,
    hireDate,
    employmentType: 'full-time',
    status: 'active',
    contractStartDate: hireDate,
    contractEndDate: null,
    probationEndDate: null,
    personal: {
      dateOfBirth: '1992-01-15',
      gender,
      nationality: 'JO',
      maritalStatus: 'single',
      personalEmail: `member${number}@mail.example`,
      phone: `+962 77 000 ${number}`,
      alternativePhone: '',
      address: 'Building 1, Street 1',
      city: 'Amman',
      country: 'JO',
      emergencyContact: { name: 'Example Contact', relationship: 'relative', phone: `+962 78 000 ${number}`, alternativePhone: '' },
    },
  };
}

const SOFTWARE = { id: 'dep-eng-swd', name: { en: 'Software Development', ar: 'تطوير البرمجيات' } };
const MOBILE = { id: 'dep-eng-mob', name: { en: 'Mobile Development', ar: 'تطوير تطبيقات الهاتف' } };
const DANA = { id: 'emp-0001', name: { en: 'Dana Yousef', ar: 'دانا يوسف' } };

const EMPLOYEES: readonly MyProfile[] = [
  ...DEMO_EMPLOYEES,
  teamMember('emp-0013', ['Laila', 'ليلى'], ['Masri', 'المصري'], 'female', SOFTWARE, { id: 'pos-02', name: { en: 'Senior Software Engineer', ar: 'مهندس برمجيات أول' } }, DANA, '2019-04-07'),
  teamMember('emp-0014', ['Hani', 'هاني'], ['Awad', 'عوض'], 'male', MOBILE, { id: 'pos-05', name: { en: 'Mobile Developer', ar: 'مطور تطبيقات الهاتف' } }, DANA, '2021-05-23'),
];

/** Departments each manager is responsible for, subdepartments included (the Admin Portal's hierarchy). */
const MANAGED_UNITS: Readonly<Record<string, readonly string[]>> = { 'emp-0001': ['dep-eng', 'dep-eng-swd', 'dep-eng-mob'] };

export const allEmployees = () => EMPLOYEES;

export const fullName = ({ name }: MyProfile) => ({ en: `${name.first.en} ${name.last.en}`, ar: `${name.first.ar} ${name.last.ar}` });

/** The people in the departments an employee manages (never the manager themselves). */
export const teamOf = (managerId: string): MyProfile[] =>
  EMPLOYEES.filter((e) => e.id !== managerId && MANAGED_UNITS[managerId]?.includes(e.department.id));

/** User account → employee record (the backend links them; same ids as the Admin Portal's demo directory). */
const ACCOUNT_EMPLOYEE: Readonly<Record<string, string>> = { 'usr-0004': 'emp-0001', 'usr-0005': 'emp-0025' };

/** The employee linked to an account, if any. */
export const linkedEmployee = (userId: string) => EMPLOYEES.find((e) => e.id === ACCOUNT_EMPLOYEE[userId]);

/** Who hears about an employee's requests: the direct manager and whoever manages their department. */
export function approversOf(employee: MyProfile): string[] {
  const unitManagers = Object.keys(MANAGED_UNITS).filter((id) => MANAGED_UNITS[id]!.includes(employee.department.id));
  return [...new Set([...(employee.manager ? [employee.manager.id] : []), ...unitManagers])].filter((id) => id !== employee.id);
}

/** The account of an employee, if they have one. */
export const userOf = (employeeId: string) => Object.keys(ACCOUNT_EMPLOYEE).find((u) => ACCOUNT_EMPLOYEE[u] === employeeId);

/** The signed-in user's own record. A user without an employee record gets `NOT_FOUND`. */
export function employeeOf(userId: string): MyProfile {
  const record = EMPLOYEES.find((e) => e.id === ACCOUNT_EMPLOYEE[userId]);
  if (!record) throw new ApiError('NOT_FOUND', 'No employee record is linked to this account');
  return record;
}
