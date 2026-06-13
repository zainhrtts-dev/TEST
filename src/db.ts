/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, EmployeeAttachment, AttachmentType } from './types';

const DB_NAME = 'HRMS_StaffDatabase';
const DB_VERSION = 1;
const EMPLOYEES_STORE = 'employees';
const ATTACHMENTS_STORE = 'attachments';

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Failed to open HRMS Local Database'));
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Store employee profile records
      if (!db.objectStoreNames.contains(EMPLOYEES_STORE)) {
        db.createObjectStore(EMPLOYEES_STORE, { keyPath: 'id' });
      }
      
      // Store document attachments as Blob payloads linked to Employee records
      if (!db.objectStoreNames.contains(ATTACHMENTS_STORE)) {
        db.createObjectStore(ATTACHMENTS_STORE, { keyPath: 'id' });
      }
    };
  });
}

export async function getAllEmployees(): Promise<Employee[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(EMPLOYEES_STORE, 'readonly');
    const store = transaction.objectStore(transaction.objectStoreNames[0]);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result as Employee[]);
    };

    request.onerror = () => {
      reject(new Error('Failed to query employees.'));
    };
  });
}

export async function getEmployeeById(id: string): Promise<Employee | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(EMPLOYEES_STORE, 'readonly');
    const store = transaction.objectStore(EMPLOYEES_STORE);
    const request = store.get(id);

    request.onsuccess = () => {
      resolve((request.result as Employee) || null);
    };

    request.onerror = () => {
      reject(new Error(`Failed to query employee profile with ID: ${id}`));
    };
  });
}

export async function saveEmployee(employee: Employee): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(EMPLOYEES_STORE, 'readwrite');
    const store = transaction.objectStore(EMPLOYEES_STORE);
    const request = store.put(employee);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error('Failed to save staff profile record.'));
    };
  });
}

export async function deleteEmployee(id: string): Promise<void> {
  const db = await openDB();
  
  // Delete attachments linked to this employee first
  await deleteEmployeeAttachments(id);

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(EMPLOYEES_STORE, 'readwrite');
    const store = transaction.objectStore(EMPLOYEES_STORE);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error('Failed to delete staff profile record.'));
    };
  });
}

export async function saveAttachment(attachment: EmployeeAttachment): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(ATTACHMENTS_STORE, 'readwrite');
    const store = transaction.objectStore(ATTACHMENTS_STORE);
    const request = store.put(attachment);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error('Failed to save document attachment in IndexedDB.'));
    };
  });
}

export async function getAttachment(employeeId: string, type: AttachmentType): Promise<EmployeeAttachment | null> {
  const db = await openDB();
  const attachmentId = `${employeeId}_${type}`;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(ATTACHMENTS_STORE, 'readonly');
    const store = transaction.objectStore(ATTACHMENTS_STORE);
    const request = store.get(attachmentId);

    request.onsuccess = () => {
      resolve((request.result as EmployeeAttachment) || null);
    };

    request.onerror = () => {
      reject(new Error(`Failed to load document of type: ${type}`));
    };
  });
}

export async function deleteAttachment(employeeId: string, type: AttachmentType): Promise<void> {
  const db = await openDB();
  const attachmentId = `${employeeId}_${type}`;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([EMPLOYEES_STORE, ATTACHMENTS_STORE], 'readwrite');
    
    // Delete document attachment
    const attachStore = transaction.objectStore(ATTACHMENTS_STORE);
    attachStore.delete(attachmentId);

    // Update employee flags
    const empStore = transaction.objectStore(EMPLOYEES_STORE);
    const empRequest = empStore.get(employeeId);

    empRequest.onsuccess = () => {
      const emp = empRequest.result as Employee;
      if (emp) {
        if (type === 'profilePic') emp.hasProfilePic = false;
        if (type === 'cnicDoc') emp.hasCnicDoc = false;
        if (type === 'educationDoc') emp.hasEducationDoc = false;
        if (type === 'policeDoc') emp.hasPoliceDoc = false;
        if (type === 'otherDoc') emp.hasOtherDoc = false;
        emp.updateTime = new Date().toISOString();
        empStore.put(emp);
      }
    };

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(new Error(`Failed to delete document of type: ${type}`));
    };
  });
}

