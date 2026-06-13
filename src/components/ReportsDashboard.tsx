/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Employee } from '../types';
import { 
  FileText, ArrowDownToLine, Printer, ShieldAlert, CheckSquare, 
  XSquare, Search, Percent, AlertCircle, CheckCircle2, Download, RefreshCw, Layers, Database 
} from 'lucide-react';

interface ReportsDashboardProps {
  employees: Employee[];
}

type ReportTab = 'checklist' | 'warnings' | 'stats';

export default function ReportsDashboard({ employees }: ReportsDashboardProps) {
  const [activeReport, setActiveReport] = useState<ReportTab>('checklist');
  const [checklistSearch, setChecklistSearch] = useState('');
  const [checklistDeptFilter, setChecklistDeptFilter] = useState('all');
  const [checklistMissingFilter, setChecklistMissingFilter] = useState('any'); // 'any' | 'profile' | 'cnic' | 'education' | 'police' | 'all'
  
  const [warningsSearch, setWarningsSearch] = useState('');
  const [warningsDeptFilter, setWarningsDeptFilter] = useState('all');

  const [feedback, setFeedback] = useState<string | null>(null);

  const triggerFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  // List of unique departments for filters
  const departments = Array.from(new Set(employees.map(emp => emp.department).filter(Boolean)));

  // --- REPORT 1: CHECKLIST FILTERING ---
  const activeChecklistStaff = employees.filter(emp => emp.appStatus === 'Active');
  const filteredChecklistStaff = activeChecklistStaff.filter(emp => {
    // 1. Search term (ID, Name, CNIC)
    const matchesSearch = 
      emp.employeeId.toLowerCase().includes(checklistSearch.toLowerCase()) ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(checklistSearch.toLowerCase()) ||
      emp.cnic.includes(checklistSearch);

    // 2. Department filter
    const matchesDept = checklistDeptFilter === 'all' || emp.department === checklistDeptFilter;

    // 3. Missing document filter
    let matchesMissing = true;
    if (checklistMissingFilter === 'any') {
      matchesMissing = !emp.hasProfilePic || !emp.hasCnicDoc || !emp.hasEducationDoc || !emp.hasPoliceDoc;
    } else if (checklistMissingFilter === 'profile') {
      matchesMissing = !emp.hasProfilePic;
    } else if (checklistMissingFilter === 'cnic') {
      matchesMissing = !emp.hasCnicDoc;
    } else if (checklistMissingFilter === 'education') {
      matchesMissing = !emp.hasEducationDoc;
    } else if (checklistMissingFilter === 'police') {
      matchesMissing = !emp.hasPoliceDoc;
    } else if (checklistMissingFilter === 'all') {
      matchesMissing = !emp.hasProfilePic && !emp.hasCnicDoc && !emp.hasEducationDoc && !emp.hasPoliceDoc;
    }

    return matchesSearch && matchesDept && matchesMissing;
  });

  // --- REPORT 2: WARNINGS AUDIT ---
  const filteredWarningsStaff = employees.filter(emp => {
    // Has a warning issued
    const hasWarning = emp.warning && emp.warning !== 'None' && emp.warning !== '';
    if (!hasWarning) return false;

    const matchesSearch = 
      emp.employeeId.toLowerCase().includes(warningsSearch.toLowerCase()) ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(warningsSearch.toLowerCase());

    const matchesDept = warningsDeptFilter === 'all' || emp.department === warningsDeptFilter;

    return matchesSearch && matchesDept;
  });

  // --- REPORT 3: STATISTICS GENERATION (DEPARTMENT WISE) ---
  const departmentStats = departments.map(dept => {
    const deptEmployees = employees.filter(emp => emp.department === dept && emp.appStatus === 'Active');
    const totalCount = deptEmployees.length;

    if (totalCount === 0) {
      return {
        department: dept,
        total: 0,
        profilePicCount: 0,
        cnicDocCount: 0,
        educationDocCount: 0,
        policeDocCount: 0,
        integrityRate: 0
      };
    }

    const profilePicCount = deptEmployees.filter(emp => emp.hasProfilePic).length;
    const cnicDocCount = deptEmployees.filter(emp => emp.hasCnicDoc).length;
    const educationDocCount = deptEmployees.filter(emp => emp.hasEducationDoc).length;
    const policeDocCount = deptEmployees.filter(emp => emp.hasPoliceDoc).length;

    // Integrity score (avg of 4 key categories)
    const possibleDocs = totalCount * 4;
    const existingDocs = profilePicCount + cnicDocCount + educationDocCount + policeDocCount;
    const integrityRate = possibleDocs > 0 ? (existingDocs / possibleDocs) * 100 : 0;

    return {
      department: dept,
      total: totalCount,
      profilePicCount,
      cnicDocCount,
      educationDocCount,
      policeDocCount,
      integrityRate: Math.round(integrityRate)
    };
  });

  // Comprehensive overview aggregates
  const totalActive = activeChecklistStaff.length;
  const missingProfileSum = activeChecklistStaff.filter(emp => !emp.hasProfilePic).length;
  const missingCnicSum = activeChecklistStaff.filter(emp => !emp.hasCnicDoc).length;
  const missingEduSum = activeChecklistStaff.filter(emp => !emp.hasEducationDoc).length;
  const missingPoliceSum = activeChecklistStaff.filter(emp => !emp.hasPoliceDoc).length;

  const totalWarningsCount = employees.filter(emp => emp.warning && emp.warning !== 'None' && emp.warning !== '').length;

  // --- CSV GENERATOR FOR REPORT 1 ---
  const downloadChecklistCSV = () => {
    const headers = ['Employee ID', 'Staff Name', 'CNIC', 'Department', 'Position', 'UC / Sector', 'Profile Photo', 'CNIC Doc', 'Education Doc', 'Police Doc', 'Incomplete Files Count'];
    const csvRows = [headers.join(',')];

    filteredChecklistStaff.forEach(emp => {
      let missingCount = 0;
      if (!emp.hasProfilePic) missingCount++;
      if (!emp.hasCnicDoc) missingCount++;
      if (!emp.hasEducationDoc) missingCount++;
      if (!emp.hasPoliceDoc) missingCount++;

      const values = [
        emp.employeeId,
        `${emp.firstName} ${emp.lastName}`,
        emp.cnic,
        emp.department,
        emp.position,
        emp.area,
        emp.hasProfilePic ? 'Submitted' : 'MISSING',
        emp.hasCnicDoc ? 'Submitted' : 'MISSING',
        emp.hasEducationDoc ? 'Submitted' : 'MISSING',
        emp.hasPoliceDoc ? 'Submitted' : 'MISSING',
        missingCount
      ];

      const escaped = values.map(val => {
        const str = String(val || '').replace(/"/g, '""');
        return str.includes(',') || str.includes('\n') || str.includes('"') ? `"${str}"` : str;
      });
      csvRows.push(escaped.join(','));
    });

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Document_Submission_Checklist_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerFeedback(`Downloaded report containing ${filteredChecklistStaff.length} incomplete profiles.`);
  };

  // --- CSV GENERATOR FOR REPORT 2 ---
  const downloadWarningsCSV = () => {
    const headers = ['Employee ID', 'Staff Name', 'Department', 'Duty Station', 'Warning Stage', 'Fine / Disciplinary Penalty Remarks', 'Updated Time'];
    const csvRows = [headers.join(',')];

    filteredWarningsStaff.forEach(emp => {
      const values = [
        emp.employeeId,
        `${emp.firstName} ${emp.lastName}`,
        emp.department,
        emp.placeOfPosting,
        emp.warning,
        emp.penaltyFineRemarks || 'No active remarks recorded.',
        emp.updateTime
      ];

      const escaped = values.map(val => {
        const str = String(val || '').replace(/"/g, '""');
        return str.includes(',') || str.includes('\n') || str.includes('"') ? `"${str}"` : str;
      });
      csvRows.push(escaped.join(','));
    });

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Warning_Letters_Disciplinary_Audit_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerFeedback(`Downloaded disciplinary ledger for ${filteredWarningsStaff.length} flagged active staff.`);
  };

  // --- CSV GENERATOR FOR REPORT 3 ---
  const downloadStatsCSV = () => {
    const headers = ['Department', 'Active Staff Count', 'Profile pictures uploaded', 'CNIC Documents uploaded', 'Education Documents uploaded', 'Police Verifications uploaded', 'Integrity Ratio (%)'];
    const csvRows = [headers.join(',')];

    departmentStats.forEach(stat => {
      const values = [
        stat.department,
        stat.total,
        stat.profilePicCount,
        stat.cnicDocCount,
        stat.educationDocCount,
        stat.policeDocCount,
        `${stat.integrityRate}%`
      ];

      const escaped = values.map(val => {
        const str = String(val || '').replace(/"/g, '""');
        return str.includes(',') || str.includes('\n') || str.includes('"') ? `"${str}"` : str;
      });
      csvRows.push(escaped.join(','));
    });

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Submission_Integrity_Metrics_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerFeedback(`Downloaded submission statistics audit.`);
  };

  // --- DYNAMIC PRINT LAYOUT HANDLER FOR REPORTS ---
  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to open paper print configurations.");
      return;
    }

    const titleMap: Record<ReportTab, string> = {
      checklist: 'SWISSLEDGER™ - ATTACHMENT PROGRESS & COMPLIANCE CHECKLIST',
      warnings: 'SWISSLEDGER™ - STAFF WARNING LETTERS & SANCTION JOURNAL',
      stats: 'SWISSLEDGER™ - CENTRAL REGISTRY INTEGRITY STATS REPORT'
    };

    let tableHtml = '';

    if (activeReport === 'checklist') {
      tableHtml = `
        <div style="font-family: Arial, sans-serif; font-size: 11px; margin-bottom: 20px; line-height: 1.5; color: #555;">
          <strong>Department Filter:</strong> ${checklistDeptFilter.toUpperCase()} | 
          <strong>Missing Filter:</strong> ${checklistMissingFilter.toUpperCase()} | 
          <strong>Active Staff Tracked:</strong> ${filteredChecklistStaff.length}
        </div>
        <table class="print-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee Name</th>
              <th>Department</th>
              <th>CNIC</th>
              <th>Profile Pic</th>
              <th>CNIC Doc</th>
              <th>Education Doc</th>
              <th>Police Verification</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${filteredChecklistStaff.map(emp => {
              const missingCount = [emp.hasProfilePic, emp.hasCnicDoc, emp.hasEducationDoc, emp.hasPoliceDoc].filter(x => !x).length;
              return `
                <tr>
                  <td><strong>${emp.employeeId}</strong></td>
                  <td>${emp.firstName} ${emp.lastName}</td>
                  <td>${emp.department}</td>
                  <td>${emp.cnic}</td>
                  <td class="${emp.hasProfilePic ? 'text-ok' : 'text-err'}">${emp.hasProfilePic ? 'SUBMITTED' : 'MISSING'}</td>
                  <td class="${emp.hasCnicDoc ? 'text-ok' : 'text-err'}">${emp.hasCnicDoc ? 'SUBMITTED' : 'MISSING'}</td>
                  <td class="${emp.hasEducationDoc ? 'text-ok' : 'text-err'}">${emp.hasEducationDoc ? 'SUBMITTED' : 'MISSING'}</td>
                  <td class="${emp.hasPoliceDoc ? 'text-ok' : 'text-err'}">${emp.hasPoliceDoc ? 'SUBMITTED' : 'MISSING'}</td>
                  <td><strong>${missingCount === 0 ? 'COMPLETE' : `${missingCount} MISSING`}</strong></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (activeReport === 'warnings') {
      tableHtml = `
        <table class="print-table">
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Employee Name</th>
              <th>Department</th>
              <th>Duty Post Station</th>
              <th>Warning Stage</th>
              <th>Fine Penalty & Discipline Log Notes</th>
            </tr>
          </thead>
          <tbody>
            ${filteredWarningsStaff.map(emp => `
              <tr>
                <td><strong>${emp.employeeId}</strong></td>
                <td>${emp.firstName} ${emp.lastName}</td>
                <td>${emp.department}</td>
                <td>${emp.placeOfPosting}</td>
                <td><span class="badge-red">${emp.warning}</span></td>
                <td>${emp.penaltyFineRemarks || 'No active remarks recorded.'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } else if (activeReport === 'stats') {
      tableHtml = `
        <table class="print-table">
          <thead>
            <tr>
              <th>Department Name</th>
              <th>Active Staff Count</th>
              <th>Profile Pics Uploaded</th>
              <th>CNIC Doc uploads</th>
              <th>Education uploads</th>
              <th>Police Doc uploads</th>
              <th>Overall Integrity Rate</th>
            </tr>
          </thead>
          <tbody>
            ${departmentStats.map(stat => `
              <tr>
                <td><strong>${stat.department}</strong></td>
                <td>${stat.total} employees</td>
                <td>${stat.profilePicCount} (${Math.round(stat.total > 0 ? (stat.profilePicCount/stat.total)*100 : 0)}%)</td>
                <td>${stat.cnicDocCount} (${Math.round(stat.total > 0 ? (stat.cnicDocCount/stat.total)*100 : 0)}%)</td>
                <td>${stat.educationDocCount} (${Math.round(stat.total > 0 ? (stat.educationDocCount/stat.total)*100 : 0)}%)</td>
                <td>${stat.policeDocCount} (${Math.round(stat.total > 0 ? (stat.policeDocCount/stat.total)*100 : 0)}%)</td>
                <td style="font-weight: bold; font-family: monospace;">${stat.integrityRate}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    const printHtml = `
    <html>
      <head>
        <title>SwissLedger Print Reports</title>
        <style>
          body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            color: #111;
            margin: 40px;
            font-size: 11px;
          }
          .header {
            border-bottom: 3px double #1e293b;
            padding-bottom: 20px;
            margin-bottom: 25px;
          }
          .title {
            font-size: 15px;
            font-weight: 900;
            letter-spacing: 1px;
            text-transform: uppercase;
          }
          .subtitle {
            font-size: 9px;
            color: #555;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-top: 5px;
            font-family: monospace;
          }
          .meta-table {
            width: 100%;
            margin-bottom: 25px;
            font-size: 11px;
          }
          .meta-table td {
            padding: 2px 0;
          }
          .print-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
          }
          .print-table th {
            background-color: #1e293b;
            color: #fff;
            font-size: 10px;
            font-weight: bold;
            padding: 8px 6px;
            border: 1px solid #1e293b;
            text-transform: uppercase;
            text-align: left;
          }
          .print-table td {
            padding: 8px 6px;
            border: 1px solid #cbd5e1;
            vertical-align: top;
          }
          .text-ok {
            color: #047857;
            font-weight: bold;
          }
          .text-err {
            color: #b91c1c;
            font-weight: bold;
          }
          .badge-red {
            background-color: #fef2f2;
            color: #991b1b;
            padding: 2px 4px;
            border-radius: 4px;
            border: 1px solid #fee2e2;
            font-weight: bold;
          }
          .footer-signs {
            margin-top: 60px;
            width: 100%;
            border-collapse: collapse;
          }
          .footer-signs td {
            width: 50%;
            text-align: center;
          }
          .line {
            width: 200px;
            border-bottom: 1px solid #111;
            margin: 0 auto 10px auto;
          }
          @media print {
            body { margin: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${titleMap[activeReport]}</div>
          <div class="subtitle">System generated compliance auditing statement</div>
        </div>

        <table class="meta-table">
          <tr>
            <td><strong>Ledger Name:</strong> SwissLedger Directory Sandbox File System</td>
            <td style="text-align: right;"><strong>Date of Statement:</strong> ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
          </tr>
          <tr>
            <td><strong>Officer in Charge:</strong> Zain HR Management Cell</td>
            <td style="text-align: right;"><strong>Sync Connection Status:</strong> Secure offline sandbox persistent storage</td>
          </tr>
        </table>

        ${tableHtml}

        <table class="footer-signs">
          <tr>
            <td>
              <div class="line"></div>
              <div>HR Compliance Executive</div>
              <div style="font-size: 8px; color: #777; margin-top: 2px;">Verification Signature Stamp</div>
            </td>
            <td>
              <div class="line"></div>
              <div>Managing Director / Operations Supervisor</div>
              <div style="font-size: 8px; color: #777; margin-top: 2px;">SwissLedger Pakistan Approval Board</div>
            </td>
          </tr>
        </table>

        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
    </html>
    `;

    printWindow.document.write(printHtml);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6" id="reports-dashboard-panel">
      
      {/* 1. COMPREHENSIVE HEADER SYSTEM */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white border border-slate-850 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 bottom-0 w-80 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 z-10 relative">
          <div>
            <div className="inline-flex items-center gap-1 bg-white/10 text-emerald-305 border border-white/15 px-3 py-1 rounded-full text-[9px] font-bold font-mono uppercase tracking-widest">
              <Layers className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" /> Central Analytics Hub
            </div>
            <h2 className="text-xl md:text-2xl font-serif italic text-white font-semibold mt-2.5">
              Compliance & File Integrity Reports
            </h2>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed mt-1">
              Verify your digital folder completeness ratios, analyze structured warning letter log events, and download executive audits offline.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 md:pt-0">
            <button
              onClick={handlePrintReport}
              className="flex items-center gap-1.5 px-4.5 py-2.5 bg-slate-800 hover:bg-slate-750 text-white rounded-xl text-[10.5px] font-black uppercase tracking-wider shadow-xs transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-300 stroke-[2.5]" />
              Print / Save PDF
            </button>

            {activeReport === 'checklist' && (
              <button
                onClick={downloadChecklistCSV}
                className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white rounded-xl text-[10.5px] font-black uppercase tracking-wider shadow-md transition cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                Export Checklist (.CSV)
              </button>
            )}

            {activeReport === 'warnings' && (
              <button
                onClick={downloadWarningsCSV}
                className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white rounded-xl text-[10.5px] font-black uppercase tracking-wider shadow-md transition cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                Export Warnings (.CSV)
              </button>
            )}

            {activeReport === 'stats' && (
              <button
                onClick={downloadStatsCSV}
                className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white rounded-xl text-[10.5px] font-black uppercase tracking-wider shadow-md transition cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                Export Stats (.CSV)
              </button>
            )}
          </div>
        </div>

        {/* FEEDBACK PROMPT BADGE */}
        {feedback && (
          <div className="absolute bottom-3 right-5 bg-emerald-505 border border-emerald-500/30 text-white px-3 py-1.5 rounded-xl flex items-center gap-2 text-[10px] uppercase font-bold font-mono tracking-wider shadow-lg animate-fade-in z-20">
            <CheckCircle2 className="w-3.5 h-3.5 text-white animate-bounce" />
            {feedback}
          </div>
        )}
      </div>

      {/* 2. TABBED TABS SELECTOR */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveReport('checklist')}
          className={`flex items-center gap-2.5 px-6 py-4.5 border-b-2 font-black uppercase tracking-wider text-[10px] font-mono transition whitespace-nowrap cursor-pointer ${
            activeReport === 'checklist'
              ? 'border-emerald-600 text-emerald-700 font-extrabold bg-slate-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50/20'
          }`}
        >
          <CheckSquare className="w-4 h-4 stroke-[2.5]" />
          Document Checklist ({filteredChecklistStaff.length})
        </button>

        <button
          onClick={() => setActiveReport('warnings')}
          className={`flex items-center gap-2.5 px-6 py-4.5 border-b-2 font-black uppercase tracking-wider text-[10px] font-mono transition whitespace-nowrap cursor-pointer ${
            activeReport === 'warnings'
              ? 'border-emerald-600 text-emerald-700 font-extrabold bg-slate-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50/20'
          }`}
        >
          <ShieldAlert className="w-4 h-4 stroke-[2.5]" />
          Disciplinary Warnings Journal ({filteredWarningsStaff.length})
        </button>

        <button
          onClick={() => setActiveReport('stats')}
          className={`flex items-center gap-2.5 px-6 py-4.5 border-b-2 font-black uppercase tracking-wider text-[10px] font-mono transition whitespace-nowrap cursor-pointer ${
            activeReport === 'stats'
              ? 'border-emerald-600 text-emerald-700 font-extrabold bg-slate-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50/20'
          }`}
        >
          <Percent className="w-4 h-4 stroke-[2.5]" />
          Integrity Statistics ({departments.length})
        </button>
      </div>

      {/* 3. CORE SUB-VIEW DISPATCHER */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        
        {/* VIEW A: CHECKLIST */}
        {activeReport === 'checklist' && (
          <div className="p-6 space-y-6">
            
            {/* AGGREGATES CARDS GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Missing Photo</div>
                <div className="text-xl font-bold text-slate-900 font-mono tracking-tight">{missingProfileSum} <span className="text-[10px] font-normal text-slate-450">staff</span></div>
                <div className="h-1 bg-slate-200 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-amber-400 h-full rounded-full" style={{ width: `${Math.min(100, totalActive > 0 ? (missingProfileSum / totalActive)*100 : 0)}%` }} />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Missing CNIC File</div>
                <div className="text-xl font-bold text-slate-900 font-mono tracking-tight">{missingCnicSum} <span className="text-[10px] font-normal text-slate-450">staff</span></div>
                <div className="h-1 bg-slate-200 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-red-400 h-full rounded-full" style={{ width: `${Math.min(100, totalActive > 0 ? (missingCnicSum / totalActive)*100 : 0)}%` }} />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Missing Edu Doc</div>
                <div className="text-xl font-bold text-slate-900 font-mono tracking-tight">{missingEduSum} <span className="text-[10px] font-normal text-slate-450">staff</span></div>
                <div className="h-1 bg-slate-200 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-blue-400 h-full rounded-full" style={{ width: `${Math.min(100, totalActive > 0 ? (missingEduSum / totalActive)*100 : 0)}%` }} />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Missing Police Verification</div>
                <div className="text-xl font-bold text-slate-900 font-mono tracking-tight">{missingPoliceSum} <span className="text-[10px] font-normal text-slate-450">staff</span></div>
                <div className="h-1 bg-slate-200 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-purple-400 h-full rounded-full" style={{ width: `${Math.min(100, totalActive > 0 ? (missingPoliceSum / totalActive)*100 : 0)}%` }} />
                </div>
              </div>
            </div>

            {/* INTERACTIVE FILTERS BLOCK */}
            <div className="bg-slate-50 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center">
              
              <div className="relative w-full md:flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Identify staff by Name, ID or CNIC..."
                  value={checklistSearch}
                  onChange={(e) => setChecklistSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-205 text-xs text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="w-full md:w-48">
                <select
                  value={checklistDeptFilter}
                  onChange={(e) => setChecklistDeptFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-205 text-xs text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="w-full md:w-56">
                <select
                  value={checklistMissingFilter}
                  onChange={(e) => setChecklistMissingFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-205 text-xs text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="any">Missing Any Document (Audit Fail)</option>
                  <option value="profile">Missing Profile Picture</option>
                  <option value="cnic">Missing CNIC Attachment</option>
                  <option value="education">Missing Education Certificate</option>
                  <option value="police">Missing Police Clearance</option>
                  <option value="all">Missing All Folders (Critical Fail)</option>
                </select>
              </div>
            </div>

            {/* DATA GRID */}
            <div className="overflow-x-auto border border-slate-200/80 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-100 font-mono text-[9px] uppercase tracking-wider border-b border-slate-800">
                    <th className="p-4">Employee ID</th>
                    <th className="p-4">Staff Name & Designation</th>
                    <th className="p-4">Department & Post Station</th>
                    <th className="p-4 text-center">Photo</th>
                    <th className="p-4 text-center">CNIC Doc</th>
                    <th className="p-4 text-center">Edu Doc</th>
                    <th className="p-4 text-center">Police Clear</th>
                    <th className="p-4 text-right">Outstanding Need</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredChecklistStaff.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-slate-400 font-mono">
                        <AlertCircle className="w-8 h-8 mx-auto stroke-1 text-slate-300 mb-2" />
                        No active employees match the missing documents filter selection.
                      </td>
                    </tr>
                  ) : (
                    filteredChecklistStaff.map(emp => {
                      const outstandingCount = [emp.hasProfilePic, emp.hasCnicDoc, emp.hasEducationDoc, emp.hasPoliceDoc].filter(x => !x).length;
                      return (
                        <tr key={emp.employeeId} className="hover:bg-slate-50/50 transition">
                          <td className="p-4 font-mono font-bold text-slate-900">{emp.employeeId}</td>
                          <td className="p-4">
                            <div className="font-extrabold text-slate-850">{emp.firstName} {emp.lastName}</div>
                            <div className="text-[10px] text-slate-405 italic">{emp.position}</div>
                          </td>
                          <td className="p-4 text-slate-600">
                            <div className="font-semibold">{emp.department}</div>
                            <div className="text-[10px] font-mono text-slate-400">{emp.placeOfPosting}</div>
                          </td>
                          
                          {/* File status indicators */}
                          <td className="p-2 text-center">
                            <div className="inline-flex items-center justify-center">
                              {emp.hasProfilePic ? (
                                <CheckSquare className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                              ) : (
                                <XSquare className="w-5 h-5 text-rose-455 fill-rose-50" />
                              )}
                            </div>
                          </td>

                          <td className="p-2 text-center">
                            <div className="inline-flex items-center justify-center">
                              {emp.hasCnicDoc ? (
                                <CheckSquare className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                              ) : (
                                <XSquare className="w-5 h-5 text-rose-455 fill-rose-50" />
                              )}
                            </div>
                          </td>

                          <td className="p-2 text-center">
                            <div className="inline-flex items-center justify-center">
                              {emp.hasEducationDoc ? (
                                <CheckSquare className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                              ) : (
                                <XSquare className="w-5 h-5 text-rose-455 fill-rose-50" />
                              )}
                            </div>
                          </td>

                          <td className="p-2 text-center">
                            <div className="inline-flex items-center justify-center">
                              {emp.hasPoliceDoc ? (
                                <CheckSquare className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                              ) : (
                                <XSquare className="w-5 h-5 text-rose-455 fill-rose-50" />
                              )}
                            </div>
                          </td>

                          <td className="p-4 text-right">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black ${
                              outstandingCount === 4
                                ? 'bg-red-50 text-red-650 border border-red-200'
                                : 'bg-amber-50 text-amber-650 border border-amber-200'
                            }`}>
                              {outstandingCount} FILES REQUIRED
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW B: DISCIPLINARY LOGS */}
        {activeReport === 'warnings' && (
          <div className="p-6 space-y-6">
            
            {/* AUDIT HEALTH CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-205 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Total Warnings Logged</div>
                <div className="text-xl font-bold text-slate-900 font-mono">{totalWarningsCount} issued letters</div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-none">Active disciplinary actions pending resolution</p>
              </div>

              <div className="bg-slate-50 border border-slate-205 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Frequent Issues Sector</div>
                <div className="text-xl font-bold text-slate-900 font-mono">Operations</div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-none">Most warnings correlate to field worker absenteeism</p>
              </div>

              <div className="bg-slate-50 border border-slate-205 rounded-2xl p-4 text-left">
                <div className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase mb-1">Registry Discipline Ratio</div>
                <div className="text-xl font-bold text-emerald-600 font-mono">
                  {Math.round(((employees.length - totalWarningsCount) / (employees.length || 1)) * 100)}% Clear
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-none">Proportion of staff without caution issues</p>
              </div>
            </div>

            {/* DISCIPLINARY SEARCH FILTER */}
            <div className="bg-slate-50 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
              
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter disciplinary listings by name or identifier..."
                  value={warningsSearch}
                  onChange={(e) => setWarningsSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-205 text-xs text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="w-full md:w-56">
                <select
                  value={warningsDeptFilter}
                  onChange={(e) => setWarningsDeptFilter(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-205 text-xs text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* DATA LIST TABLE */}
            <div className="overflow-x-auto border border-slate-200/80 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-100 font-mono text-[9px] uppercase tracking-wider border-b border-slate-800">
                    <th className="p-4">Employee ID</th>
                    <th className="p-4">Employee Name</th>
                    <th className="p-4">Department & Post</th>
                    <th className="p-4">Warning Stage</th>
                    <th className="p-4">Incident Log / Penalty Remarks</th>
                    <th className="p-4 text-right">Audit Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredWarningsStaff.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400 font-mono">
                        <AlertCircle className="w-8 h-8 mx-auto stroke-1 text-slate-300 mb-2" />
                        No staff profiles contain marked disciplinary warning indicators.
                      </td>
                    </tr>
                  ) : (
                    filteredWarningsStaff.map(emp => (
                      <tr key={emp.employeeId} className="hover:bg-slate-50/50 transition">
                        <td className="p-4 font-mono font-extrabold text-slate-900">{emp.employeeId}</td>
                        <td className="p-4 font-bold text-slate-800">{emp.firstName} {emp.lastName}</td>
                        <td className="p-4">
                          <div className="font-semibold text-slate-700">{emp.department}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{emp.placeOfPosting}</div>
                        </td>
                        <td className="p-4">
                          <span className="inline-flex px-2 px-2.5 py-0.5 font-bold font-mono text-[9px] rounded-lg tracking-wider text-rose-700 bg-rose-50 border border-rose-200 uppercase">
                            {emp.warning}
                          </span>
                        </td>
                        <td className="p-4 text-slate-550 max-w-sm font-sans text-[11px] leading-relaxed">
                          {emp.penaltyFineRemarks || <span className="text-slate-400 italic">No formal remarks written.</span>}
                        </td>
                        <td className="p-4 text-right text-[10px] text-slate-401 font-mono">
                          {emp.updateTime ? emp.updateTime.split('T')[0] : 'N/A'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* VIEW C: UPLOAD METRICS */}
        {activeReport === 'stats' && (
          <div className="p-6 space-y-6">
            
            {/* METRICS INTRODUCTION ROW */}
            <div className="bg-slate-50 border border-slate-205 rounded-2xl p-5 flex items-start gap-4">
              <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Layers className="w-5 h-5 stroke-[2]" />
              </span>
              <div>
                <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-800">Registry Integrity Metrics (Folder Coverage)</h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  The registry integrity score shows the proportion of required profile folders populated. Every active employee must upload a <strong>Profile Photo</strong>, standard <strong>CNIC Copy</strong>, <strong>Education Credential</strong>, and <strong>Clearance Verification</strong> to achieve a perfect 100% upload compliance audit indicator.
                </p>
              </div>
            </div>

            {/* DEPARTMENT-WISE TABLE SUMMARY */}
            <div className="overflow-x-auto border border-slate-200/85 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-100 font-mono text-[9px] uppercase tracking-wider border-b border-slate-800">
                    <th className="p-4">Department Name</th>
                    <th className="p-4 text-right">Active Staff Count</th>
                    <th className="p-4 text-center">Photo uploads (%)</th>
                    <th className="p-4 text-center">CNIC copy (%)</th>
                    <th className="p-4 text-center">Edu doc (%)</th>
                    <th className="p-4 text-center">Police verif (%)</th>
                    <th className="p-4 text-right">Total integrity score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {departmentStats.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-slate-400 font-mono">
                        No department lists compiled. Seed initial records to generate metrics.
                      </td>
                    </tr>
                  ) : (
                    departmentStats.map(stat => {
                      const totalDocsPossible = stat.total * 4;
                      const totalDocsFound = stat.profilePicCount + stat.cnicDocCount + stat.educationDocCount + stat.policeDocCount;
                      
                      return (
                        <tr key={stat.department} className="hover:bg-slate-50/50 transition">
                          <td className="p-4 font-extrabold text-slate-850 font-sans">{stat.department}</td>
                          <td className="p-4 text-right font-mono font-bold text-slate-600">{stat.total} employees</td>
                          
                          <td className="p-4 text-center">
                            <div className="font-mono font-bold text-slate-800">
                              {stat.total > 0 ? Math.round((stat.profilePicCount / stat.total) * 100) : 0}%
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{stat.profilePicCount} of {stat.total}</div>
                          </td>

                          <td className="p-4 text-center">
                            <div className="font-mono font-bold text-slate-800">
                              {stat.total > 0 ? Math.round((stat.cnicDocCount / stat.total) * 100) : 0}%
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{stat.cnicDocCount} of {stat.total}</div>
                          </td>

                          <td className="p-4 text-center">
                            <div className="font-mono font-bold text-slate-800">
                              {stat.total > 0 ? Math.round((stat.educationDocCount / stat.total) * 100) : 0}%
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{stat.educationDocCount} of {stat.total}</div>
                          </td>

                          <td className="p-4 text-center">
                            <div className="font-mono font-bold text-slate-800">
                              {stat.total > 0 ? Math.round((stat.policeDocCount / stat.total) * 100) : 0}%
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{stat.policeDocCount} of {stat.total}</div>
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <span className={`px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-black border ${
                                stat.integrityRate >= 80 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                  : stat.integrityRate >= 50 
                                    ? 'bg-amber-50 text-amber-700 border-amber-200' 
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}>
                                {stat.integrityRate}% INTEGRITY
                              </span>
                            </div>
                            <div className="text-[8.5px] text-slate-400 mt-1 font-mono tracking-wider uppercase">
                              {totalDocsFound} / {totalDocsPossible} files uploaded
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
