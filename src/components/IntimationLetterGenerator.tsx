/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { getAllEmployees, saveEmployee } from '../db';
import { Employee } from '../types';
import { 
  FileText, Printer, Plus, Trash2, Edit2, CheckCircle2, 
  HelpCircle, Search, RefreshCw, UserCheck, UserMinus, RefreshCcw, Landmark, ClipboardCopy, Database, Download 
} from 'lucide-react';

interface LetterMeta {
  refNo: string;
  toName: string;
  toDesignation: string;
  toOrg: string;
  subject: string;
  salutation: string;
  introText: string;
  signatoryName: string;
  signatoryTitle: string;
  dateStr: string;
}

interface LetterEmployee {
  id: string; // unique local ID
  employeeId?: string;
  name: string;
  fatherName: string;
  designation: string;
  cnic: string;
  cellNo: string;
  ucSector: string;
  attendancePoint: string;
  newAttendancePoint?: string; // only for transfers
  assignType: string;
}

interface IntimationLetterGeneratorProps {
  onSyncSuccess?: () => void;
}

export default function IntimationLetterGenerator({ onSyncSuccess }: IntimationLetterGeneratorProps = {}) {
  const [employeesPool, setEmployeesPool] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Letter metadata state
  const [meta, setMeta] = useState<LetterMeta>({
    refNo: '368RO-0153/MLP/SWM/HR',
    toName: 'To,',
    toDesignation: 'The Manager IT',
    toOrg: 'FWMC, Faisalabad',
    subject: 'Intimation Regarding Replacement / Transfer of Field Staff in Tehsil Toba Tek Singh',
    salutation: 'Dear Sir,',
    introText: 'With reference to the subject cited above, it is hereby informed that the following field staff have been Replaced / Transferred with effect from June 08, 2026, in accordance with operational requirement.',
    signatoryName: 'Muhammad Adeel',
    signatoryTitle: 'Project Manager',
    dateStr: '2026-06-08'
  });

  // The 3 tables requested
  const [joiners, setJoiners] = useState<LetterEmployee[]>([
    {
      id: 'j-1',
      name: 'Ali Raza',
      fatherName: 'Muhammad Bakhsh',
      designation: 'Sanitary Worker',
      cnic: '33303-8555472-7',
      cellNo: '0340-1040262',
      ucSector: 'UC-46, 285/GB Rajana, Toba Tek Singh',
      attendancePoint: 'UC-46, 285/GB Rajana, Toba Tek Singh',
      assignType: 'Manual Sweeping'
    }
  ]);

  const [leavers, setLeavers] = useState<LetterEmployee[]>([
    {
      id: 'l-1',
      name: 'Muhammad Bakhsh',
      fatherName: 'Wali Muhammad',
      designation: 'Sanitary Worker',
      cnic: '33303-5954174-3',
      cellNo: '—',
      ucSector: 'UC-46, 285/GB Rajana, Toba Tek Singh',
      attendancePoint: 'UC-46, 285/GB Rajana, Toba Tek Singh',
      assignType: 'Manual Sweeping'
    }
  ]);

  const [transfers, setTransfers] = useState<LetterEmployee[]>([
    {
      id: 't-1',
      name: 'Muhammad Shaban',
      fatherName: 'Muhammad Ilyas',
      designation: 'Sanitary Worker',
      cnic: '33303-5410525-1',
      cellNo: '—',
      ucSector: 'UC-39, Chak 251/GB, Toba Tek Singh',
      attendancePoint: 'UC-39, Chak 251/GB, Toba Tek Singh',
      newAttendancePoint: 'UC-44, Chak 269/GB, Toba Tek Singh',
      assignType: 'Manual Sweeping'
    }
  ]);

  // Section visibility selection
  const [showJoiners, setShowJoiners] = useState(true);
  const [showLeavers, setShowLeavers] = useState(true);
  const [showTransfers, setShowTransfers] = useState(true);

  // Active category tab for adding staff: 'joiner' | 'leaver' | 'transfer'
  const [targetCategory, setTargetCategory] = useState<'joiner' | 'leaver' | 'transfer'>('joiner');

  // Success indicator message
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Load physical staff from DB to match
  useEffect(() => {
    async function loadPool() {
      try {
        const pool = await getAllEmployees();
        setEmployeesPool(pool);
      } catch (e) {
        console.error('Failed to query personnel indexedDB:', e);
      }
    }
    loadPool();
  }, []);

  // Filter local database pool
  const filteredPool = employeesPool.filter(emp => {
    const s = searchTerm.toLowerCase();
    return (
      emp.firstName.toLowerCase().includes(s) ||
      emp.lastName.toLowerCase().includes(s) ||
      emp.employeeId.toLowerCase().includes(s) ||
      (emp.localName?.toLowerCase() || '').includes(s) ||
      (emp.cnic || '').includes(s)
    );
  });

  // Pull individual from database into selected category list
  const handleSelectFromPool = (emp: Employee) => {
    const newRecord: LetterEmployee = {
      id: `${targetCategory}-${Date.now()}`,
      employeeId: emp.employeeId,
      name: `${emp.firstName} ${emp.lastName}`.trim(),
      fatherName: emp.fatherName || '—',
      designation: emp.position || 'Sanitary Worker',
      cnic: emp.cnic || '—',
      cellNo: emp.mobileNo || '—',
      ucSector: emp.area || emp.placeOfPosting || '—',
      attendancePoint: emp.placeOfPosting || emp.area || '—',
      newAttendancePoint: targetCategory === 'transfer' ? emp.placeOfPosting || '—' : undefined,
      assignType: emp.assignType || 'Manual Sweeping'
    };

    if (targetCategory === 'joiner') {
      setJoiners(prev => [...prev, newRecord]);
      triggerFeedback(`Added "${newRecord.name}" to Joiners table`);
    } else if (targetCategory === 'leaver') {
      setLeavers(prev => [...prev, newRecord]);
      triggerFeedback(`Added "${newRecord.name}" to Leavers table`);
    } else {
      setTransfers(prev => [...prev, newRecord]);
      triggerFeedback(`Added "${newRecord.name}" to Transfers table`);
    }
  };

  // Add generic custom empty row
  const handleAddManualRow = () => {
    const newRecord: LetterEmployee = {
      id: `${targetCategory}-${Date.now()}`,
      name: 'Enter Name',
      fatherName: 'Enter Father Name',
      designation: 'Sanitary Worker',
      cnic: '00000-0000000-0',
      cellNo: '0300-0000000',
      ucSector: 'UC-',
      attendancePoint: 'UC-',
      newAttendancePoint: targetCategory === 'transfer' ? 'UC-' : undefined,
      assignType: 'Manual Sweeping'
    };

    if (targetCategory === 'joiner') {
      setJoiners(prev => [...prev, newRecord]);
    } else if (targetCategory === 'leaver') {
      setLeavers(prev => [...prev, newRecord]);
    } else {
      setTransfers(prev => [...prev, newRecord]);
    }
    triggerFeedback(`Appended manually created row`);
  };

  const handleDeleteRow = (category: 'joiner' | 'leaver' | 'transfer', rowId: string) => {
    if (category === 'joiner') {
      setJoiners(prev => prev.filter(r => r.id !== rowId));
    } else if (category === 'leaver') {
      setLeavers(prev => prev.filter(r => r.id !== rowId));
    } else {
      setTransfers(prev => prev.filter(r => r.id !== rowId));
    }
    triggerFeedback(`Removed row item`);
  };

  const handleCellEdit = (category: 'joiner' | 'leaver' | 'transfer', rowId: string, field: keyof LetterEmployee, value: string) => {
    const updateHandler = (prev: LetterEmployee[]) => 
      prev.map(r => r.id === rowId ? { ...r, [field]: value } : r);

    if (category === 'joiner') {
      setJoiners(updateHandler);
    } else if (category === 'leaver') {
      setLeavers(updateHandler);
    } else {
      setTransfers(updateHandler);
    }
  };

  const triggerFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const executePrint = () => {
    window.print();
  };

  const exportToWord = () => {
    const escapeHtml = (str: string) => (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    
    let htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <title>Intimation Letter - ${escapeHtml(meta.refNo)}</title>
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        body {
          font-family: 'Arial', 'Helvetica Neue', Helvetica, sans-serif;
          font-size: 11pt;
          line-height: 1.5;
          color: #1a1a1a;
          margin: 1in;
        }
        .header-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24pt;
        }
        .header-table td {
          border: none;
          padding: 0;
          font-family: 'Arial', sans-serif;
          font-size: 11pt;
          color: #333333;
        }
        .recipient-block {
          margin-bottom: 24pt;
          font-size: 11pt;
        }
        .recipient-title {
          font-weight: bold;
        }
        .subject-container {
          background-color: #f3f4f6;
          border-left: 4px solid #111827;
          padding: 10pt;
          margin-bottom: 20pt;
        }
        .subject-label {
          font-family: 'Arial', sans-serif;
          font-size: 9.5pt;
          font-weight: bold;
          color: #4b5563;
        }
        .subject-title {
          font-size: 11pt;
          font-weight: bold;
          text-transform: uppercase;
          margin-top: 4pt;
          color: #000000;
        }
        .salutation {
          font-weight: bold;
          margin-bottom: 12pt;
        }
        .intro-text {
          margin-bottom: 24pt;
          text-align: justify;
        }
        h3.section-header {
          font-size: 11pt;
          font-weight: bold;
          text-transform: uppercase;
          color: #111827;
          border-bottom: 2px solid #e5e7eb;
          padding-bottom: 4px;
          margin-top: 24pt;
          margin-bottom: 8pt;
        }
        .data-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20pt;
        }
        .data-table th {
          background-color: #0f172a;
          color: #ffffff;
          font-size: 9pt;
          font-weight: bold;
          text-transform: uppercase;
          border: 1px solid #475569;
          padding: 6pt 4pt;
          text-align: left;
        }
        .data-table td {
          border: 1px solid #cbd5e1;
          padding: 6pt 4pt;
          font-size: 9.5pt;
          vertical-align: top;
        }
        .font-bold {
          font-weight: bold;
        }
        .font-mono {
          font-family: 'Courier New', Courier, monospace;
        }
        .signatory-container {
          margin-top: 48pt;
          font-size: 11pt;
        }
        .signature-line {
          border-bottom: 1px solid #999999;
          width: 2.5in;
          margin-bottom: 6pt;
        }
      </style>
    </head>
    <body>
      <!-- Ref No & Date -->
      <table class="header-table">
        <tr>
          <td style="text-align: left; font-weight: bold;">Ref. No: ${escapeHtml(meta.refNo)}</td>
          <td style="text-align: right; font-weight: bold;">Date: ${escapeHtml(meta.dateStr)}</td>
        </tr>
      </table>

      <!-- Recipient Block -->
      <div class="recipient-block">
        <div class="recipient-title">${escapeHtml(meta.toName)}</div>
        <div style="font-weight: bold; padding-left: 15pt;">${escapeHtml(meta.toDesignation)}</div>
        <div style="padding-left: 15pt; color: #4b5563;">${escapeHtml(meta.toOrg)}</div>
      </div>

      <!-- Subject Box -->
      <div class="subject-container">
        <div class="subject-label">SUBJECT:</div>
        <div class="subject-title">${escapeHtml(meta.subject)}</div>
      </div>

      <!-- Salutation -->
      <div class="salutation">${escapeHtml(meta.salutation)}</div>

      <!-- Intro Text -->
      <div class="intro-text">${escapeHtml(meta.introText)}</div>
    `;

    // Added Section
    if (showJoiners && joiners.length > 0) {
      htmlContent += `
      <h3 class="section-header">Needs to be added to the portal (New Joiners)</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Name</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Father Name</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Designation</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">CNIC</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Cell No</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">UC No / Sector</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Attendance Point</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Assign Type</th>
          </tr>
        </thead>
        <tbody>
      `;
      joiners.forEach(row => {
        htmlContent += `
          <tr>
            <td style="border: 1px solid #cbd5e1; font-weight: bold;">${escapeHtml(row.name)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.fatherName)}</td>
            <td style="border: 1px solid #cbd5e1; font-style: italic;">${escapeHtml(row.designation)}</td>
            <td style="border: 1px solid #cbd5e1; font-family: 'Courier New', monospace;">${escapeHtml(row.cnic)}</td>
            <td style="border: 1px solid #cbd5e1; font-family: 'Courier New', monospace;">${escapeHtml(row.cellNo)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.ucSector)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.attendancePoint)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.assignType)}</td>
          </tr>
        `;
      });
      htmlContent += `
        </tbody>
      </table>
      `;
    }

    // Leavers Section
    if (showLeavers && leavers.length > 0) {
      htmlContent += `
      <h3 class="section-header">Need to be Removed from the Portal (Left Staff)</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Name</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Father Name</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Designation</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">CNIC</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">UC No / Sector</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Attendance Point</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Assign Type</th>
          </tr>
        </thead>
        <tbody>
      `;
      leavers.forEach(row => {
        htmlContent += `
          <tr>
            <td style="border: 1px solid #cbd5e1; font-weight: bold;">${escapeHtml(row.name)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.fatherName)}</td>
            <td style="border: 1px solid #cbd5e1; font-style: italic;">${escapeHtml(row.designation)}</td>
            <td style="border: 1px solid #cbd5e1; font-family: 'Courier New', monospace;">${escapeHtml(row.cnic)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.ucSector)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.attendancePoint)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.assignType)}</td>
          </tr>
        `;
      });
      htmlContent += `
        </tbody>
      </table>
      `;
    }

    // Transfers Section
    if (showTransfers && transfers.length > 0) {
      htmlContent += `
      <h3 class="section-header">Need to Transfer Duty Stations</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Name</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Father Name</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Designation</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">CNIC</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">UC No / Sector</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Current Attendance Point</th>
            <th style="background-color: #0d9488; color: #ffffff; border: 1px solid #475569;">New Attendance Point</th>
            <th style="background-color: #0f172a; color: #ffffff; border: 1px solid #475569;">Assign Type</th>
          </tr>
        </thead>
        <tbody>
      `;
      transfers.forEach(row => {
        htmlContent += `
          <tr>
            <td style="border: 1px solid #cbd5e1; font-weight: bold;">${escapeHtml(row.name)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.fatherName)}</td>
            <td style="border: 1px solid #cbd5e1; font-style: italic;">${escapeHtml(row.designation)}</td>
            <td style="border: 1px solid #cbd5e1; font-family: 'Courier New', monospace;">${escapeHtml(row.cnic)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.ucSector)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.attendancePoint)}</td>
            <td style="border: 1px solid #cbd5e1; font-weight: bold; color: #0d9488;">${escapeHtml(row.newAttendancePoint)}</td>
            <td style="border: 1px solid #cbd5e1;">${escapeHtml(row.assignType)}</td>
          </tr>
        `;
      });
      htmlContent += `
        </tbody>
      </table>
      `;
    }

    // Signatory
    htmlContent += `
      <div class="signatory-container">
        <div class="signature-line"></div>
        <div class="font-bold">${escapeHtml(meta.signatoryName)}</div>
        <div style="color: #4b5563;">${escapeHtml(meta.signatoryTitle)}</div>
      </div>
    </body>
    </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); 
    const safeRef = meta.refNo.replace(/[^a-zA-Z0-9]/g, '_');
    link.href = url;
    link.download = `Intimation_Letter_${safeRef}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    triggerFeedback("Downloaded MS Word document successfully!");
  };

  // Template pre-fill helper keys
  const handleRestoreTemplate = () => {
    if (window.confirm("Restore original Faisalabad IT Intimation memo templates?")) {
      setMeta({
        refNo: '368RO-0153/MLP/SWM/HR',
        toName: 'To,',
        toDesignation: 'The Manager IT',
        toOrg: 'FWMC, Faisalabad',
        subject: 'Intimation Regarding Replacement / Transfer of Field Staff in Tehsil Toba Tek Singh',
        salutation: 'Dear Sir,',
        introText: 'With reference to the subject cited above, it is hereby informed that the following field staff have been Replaced / Transferred with effect from June 08, 2026, in accordance with operational requirement.',
        signatoryName: 'Muhammad Adeel',
        signatoryTitle: 'Project Manager',
        dateStr: '2026-06-08'
      });
      // Restore core staff records
      setJoiners([
        {
          id: 'j-1',
          name: 'Ali Raza',
          fatherName: 'Muhammad Bakhsh',
          designation: 'Sanitary Worker',
          cnic: '33303-8555472-7',
          cellNo: '0340-1040262',
          ucSector: 'UC-46, 285/GB Rajana, Toba Tek Singh',
          attendancePoint: 'UC-46, 285/GB Rajana, Toba Tek Singh',
          assignType: 'Manual Sweeping'
        }
      ]);
      setLeavers([
        {
          id: 'l-1',
          name: 'Muhammad Bakhsh',
          fatherName: 'Wali Muhammad',
          designation: 'Sanitary Worker',
          cnic: '33303-5954174-3',
          cellNo: '—',
          ucSector: 'UC-46, 285/GB Rajana, Toba Tek Singh',
          attendancePoint: 'UC-46, 285/GB Rajana, Toba Tek Singh',
          assignType: 'Manual Sweeping'
        }
      ]);
      setTransfers([
        {
          id: 't-1',
          name: 'Muhammad Shaban',
          fatherName: 'Muhammad Ilyas',
          designation: 'Sanitary Worker',
          cnic: '33303-5410525-1',
          cellNo: '—',
          ucSector: 'UC-39, Chak 251/GB, Toba Tek Singh',
          attendancePoint: 'UC-39, Chak 251/GB, Toba Tek Singh',
          newAttendancePoint: 'UC-44, Chak 269/GB, Toba Tek Singh',
          assignType: 'Manual Sweeping'
        }
      ]);
      triggerFeedback("Restored default memo structures");
    }
  };

  const handleSyncToLedger = async () => {
    if (!window.confirm("Are you sure you want to synchronize these letter entries to the staff ledger database?\n\nThis will:\n1. Auto-generate new staff profiles for NEW JOINERS\n2. Mark LEAVERS as Inactive on the specified effective date\n3. Update Place of Posting for TRANSFERRED staff")) {
      return;
    }

    try {
      const freshPool = await getAllEmployees();
      
      // Compute next EMP sequential ID number
      let maxIdNum = 3;
      freshPool.forEach(emp => {
        const match = emp.employeeId.match(/^EMP-(\d+)$/i);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxIdNum) {
            maxIdNum = num;
          }
        }
      });

      let addedCount = 0;
      let inactiveCount = 0;
      let transferCount = 0;

      const effectiveDate = meta.dateStr || new Date().toISOString().split('T')[0];

      // 1. Process Joiners (Needs to be added to the portal)
      if (showJoiners && joiners.length > 0) {
        for (const joiner of joiners) {
          const cleanCnic = joiner.cnic.trim();
          const cleanName = joiner.name.trim();

          if (!cleanName || cleanName === 'Enter Name') {
            continue; // skip unedited placeholders
          }

          // Check if already in system by CNIC or Name match
          const alreadyExists = freshPool.find(emp => {
            if (cleanCnic && cleanCnic !== '—' && cleanCnic !== '00000-0000000-0') {
              return emp.cnic === cleanCnic;
            }
            return `${emp.firstName} ${emp.lastName}`.trim().toLowerCase() === cleanName.toLowerCase();
          });

          if (alreadyExists) {
            console.log(`Staff "${cleanName}" already has a ledger registry profile. ID: ${alreadyExists.employeeId}`);
            continue;
          }

          maxIdNum += 1;
          const nextEmpId = `EMP-${String(maxIdNum).padStart(3, '0')}`;
          
          const nameParts = cleanName.split(/\s+/);
          const fName = nameParts[0] || 'New';
          const lName = nameParts.slice(1).join(' ') || 'Staff';

          const newEmp: Employee = {
            id: nextEmpId,
            employeeId: nextEmpId,
            firstName: fName,
            localName: '',
            lastName: lName,
            fatherName: joiner.fatherName || '—',
            motherName: '—',
            gender: 'Male',
            dateOfBirth: '1992-06-01',
            religion: 'Islam',
            mobileNo: joiner.cellNo || '—',
            email: '',
            address: joiner.ucSector || 'Toba Tek Singh, Punjab, Pakistan',
            superior: 'Muhammad Adeel (Project Manager)',
            cardNo: 'CRD-' + Math.floor(1000 + Math.random() * 9000),
            department: 'Operations',
            departmentCode: 'OPS-TTS',
            position: joiner.designation || 'Sanitary Worker',
            employmentType: 'Full-Time Permanent',
            hiredDate: effectiveDate,
            placeOfPosting: joiner.attendancePoint || '—',
            assignType: joiner.assignType || 'Manual Sweeping',
            workerCategory: 'Staff',
            assistantManagerOpsHead: '',
            typeUrbanRural: 'Rural',
            areaCode: 'TTS-333',
            area: joiner.ucSector || '—',
            salaryRate: '32000',
            branchCode: '',
            bankAccountNo: '',
            cnic: cleanCnic,
            cnicIssuanceDate: '',
            cnicExpDate: '',
            ssCardStatus: 'Pending',
            ssCardNo: 'N/A',
            policeVerification: 'Pending',
            education: '—',
            warning: 'None',
            penaltyFineRemarks: `Enrolled via Intimation Memo RefNo: ${meta.refNo}`,
            appStatus: 'Active',
            createdAt: new Date().toISOString(),
            updateTime: new Date().toISOString(),
            hasProfilePic: false,
            hasCnicDoc: false,
            hasEducationDoc: false,
            hasOtherDoc: false,
            hasPoliceDoc: false
          };

          await saveEmployee(newEmp);
          addedCount++;
        }
      }

      // 2. Process Leavers (Needs to be marked as inactive)
      if (showLeavers && leavers.length > 0) {
        for (const leaver of leavers) {
          const cleanCnic = leaver.cnic.trim();
          const cleanName = leaver.name.trim();

          const existingStaff = freshPool.find(emp => {
            if (cleanCnic && cleanCnic !== '—' && cleanCnic !== '00000-0000000-0') {
              return emp.cnic === cleanCnic;
            }
            return `${emp.firstName} ${emp.lastName}`.trim().toLowerCase() === cleanName.toLowerCase();
          });

          if (existingStaff) {
            existingStaff.appStatus = 'Inactive';
            existingStaff.updateTime = new Date().toISOString(); 
            existingStaff.penaltyFineRemarks = `Marked Inactive effective ${effectiveDate} via Intimation Memo RefNo: ${meta.refNo}`;
            
            await saveEmployee(existingStaff);
            inactiveCount++;
          }
        }
      }

      // 3. Process Transfers
      if (showTransfers && transfers.length > 0) {
        for (const transfer of transfers) {
          const cleanCnic = transfer.cnic.trim();
          const cleanName = transfer.name.trim();

          const existingStaff = freshPool.find(emp => {
            if (cleanCnic && cleanCnic !== '—' && cleanCnic !== '00000-0000000-0') {
              return emp.cnic === cleanCnic;
            }
            return `${emp.firstName} ${emp.lastName}`.trim().toLowerCase() === cleanName.toLowerCase();
          });

          if (existingStaff) {
            existingStaff.placeOfPosting = transfer.newAttendancePoint || existingStaff.placeOfPosting;
            if (transfer.ucSector && transfer.ucSector !== '—' && transfer.ucSector !== 'UC-') {
              existingStaff.area = transfer.ucSector;
            }
            existingStaff.updateTime = new Date().toISOString();
            existingStaff.penaltyFineRemarks = `Transferred duty station to "${transfer.newAttendancePoint}" effective ${effectiveDate} via Intimation Memo RefNo: ${meta.refNo}`;

            await saveEmployee(existingStaff);
            transferCount++;
          }
        }
      }

      // Reload local pool in generator
      const updatedPool = await getAllEmployees();
      setEmployeesPool(updatedPool);

      // Trigger state updates in parent App ledger
      if (onSyncSuccess) {
        onSyncSuccess();
      }

      triggerFeedback(`Successfully synchronized: +${addedCount} Joiner profiles created. Marked ${inactiveCount} Leaver profiles as Inactive. Updated ${transferCount} Transfer stations on ${effectiveDate}.`);
    } catch (e: any) {
      console.error(e);
      alert(`Ledger synchronization failed: ${e.message || e}`);
    }
  };

  return (
    <div className="space-y-6" id="intimation-letter-generator">
      
      {/* Visual Header */}
      <div className="bg-white rounded-3xl border border-emerald-150 p-6 shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-serif italic text-slate-900 leading-tight">Official Intimation Memo Generator</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Construct, synchronize, and compile printable administrative field staff replacements, removals, and transfers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={handleRestoreTemplate}
            className="flex items-center gap-1 px-4 py-2 bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 text-[10px] font-bold font-mono uppercase tracking-wider rounded-xl transition active:scale-95 cursor-pointer"
            title="Reset to sample data layout"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Default Template
          </button>
          
          <button
            onClick={handleSyncToLedger}
            className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-blue-650 to-indigo-700 text-white hover:opacity-95 text-[10px] font-black uppercase tracking-wider rounded-xl shadow-md transition active:scale-95 cursor-pointer"
            title="Auto-synchronize all joiners, leavers, and transfers to the active Staff Ledger Database"
          >
            <Database className="w-4 h-4 stroke-[2.5] text-blue-200" />
            Sync with DB Ledger
          </button>

          <button
            onClick={exportToWord}
            className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-750 text-white hover:opacity-95 text-[10px] font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition active:scale-95"
            title="Export official letter to Microsoft Word format (.doc)"
          >
            <Download className="w-4 h-4 text-indigo-200 stroke-[2.5]" />
            Save as Word (.Doc)
          </button>

          <button
            onClick={executePrint}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-650 text-white hover:opacity-95 text-[10px] font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition active:scale-95"
            title="Print the official letter or save as a PDF file"
          >
            <Printer className="w-4 h-4 stroke-[2.5]" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {actionFeedback && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-150 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center gap-2 animate-fade-in shadow-3xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Main double column configuration section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Column Controls (xl:col-span-4) - Hidden during browser print */}
        <div className="xl:col-span-4 space-y-6 print:hidden">

          {/* 1. Memo Metadata Editing Blocks */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-3xs">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-bold text-slate-900 font-mono tracking-wider uppercase">1. Memorandum Header Details</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Parameters for heading structures</p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Memo Reference Number</label>
                <input 
                  type="text" 
                  value={meta.refNo}
                  onChange={(e) => setMeta({ ...meta, refNo: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-50/50 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Effective Date</label>
                  <input 
                    type="date" 
                    value={meta.dateStr}
                    onChange={(e) => setMeta({ ...meta, dateStr: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-50/50 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">To (Salutation)</label>
                  <input 
                    type="text" 
                    value={meta.toName}
                    onChange={(e) => setMeta({ ...meta, toName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Recipient Destination Designation</label>
                <input 
                  type="text" 
                  value={meta.toDesignation}
                  onChange={(e) => setMeta({ ...meta, toDesignation: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Recipient Organization / Location</label>
                <input 
                  type="text" 
                  value={meta.toOrg}
                  onChange={(e) => setMeta({ ...meta, toOrg: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Letter Subject Title Line</label>
                <textarea 
                  value={meta.subject}
                  onChange={(e) => setMeta({ ...meta, subject: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800 leading-relaxed font-semibold font-serif"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Introductory Statement Passage</label>
                <textarea 
                  value={meta.introText}
                  onChange={(e) => setMeta({ ...meta, introText: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800 text-[11px] leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Signatory Name</label>
                  <input 
                    type="text" 
                    value={meta.signatoryName}
                    onChange={(e) => setMeta({ ...meta, signatoryName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-500 font-bold mb-1">Signatory Role</label>
                  <input 
                    type="text" 
                    value={meta.signatoryTitle}
                    onChange={(e) => setMeta({ ...meta, signatoryTitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-250 rounded-xl focus:border-emerald-500 focus:outline-none text-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Selection visibility control */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3.5 shadow-3xs text-xs">
            <h3 className="text-xs font-bold text-slate-900 font-mono tracking-wider uppercase border-b border-slate-100 pb-2">2. Section Render Filters</h3>
            
            <div className="space-y-2">
              <label className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-lg transition cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={showJoiners} 
                  onChange={(e) => setShowJoiners(e.target.checked)}
                  className="accent-emerald-600 h-4 w-4"
                />
                <div>
                  <div className="font-bold text-slate-800">Display "Needs to be Added (Joiners)"</div>
                  <div className="text-[10px] text-slate-400 mt-px">{joiners.length} rows configured</div>
                </div>
              </label>

              <label className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-lg transition cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={showLeavers} 
                  onChange={(e) => setShowLeavers(e.target.checked)}
                  className="accent-emerald-600 h-4 w-4"
                />
                <div>
                  <div className="font-bold text-slate-800">Display "Need to be Removed (Leavers)"</div>
                  <div className="text-[10px] text-slate-400 mt-px">{leavers.length} rows configured</div>
                </div>
              </label>

              <label className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-lg transition cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={showTransfers} 
                  onChange={(e) => setShowTransfers(e.target.checked)}
                  className="accent-emerald-600 h-4 w-4"
                />
                <div>
                  <div className="font-bold text-slate-800">Display "Need to Transfer"</div>
                  <div className="text-[10px] text-slate-400 mt-px">{transfers.length} rows configured</div>
                </div>
              </label>
            </div>
          </div>

          {/* 3. Add personnel to lists tool */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4 shadow-3xs">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-bold text-slate-900 font-mono tracking-wider uppercase">3. Directory Synchronization Pool</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Inject actual staff database elements directly</p>
            </div>

            {/* Target table selector */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl text-[9.5px] font-bold uppercase tracking-wider font-mono">
              <button
                onClick={() => setTargetCategory('joiner')}
                className={`py-1.5 rounded-lg transition cursor-pointer ${targetCategory === 'joiner' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Joiners
              </button>
              <button
                onClick={() => setTargetCategory('leaver')}
                className={`py-1.5 rounded-lg transition cursor-pointer ${targetCategory === 'leaver' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Leavers
              </button>
              <button
                onClick={() => setTargetCategory('transfer')}
                className={`py-1.5 rounded-lg transition cursor-pointer ${targetCategory === 'transfer' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Transfers
              </button>
            </div>

            {/* Search filter input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search staff, CNIC, employee ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-250 rounded-xl text-xs bg-slate-50/50 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50/30 transition text-slate-750"
              />
            </div>

            {/* Search results list wrapper */}
            <div className="max-h-[160px] overflow-y-auto border border-slate-150 rounded-xl divide-y divide-slate-100 text-left text-xs bg-slate-50/20">
              {filteredPool.length === 0 ? (
                <div className="py-6 text-center text-slate-400 font-mono text-[10px]">No staff profiles found.</div>
              ) : (
                filteredPool.map(emp => (
                  <div key={emp.id} className="p-2.5 flex justify-between items-center bg-white hover:bg-slate-50 transition group">
                    <div>
                      <div className="font-bold text-slate-800 flex items-center gap-1">
                        <span>{emp.firstName} {emp.lastName}</span>
                        {emp.localName && <span className="text-[10px] font-serif font-black text-emerald-700">({emp.localName})</span>}
                      </div>
                      <div className="text-[9.5px] text-slate-450 font-mono mt-0.5">{emp.employeeId} &bull; {emp.position}</div>
                    </div>
                    <button
                      onClick={() => handleSelectFromPool(emp)}
                      className="px-2 py-1 bg-slate-100 hover:bg-emerald-500 hover:text-white text-[9px] font-bold uppercase tracking-wider font-mono rounded-lg transition-colors cursor-pointer text-slate-600"
                    >
                      + Add
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={handleAddManualRow}
              className="w-full flex items-center justify-center gap-1.5 py-2.2 border border-slate-300 hover:bg-slate-50 hover:border-slate-400 text-slate-700 text-[10px] font-bold font-mono uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-slate-500" />
              Add Custom Row Manually
            </button>
          </div>

          {/* 4. Sync Database Commit Block */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-5 space-y-3 shadow-md border border-indigo-900/40">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="p-1 bg-indigo-500/20 text-indigo-300 rounded-lg">
                  <Database className="w-4 h-4 stroke-[2.5]" />
                </span>
                <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-indigo-200">4. Commit & Sync to Ledger</h3>
              </div>
              <p className="text-[10px] text-indigo-300/80 mt-1 leading-relaxed font-sans">
                Save new joiner profiles as active ledger accounts, flag left staff as "Inactive" on the effective date, and sync duty transfers instantly.
              </p>
            </div>
            
            <button
              onClick={handleSyncToLedger}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white text-[10.5px] font-black uppercase tracking-wider rounded-xl shadow-lg transition duration-200 cursor-pointer active:scale-95 border border-indigo-400/20"
            >
              <RefreshCw className="w-4 h-4 text-white animate-spin-slow stroke-[2.5]" />
              Commit & Sync Database
            </button>
          </div>

          {/* 5. Document Export Center */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 shadow-3xs">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="p-1 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Download className="w-4 h-4 stroke-[2.5]" />
                </span>
                <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-800">5. Document Export Center</h3>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Download the official Intimation Letter directly into Microsoft Word format or open the system Print/PDF layout builder.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-2.5 pt-1.5">
              <button
                onClick={exportToWord}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-550 to-purple-600 hover:opacity-95 text-white text-[10.5px] font-black uppercase tracking-wider rounded-xl shadow-xs transition duration-200 cursor-pointer active:scale-95 border border-indigo-400/10"
              >
                <Download className="w-3.5 h-3.5 text-indigo-100" />
                Save as MS Word (.Doc)
              </button>

              <button
                onClick={executePrint}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white text-[10.5px] font-black uppercase tracking-wider rounded-xl shadow-xs transition duration-200 cursor-pointer active:scale-95 border border-emerald-400/10"
              >
                <Printer className="w-3.5 h-3.5 text-emerald-100" />
                Print / Save PDF
              </button>
            </div>
          </div>

        </div>

        {/* Right Column Letter Preview Component (xl:col-span-8) */}
        <div className="xl:col-span-8 space-y-6">

          {/* Letter container Card */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 max-w-4xl mx-auto text-left text-slate-900 font-sans leading-relaxed relative flex flex-col justify-between min-h-[1050px] overflow-hidden" id="print-isolated-letter">
            
            {/* Elegant watermark / Header grid */}
            <div>
              
              {/* Document Header Metadata info */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-10 pb-4 border-b border-slate-250 font-mono text-xs text-slate-650">
                <div className="space-y-1">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-slate-900 text-emerald-400 text-[8.5px] font-extrabold uppercase rounded-md tracking-wider w-fit mb-1">
                    OFFICIAL CORRESPONDENCE
                  </div>
                  <div><strong className="text-slate-850">Ref. No:</strong> {meta.refNo}</div>
                </div>
                <div className="text-right sm:text-right font-semibold">
                  <div><strong className="text-slate-850">Date:</strong> {meta.dateStr}</div>
                  <div><strong className="text-slate-850">Tehsil:</strong> Toba Tek Singh</div>
                </div>
              </div>

              {/* To Recipient elements */}
              <div className="space-y-1 text-slate-800 text-sm font-sans mb-8">
                <p className="font-bold">{meta.toName}</p>
                <p className="font-extrabold text-slate-950 pl-4">{meta.toDesignation}</p>
                <p className="font-medium text-slate-700 pl-4">{meta.toOrg}</p>
              </div>

              {/* Letter Subject Title */}
              <div className="bg-slate-50 border-l-4 border-slate-900 p-4 mb-8">
                <p className="text-xs font-bold font-mono tracking-wider uppercase text-slate-500">SUBJECT:</p>
                <h2 className="text-sm font-black font-serif text-slate-950 uppercase tracking-tight leading-snug mt-1">
                  {meta.subject}
                </h2>
              </div>

              {/* Salutation Block */}
              <div className="text-sm font-bold text-slate-900 mb-4">
                {meta.salutation}
              </div>

              {/* Intro Passage text */}
              <div className="text-sm text-slate-800 leading-relaxed max-w-prose mb-8">
                {meta.introText}
              </div>

              {/* ========================================================= */}
              {/* TABLE 1: NEEDS TO BE ADDED TO PORTAL */}
              {/* ========================================================= */}
              {showJoiners && (
                <div className="space-y-2 mb-8">
                  <div className="flex items-center justify-between border-b border-emerald-300 pb-1.5">
                    <h3 className="text-xs font-black font-serif uppercase tracking-tight text-emerald-800 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse print:hidden" />
                      1. Needs to be added to the portal (New Joiners)
                    </h3>
                    <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full print:hidden">
                      {joiners.length} personnel rows
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-[11px] leading-relaxed border-collapse font-sans bg-white">
                      <thead>
                        <tr className="bg-slate-950 text-white font-mono text-[8px] uppercase tracking-wider border-b border-slate-300">
                          <th className="p-2 border border-slate-300">Name</th>
                          <th className="p-2 border border-slate-300">Father Name</th>
                          <th className="p-2 border border-slate-300">Designation</th>
                          <th className="p-2 border border-slate-300">CNIC</th>
                          <th className="p-2 border border-slate-300">Cell No</th>
                          <th className="p-2 border border-slate-300">UC No / Sector</th>
                          <th className="p-2 border border-slate-300">Attendance Point</th>
                          <th className="p-2 border border-slate-300">Assign Type</th>
                          <th className="p-2 border border-slate-300 text-center print:hidden w-[40px]">Edit / Del</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {joiners.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="p-4 text-center mt-2 italic text-slate-400">No personnel mapped to this assembly table yet.</td>
                          </tr>
                        ) : (
                          joiners.map(row => (
                            <tr key={row.id} className="hover:bg-slate-50 font-medium">
                              <td className="p-2 border border-slate-300 bg-emerald-50/10 font-bold">
                                <input 
                                  type="text" 
                                  value={row.name} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'name', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                                />
                              </td>
                              <td className="p-2 border border-slate-300">
                                <input 
                                  type="text" 
                                  value={row.fatherName} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'fatherName', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-650 italic font-serif">
                                <input 
                                  type="text" 
                                  value={row.designation} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'designation', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-serif italic"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-mono text-[10px] tracking-tight">
                                <input 
                                  type="text" 
                                  value={row.cnic} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'cnic', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-mono"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-mono text-[10px]">
                                <input 
                                  type="text" 
                                  value={row.cellNo} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'cellNo', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-mono"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-500 text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.ucSector} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'ucSector', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none text-[10.5px]"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-700 text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.attendancePoint} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'attendancePoint', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none text-[10.5px]"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-semibold text-slate-800">
                                <input 
                                  type="text" 
                                  value={row.assignType} 
                                  onChange={(e) => handleCellEdit('joiner', row.id, 'assignType', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-center print:hidden">
                                <button 
                                  onClick={() => handleDeleteRow('joiner', row.id)}
                                  className="text-rose-600 hover:text-rose-800 p-0.5"
                                  title="Remove from table"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}


              {/* ========================================================= */}
              {/* TABLE 2: NEED TO BE REMOVED FROM THE PORTAL */}
              {/* ========================================================= */}
              {showLeavers && (
                <div className="space-y-2 mb-8">
                  <div className="flex items-center justify-between border-b border-rose-300 pb-1.5 flex-wrap">
                    <h3 className="text-xs font-black font-serif uppercase tracking-tight text-rose-850 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse print:hidden" />
                      2. Need to be Removed from the Portal (Left Staff)
                    </h3>
                    <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full print:hidden">
                      {leavers.length} personnel rows
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-[11px] leading-relaxed border-collapse font-sans bg-white">
                      <thead>
                        <tr className="bg-slate-950 text-white font-mono text-[8px] uppercase tracking-wider border-b border-slate-300">
                          <th className="p-2 border border-slate-300">Name</th>
                          <th className="p-2 border border-slate-300">Father Name</th>
                          <th className="p-2 border border-slate-300">Designation</th>
                          <th className="p-2 border border-slate-300">CNIC</th>
                          <th className="p-2 border border-slate-300">UC No / Sector</th>
                          <th className="p-2 border border-slate-300">Attendance Point</th>
                          <th className="p-2 border border-slate-300">Assign Type</th>
                          <th className="p-2 border border-slate-300 text-center print:hidden w-[40px]">Edit / Del</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {leavers.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="p-4 text-center mt-2 italic text-slate-400">No personnel mapped to this assembly table yet.</td>
                          </tr>
                        ) : (
                          leavers.map(row => (
                            <tr key={row.id} className="hover:bg-slate-50 font-medium">
                              <td className="p-2 border border-slate-300 bg-rose-50/10 font-bold">
                                <input 
                                  type="text" 
                                  value={row.name} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'name', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-rose-500 font-bold"
                                />
                              </td>
                              <td className="p-2 border border-slate-300">
                                <input 
                                  type="text" 
                                  value={row.fatherName} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'fatherName', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-650 italic font-serif">
                                <input 
                                  type="text" 
                                  value={row.designation} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'designation', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-serif italic"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-mono text-[10px] tracking-tight">
                                <input 
                                  type="text" 
                                  value={row.cnic} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'cnic', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-mono"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-500 text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.ucSector} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'ucSector', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none text-[10.5px]"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-700 text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.attendancePoint} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'attendancePoint', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none text-[10.5px]"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-semibold text-slate-800">
                                <input 
                                  type="text" 
                                  value={row.assignType} 
                                  onChange={(e) => handleCellEdit('leaver', row.id, 'assignType', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-center print:hidden">
                                <button 
                                  onClick={() => handleDeleteRow('leaver', row.id)}
                                  className="text-rose-600 hover:text-rose-800 p-0.5"
                                  title="Remove from table"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}


              {/* ========================================================= */}
              {/* TABLE 3: NEED TO TRANSFER OFFICE/POINT */}
              {/* ========================================================= */}
              {showTransfers && (
                <div className="space-y-2 mb-12">
                  <div className="flex items-center justify-between border-b border-amber-300 pb-1.5 flex-wrap">
                    <h3 className="text-xs font-black font-serif uppercase tracking-tight text-amber-850 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-pulse print:hidden" />
                      3. Need to Transfer Duty Stations
                    </h3>
                    <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full print:hidden">
                      {transfers.length} personnel rows
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-[11px] leading-relaxed border-collapse font-sans bg-white">
                      <thead>
                        <tr className="bg-slate-950 text-white font-mono text-[8px] uppercase tracking-wider border-b border-slate-300">
                          <th className="p-2 border border-slate-300">Name</th>
                          <th className="p-2 border border-slate-300">Father Name</th>
                          <th className="p-2 border border-slate-300">Designation</th>
                          <th className="p-2 border border-slate-300">CNIC</th>
                          <th className="p-2 border border-slate-300">UC No / Sector</th>
                          <th className="p-2 border border-slate-300">Current Attendance Point</th>
                          <th className="p-2 border border-slate-300 text-teal-900 bg-teal-50/40">New Attendance Point</th>
                          <th className="p-2 border border-slate-300">Assign Type</th>
                          <th className="p-2 border border-slate-300 text-center print:hidden w-[40px]">Edit / Del</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {transfers.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="p-4 text-center mt-2 italic text-slate-400">No personnel mapped to this assembly table yet.</td>
                          </tr>
                        ) : (
                          transfers.map(row => (
                            <tr key={row.id} className="hover:bg-slate-50 font-medium">
                              <td className="p-2 border border-slate-300 bg-amber-50/10 font-bold">
                                <input 
                                  type="text" 
                                  value={row.name} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'name', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-amber-500 font-bold"
                                />
                              </td>
                              <td className="p-2 border border-slate-300">
                                <input 
                                  type="text" 
                                  value={row.fatherName} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'fatherName', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-650 italic font-serif">
                                <input 
                                  type="text" 
                                  value={row.designation} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'designation', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-serif italic"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-mono text-[10px] tracking-tight">
                                <input 
                                  type="text" 
                                  value={row.cnic} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'cnic', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-mono"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-500 text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.ucSector} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'ucSector', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none text-[10.5px]"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-slate-700 text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.attendancePoint} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'attendancePoint', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none text-[10.5px]"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-teal-900 bg-teal-50/15 font-bold text-[10.5px]">
                                <input 
                                  type="text" 
                                  value={row.newAttendancePoint || ''} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'newAttendancePoint', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none font-bold text-teal-900"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 font-semibold text-slate-800">
                                <input 
                                  type="text" 
                                  value={row.assignType} 
                                  onChange={(e) => handleCellEdit('transfer', row.id, 'assignType', e.target.value)}
                                  className="w-full bg-transparent border-none p-0 focus:outline-none"
                                />
                              </td>
                              <td className="p-2 border border-slate-300 text-center print:hidden">
                                <button 
                                  onClick={() => handleDeleteRow('transfer', row.id)}
                                  className="text-rose-600 hover:text-rose-800 p-0.5"
                                  title="Remove from table"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

            {/* Signature Block Segment */}
            <div className="flex justify-between items-end mt-16 text-sm">
              <div className="text-[10px] font-mono text-slate-450 uppercase tracking-widest leading-none pt-4">
                Generated via SwissLedger system
              </div>
              <div className="text-right space-y-1.5">
                <div className="w-[180px] border-b-2 border-slate-450 h-6"></div>
                <div className="text-sm font-black text-slate-950 font-serif leading-none">{meta.signatoryName}</div>
                <div className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">{meta.signatoryTitle}</div>
              </div>
            </div>

          </div>

          {/* Letter style sheets block */}
          <style>{`
            @media print {
              /* Remove all layout elements and isolate this container only */
              body * {
                visibility: hidden !important;
                background-color: #ffffff !important;
              }
              #intimation-letter-generator, #intimation-letter-generator * {
                visibility: hidden !important;
              }
              #print-isolated-letter, #print-isolated-letter * {
                visibility: visible !important;
              }
              #print-isolated-letter {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                border: none !important;
                box-shadow: none !important;
                padding: 0 !important;
                margin: 0 !important;
                color: #000000 !important;
                background-color: #ffffff !important;
                z-index: 99999999 !important;
              }
              /* Clean table borders for paper print */
              th, td {
                border: 1px solid #000000 !important;
                color: #000000 !important;
              }
              input {
                font-weight: bold !important;
                color: #000000 !important;
              }
              .print\\:hidden {
                display: none !important;
                visibility: hidden !important;
              }
            }
          `}</style>

        </div>

      </div>

    </div>
  );
}