async function deleteEmployeeAttachments(employeeId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(ATTACHMENTS_STORE, 'readwrite');
    const store = transaction.objectStore(ATTACHMENTS_STORE);
    const request = store.openCursor();

    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue | null>).result;
      if (cursor) {
        const attachment = cursor.value as EmployeeAttachment;
        if (attachment.employeeId === employeeId) {
          cursor.delete();
        }
        cursor.continue();
      } else {
        resolve();
      }
    };

    request.onerror = () => {
      reject(new Error('Failed to clean up employee attachments.'));
    };
  });
}

export async function clearAllData(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([EMPLOYEES_STORE, ATTACHMENTS_STORE], 'readwrite');
    transaction.objectStore(EMPLOYEES_STORE).clear();
    transaction.objectStore(ATTACHMENTS_STORE).clear();

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(new Error('Failed to purge local HRMS database.'));
    };
  });
}

// Helper to create circular dummy profile pics (SVG) represented as Blobs
function createDummySVGProfile(name: string, color: string): Blob {
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="100%" height="100%" fill="${color}"/>
    <circle cx="100" cy="100" r="70" fill="none" stroke="#ffffff" stroke-width="4" stroke-opacity="0.3"/>
    <text x="50%" y="55%" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="bold" dominant-baseline="middle">${initials}</text>
  </svg>`;
  return new Blob([svg], { type: 'image/svg+xml' });
}

// Dynamic Mock document generator
function createDummyDocument(name: string, title: string, text: string): Blob {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
    <rect width="100%" height="100%" fill="#fefefe" stroke="#ccc" stroke-width="10"/>
    <rect x="50" y="50" width="500" height="70" fill="#2d3748" rx="5"/>
    <text x="300" y="92" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="24" font-weight="bold">${title.toUpperCase()}</text>
    
    <text x="70" y="180" font-family="monospace" font-size="14" fill="#4a5568">VERIFIED EMPLOYEE DOCUMENT DIRECTORY</text>
    <line x1="70" y1="195" x2="530" y2="195" stroke="#cbd5e0" stroke-width="2"/>
    
    <text x="70" y="240" font-family="sans-serif" font-size="16" font-weight="bold" fill="#1a202c">Staff Subject:</text>
    <text x="200" y="240" font-family="sans-serif" font-size="16" fill="#2d3748">${name}</text>
    
    <text x="70" y="280" font-family="sans-serif" font-size="16" font-weight="bold" fill="#1a202c">Doc Category:</text>
    <text x="200" y="280" font-family="sans-serif" font-size="16" fill="#2d3748">${title}</text>
    
    <text x="70" y="325" font-family="sans-serif" font-size="14" font-weight="bold" fill="#4a5568">DOCUMENT COMPLIANCE SUMMARY:</text>
    
    <text x="70" y="370" font-family="sans-serif" font-size="15" fill="#2d3748">${text}</text>
    <text x="70" y="400" font-family="sans-serif" font-size="15" fill="#2d3748">This constitutes legitimate proof of certification maintained securely</text>
    <text x="70" y="430" font-family="sans-serif" font-size="15" fill="#2d3748">within the HRMS digital asset repository. Verified safe and clear.</text>
    
    <rect x="70" y="500" width="460" height="150" fill="#f7fafc" stroke="#e2e8f0" stroke-width="1" rx="5"/>
    <text x="90" y="535" font-family="sans-serif" font-size="14" font-weight="bold" fill="#4a5568">GOVERNMENT AND SECURITY STAMPS</text>
    <text x="90" y="570" font-family="monospace" font-size="12" fill="#718096">REGISTRY ID: #${Math.floor(100000 + Math.random() * 900000)}</text>
    <text x="90" y="600" font-family="monospace" font-size="12" fill="#718096">STATUS: VERIFIED SECURE & ORIGINAL</text>
    <text x="90" y="630" font-family="monospace" font-size="12" fill="#48bb78">POLICE VERIFICATION: COMPLIANT</text>
    
    <circle cx="450" cy="575" r="45" fill="none" stroke="#e53e3e" stroke-width="4" stroke-dasharray="5,5"/>
    <text x="450" y="572" text-anchor="middle" fill="#e53e3e" font-family="sans-serif" font-size="11" font-weight="bold">HRMS MASTER</text>
    <text x="450" y="587" text-anchor="middle" fill="#e53e3e" font-family="sans-serif" font-size="10" font-weight="bold">SEAL APPROVED</text>
    
    <line x1="70" y1="720" x2="250" y2="720" stroke="#a0aec0" stroke-width="1"/>
    <text x="70" y="740" font-family="sans-serif" font-size="12" fill="#718096">Authorized Registrar Signature</text>
    
    <text x="400" y="740" font-family="sans-serif" font-size="12" fill="#718096">Date: 2026-06-12</text>
  </svg>`;
  return new Blob([svg], { type: 'image/svg+xml' });
}

