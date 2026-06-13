/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  id: string; // Unique primary key (often matches Employee ID)
  
  // General & Identity Details
  employeeId: string;                 // "Employee ID"
  firstName: string;                  // "First Name"
  localName: string;                  // "Local Name"
  lastName: string;                   // "Last Name"
  fatherName: string;                 // "Father Name"
  motherName: string;                 // "Mother Name"
  gender: string;                     // "Gender"
  dateOfBirth: string;                // "Date Of Birth"
  religion: string;                   // "Religion"
  mobileNo: string;                   // "Mobile No"
  email: string;                      // "Email"
  address: string;                    // "Address"
  
  // Employment & Organization
  superior: string;                   // "Superior"
  cardNo: string;                     // "Card NO."
  department: string;                 // "Department"
  departmentCode: string;             // "Department Code"
  position: string;                   // "Position"
  employmentType: string;             // "Employment Type"
  hiredDate: string;                  // "Hired Date"
  placeOfPosting: string;             // "Place of Posting"
  assignType: string;                 // "Assign Type"
  workerCategory: string;             // "Worker Category"
  assistantManagerOpsHead: string;    // "Assistant Manager Operations/Head"
  typeUrbanRural: string;             // "Type (Urban/Rural)"
  areaCode: string;                   // "Area Code"
  area: string;                       // "Area"
  
  // Financial & Banking
  salaryRate: string;                 // "Salary Rate"
  branchCode: string;                 // "Branch Code"
  bankAccountNo: string;              // "Bank Account No"
  
  // Identity Credentials & Verification
  cnic: string;                       // "CNIC"
  cnicIssuanceDate: string;           // "CNIC Issuance Date"
  cnicExpDate: string;                // "CNIC Exp Date"
  ssCardStatus: string;               // "SS Card Status"
  ssCardNo: string;                   // "SS Card NO"
  policeVerification: string;         // "Police Verification"
  education: string;                  // "Education"
  
  // Warnings & Incidents
  warning: string;                    // "Warning"
  penaltyFineRemarks: string;         // "Penalty/Fine Rs./Remarks"
  
  // Appraisal/App Status & System Timestamps
  appStatus: string;                  // "APP Status"
  createdAt: string;
  updateTime: string;                 // "Update Time"
  
  // Metadata about available attachments
  hasProfilePic: boolean;
  hasCnicDoc: boolean;
  hasEducationDoc: boolean;
  hasOtherDoc: boolean;
  hasPoliceDoc: boolean;
}

export type AttachmentType = 'profilePic' | 'cnicDoc' | 'educationDoc' | 'policeDoc' | 'otherDoc';

export interface EmployeeAttachment {
  id: string; // format: `${employeeId}_${type}`
  employeeId: string;
  type: AttachmentType;
  fileName: string;
  fileType: string;
  fileSize: number;
  blob: Blob;
  uploadedAt: string;
}

export interface HRMSStats {
  totalStaff: number;
  activeStaff: number;
  onLeaveStaff: number;
  terminatedStaff: number;
  genderStats: { male: number; female: number; others: number };
  departmentStats: Record<string, number>;
  urbanRuralStats: { urban: number; rural: number };
  policeVerifiedCount: number;
  ssCardRegisteredCount: number;
}

export type UserRole = 'admin' | 'hr' | 'sentry';

export interface RolePermissions {
  viewDashboard: boolean;
  editStaff: boolean;
  deleteStaff: boolean;
  manageRegistry: boolean;
  manageDbOps: boolean;
  printBadges: boolean;
  configUserRights: boolean;
}

export interface UserAccount {
  username: string;
  email: string;
  userType: UserRole;
  fullName: string;
  passkey: string;
  securityQuestion: string;
  securityAnswer: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'info' | 'important' | 'celebration' | 'critical';
  date: string;
  author: string;
}

