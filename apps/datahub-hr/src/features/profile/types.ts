import type { NamedRef, PersonName } from '@/types/common';

/* The employee's own record, in the Admin Portal's `Employee` shapes (drafts of the future HR backend). */

export type EmploymentStatus = 'active' | 'inactive';
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'temporary' | 'intern';
export type Gender = 'male' | 'female';
export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';
export type Relationship = 'spouse' | 'parent' | 'sibling' | 'child' | 'relative' | 'friend';

export interface EmergencyContact {
  name: string;
  relationship: Relationship;
  phone: string;
  alternativePhone: string;
}

export interface PersonalDetails {
  dateOfBirth: string;
  gender: Gender;
  /** ISO 3166-1 alpha-2. */
  nationality: string;
  maritalStatus: MaritalStatus;
  personalEmail: string;
  phone: string;
  alternativePhone: string;
  address: string;
  city: string;
  country: string;
  emergencyContact: EmergencyContact;
}

export interface MyProfile {
  id: string;
  employeeNumber: string;
  name: PersonName;
  workEmail: string;
  /** No photo storage yet: always null (the app shows initials). */
  photoUrl: null;
  department: NamedRef;
  position: NamedRef;
  location: NamedRef;
  manager: NamedRef | null;
  hireDate: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  contractStartDate: string;
  contractEndDate: string | null;
  probationEndDate: string | null;
  personal: PersonalDetails;
}