export async function loadDemoEmployees(): Promise<void> {
  const demoStaff: Employee[] = [
    {
      id: 'EMP-001',
      employeeId: 'EMP-001',
      firstName: 'Zain',
      localName: 'زین الحسن',
      lastName: 'Ul Hassan',
      fatherName: 'Muhammad Sadiq',
      motherName: 'Kausar Parveen',
      gender: 'Male',
      dateOfBirth: '1992-04-15',
      religion: 'Islam',
      mobileNo: '+92 300 1234567',
      email: 'zain.hr.tts@gmail.com',
      address: 'House 43-B, Street 5, Cavalry Ground, Lahore Cantt, Punjab, Pakistan',
      superior: 'Taimoor Shah (Director Ops)',
      cardNo: 'CRD-9481',
      department: 'Operations',
      departmentCode: 'OPS-LHR',
      position: 'Senior Operations Manager',
      employmentType: 'Full-Time Permanent',
      hiredDate: '2019-10-01',
      placeOfPosting: 'Headquarters Lahore',
      assignType: 'Direct Allocation',
      workerCategory: 'Executive',
      assistantManagerOpsHead: 'Naeem Akhtar (AM Ops)',
      typeUrbanRural: 'Urban',
      areaCode: 'LHR-042',
      area: 'Lahore Cantt',
      salaryRate: '145000',
      branchCode: 'HBL-0248',
      bankAccountNo: 'PK81HABB00024891048123',
      cnic: '35201-9483785-1',
      cnicIssuanceDate: '2015-08-12',
      cnicExpDate: '2028-08-11',
      ssCardStatus: 'Registered',
      ssCardNo: 'SS-LA-4819',
      policeVerification: 'Clear / Verified',
      education: 'Master of Business Administration (MBA)',
      warning: 'None',
      penaltyFineRemarks: 'Highly punctual, recently awarded Star Performance Bonus',
      appStatus: 'Active',
      createdAt: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      hasProfilePic: true,
      hasCnicDoc: true,
      hasEducationDoc: true,
      hasOtherDoc: false,
      hasPoliceDoc: true
    },
    {
      id: 'EMP-002',
      employeeId: 'EMP-002',
      firstName: 'Ayesha',
      localName: 'عائشہ خان',
      lastName: 'Khan',
      fatherName: 'Tariq Mehmood Khan',
      motherName: 'Nasreen Begum',
      gender: 'Female',
      dateOfBirth: '1995-11-23',
      religion: 'Islam',
      mobileNo: '+92 321 9876543',
      email: 'ayesha.khan@company.com',
      address: 'Flat 4A, Al-Ghurair Heights, Gulberg III, Lahore, Pakistan',
      superior: 'Zain Ul Hassan',
      cardNo: 'CRD-3184',
      department: 'Operations',
      departmentCode: 'OPS-LHR',
      position: 'Associate Operations Coordinator',
      employmentType: 'Full-Time Permanent',
      hiredDate: '2022-03-15',
      placeOfPosting: 'Headquarters Lahore',
      assignType: 'Direct Allocation',
      workerCategory: 'Staff',
      assistantManagerOpsHead: 'Naeem Akhtar (AM Ops)',
      typeUrbanRural: 'Urban',
      areaCode: 'LHR-042',
      area: 'Gulberg',
      salaryRate: '75000',
      branchCode: 'BAF-0918',
      bankAccountNo: 'PK12ALFH00091823102456',
      cnic: '35202-1234567-2',
      cnicIssuanceDate: '2018-05-20',
      cnicExpDate: '2028-05-19',
      ssCardStatus: 'Registered',
      ssCardNo: 'SS-LA-7281',
      policeVerification: 'Clear / Verified',
      education: 'Bachelor of Science in Information Technology',
      warning: 'None',
      penaltyFineRemarks: 'Excellent execution in inventory audits.',
      appStatus: 'Active',
      createdAt: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      hasProfilePic: true,
      hasCnicDoc: true,
      hasEducationDoc: true,
      hasOtherDoc: false,
      hasPoliceDoc: true
    },
    {
      id: 'EMP-003',
      employeeId: 'EMP-003',
      firstName: 'Sajid',
      localName: 'ساجد محمود',
      lastName: 'Mahmood',
      fatherName: 'Abdul Rehman',
      motherName: 'Safia Bibi',
      gender: 'Male',
      dateOfBirth: '1988-08-05',
      religion: 'Islam',
      mobileNo: '+92 333 4567890',
      email: 'sajid.m@company.com',
      address: 'Chah Miran, Lahore, Punjab, Pakistan',
      superior: 'Zain Ul Hassan',
      cardNo: 'CRD-2018',
      department: 'Logistics',
      departmentCode: 'LOG-SUB',
      position: 'Fleet Head Supervisor',
      employmentType: 'Contractual Officer',
      hiredDate: '2020-01-10',
      placeOfPosting: 'Raiwind Depot',
      assignType: 'Outposted Staff',
      workerCategory: 'Technical Staff',
      assistantManagerOpsHead: 'Sikandar Hayat',
      typeUrbanRural: 'Rural',
      areaCode: 'LHR-RND',
      area: 'Raiwind Subbranch',
      salaryRate: '60000',
      branchCode: 'UBL-0391',
      bankAccountNo: 'PK45UNIL00039102914812',
      cnic: '35201-9871234-5',
      cnicIssuanceDate: '2016-01-22',
      cnicExpDate: '2026-01-21',
      ssCardStatus: 'Pending',
      ssCardNo: 'N/A',
      policeVerification: 'Clear / Verified',
      education: 'D.A.E. Mechanical Engineering',
      warning: 'Verbal warning for delayed roster submission on 2025-11-12',
      penaltyFineRemarks: 'Deducted Rs. 1,000 in Feb-2025 for minor field vehicle scratch',
      appStatus: 'Active',
      createdAt: new Date().toISOString(),
      updateTime: new Date().toISOString(),
      hasProfilePic: true,
      hasCnicDoc: true,
      hasEducationDoc: true,
      hasOtherDoc: false,
      hasPoliceDoc: true
    }
  ];

  for (const emp of demoStaff) {
    await saveEmployee(emp);

    // Save mock Attachments
    const picBlob = createDummySVGProfile(`${emp.firstName} ${emp.lastName}`, emp.gender === 'Male' ? '#1a365d' : '#805ad5');
    await saveAttachment({
      id: `${emp.id}_profilePic`,
      employeeId: emp.id,
      type: 'profilePic',
      fileName: 'avatar.svg',
      fileType: 'image/svg+xml',
      fileSize: picBlob.size,
      blob: picBlob,
      uploadedAt: new Date().toISOString()
    });

    const cnicBlob = createDummyDocument(
      `${emp.firstName} ${emp.lastName}`,
      'CNIC Secondary Copy',
      `This certifies that CNIC #${emp.cnic} is verified and authentic.`
    );
    await saveAttachment({
      id: `${emp.id}_cnicDoc`,
      employeeId: emp.id,
      type: 'cnicDoc',
      fileName: 'cnic_scan.svg',
      fileType: 'image/svg+xml',
      fileSize: cnicBlob.size,
      blob: cnicBlob,
      uploadedAt: new Date().toISOString()
    });

    const eduBlob = createDummyDocument(
      `${emp.firstName} ${emp.lastName}`,
      'Academic Degree Scan',
      `Verified Certificate of: ${emp.education}. Handled by Registrar.`
    );
    await saveAttachment({
      id: `${emp.id}_educationDoc`,
      employeeId: emp.id,
      type: 'educationDoc',
      fileName: 'education_degree.svg',
      fileType: 'image/svg+xml',
      fileSize: eduBlob.size,
      blob: eduBlob,
      uploadedAt: new Date().toISOString()
    });

    const policeBlob = createDummyDocument(
      `${emp.firstName} ${emp.lastName}`,
      'Police Verification Report',
      `POLICE STATION REPORT: Verified clear under fingerprint analysis. Zero criminal records.`
    );
    await saveAttachment({
      id: `${emp.id}_policeDoc`,
      employeeId: emp.id,
      type: 'policeDoc',
      fileName: 'police_verification.svg',
      fileType: 'image/svg+xml',
      fileSize: policeBlob.size,
      blob: policeBlob,
      uploadedAt: new Date().toISOString()
    });
  }
}
