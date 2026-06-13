/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Employee } from '../types';
import { saveEmployee, getAllEmployees } from '../db';
import { 
  X, Upload, CheckCircle2, AlertCircle, FileSpreadsheet, 
  ClipboardCheck, ArrowRight, Info, HelpCircle, DownloadCloud, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Roster field definitions with representative mapping keywords
const SCHEMA_FIELDS: { key: keyof Employee; label: string; keywords: string[]; required: boolean }[] = [
  { key: 'employeeId', label: 'Employee ID', required: true, keywords: ['id', 'empid', 'employeeid', 'staffid', 'employee id', 'staff id', 'code'] },
  { key: 'firstName', label: 'First Name', required: true, keywords: ['first', 'firstname', 'first name', 'name', 'english name', 'given name'] },
  { key: 'lastName', label: 'Last Name', required: false, keywords: ['last', 'lastname', 'last name', 'surname', 'family name'] },
  { key: 'localName', label: 'Local Name (Urdu)', required: false, keywords: ['local', 'localname', 'local name', 'urdu', 'native name', 'urdu name', 'local name (urdu)', 'native'] },
  { key: 'fatherName', label: 'Father Name', required: false, keywords: ['father', 'fathername', 'father name', 'patronymic'] },
  { key: 'motherName', label: 'Mother Name', required: false, keywords: ['mother', 'mothername', 'mother name'] },
  { key: 'gender', label: 'Gender', required: false, keywords: ['gender', 'sex'] },
  { key: 'dateOfBirth', label: 'Date of Birth', required: false, keywords: ['dob', 'birth', 'dateofbirth', 'birthdate', 'date of birth'] },
  { key: 'religion', label: 'Religion', required: false, keywords: ['religion', 'sect'] },
  { key: 'mobileNo', label: 'Mobile No', required: false, keywords: ['mobile', 'phone', 'mobileno', 'contact', 'cell', 'mobile no', 'phone number'] },
  { key: 'email', label: 'Email', required: false, keywords: ['email', 'e-mail', 'mail', 'email address'] },
  { key: 'address', label: 'Address', required: false, keywords: ['address', 'home address', 'residence', 'location'] },
  { key: 'superior', label: 'Superior / Reporting', required: false, keywords: ['superior', 'manager', 'reporting', 'supervisor', 'boss', 'line manager'] },
  { key: 'cardNo', label: 'Card NO / RF Card', required: false, keywords: ['card', 'cardno', 'card no', 'badge', 'card no.', 'rfid'] },
  { key: 'department', label: 'Department', required: false, keywords: ['department', 'dept', 'division', 'sectt'] },
  { key: 'departmentCode', label: 'Department Code', required: false, keywords: ['departmentcode', 'deptcode', 'dept_code', 'department code'] },
  { key: 'position', label: 'Position / Title', required: false, keywords: ['position', 'designation', 'role', 'title', 'job title'] },
  { key: 'employmentType', label: 'Employment Type', required: false, keywords: ['employmenttype', 'type', 'contract type', 'employment type', 'status type'] },
  { key: 'hiredDate', label: 'Hired Date', required: false, keywords: ['hired', 'hiredate', 'hireddate', 'joining', 'hired date', 'date hired'] },
  { key: 'placeOfPosting', label: 'Place of Posting', required: false, keywords: ['placeofposting', 'location site', 'posting', 'place of posting', 'site'] },
  { key: 'assignType', label: 'Assign Type', required: false, keywords: ['assigntype', 'assign', 'allocation', 'assign type'] },
  { key: 'workerCategory', label: 'Worker Category', required: false, keywords: ['workercategory', 'category', 'status', 'worker category'] },
  { key: 'assistantManagerOpsHead', label: 'Asst Manager / Ops Head', required: false, keywords: ['assistant', 'assistantmanager', 'opshead', 'ops head', 'assistant manager operations/head'] },
  { key: 'typeUrbanRural', label: 'Geography Type', required: false, keywords: ['urban', 'rural', 'geography', 'type (urban/rural)'] },
  { key: 'areaCode', label: 'Area Code', required: false, keywords: ['areacode', 'area_code', 'zip', 'postal', 'area code'] },
  { key: 'area', label: 'Area / Territory', required: false, keywords: ['area', 'region', 'zone', 'territory'] },
  { key: 'salaryRate', label: 'Salary Rate', required: false, keywords: ['salary', 'salaryrate', 'rate', 'pay', 'salary rate', 'monthly salary'] },
  { key: 'branchCode', label: 'Branch Code', required: false, keywords: ['branch', 'branchcode', 'branch code'] },
  { key: 'bankAccountNo', label: 'Bank Account No', required: false, keywords: ['bank', 'account', 'acc', 'bankaccount', 'bank account', 'account no', 'bank account no'] },
  { key: 'cnic', label: 'CNIC No', required: false, keywords: ['cnic', 'cnicno', 'national id', 'cnic number', 'cnic no'] },
  { key: 'cnicIssuanceDate', label: 'CNIC Issuance Date', required: false, keywords: ['issuance', 'issuedate', 'cnic issuance date', 'cnic issue'] },
  { key: 'cnicExpDate', label: 'CNIC Exp Date', required: false, keywords: ['exp', 'expiry', 'cnicexpdate', 'cnic exp date'] },
  { key: 'ssCardStatus', label: 'SS Card Status', required: false, keywords: ['sscard', 'sscardstatus', 'ss card status', 'social security status'] },
  { key: 'ssCardNo', label: 'SS Card NO', required: false, keywords: ['sscardno', 'ss card no', 'social security number'] },
  { key: 'policeVerification', label: 'Police Verification', required: false, keywords: ['police', 'verification', 'policeverification', 'police verification'] },
  { key: 'education', label: 'Education / Degree', required: false, keywords: ['education', 'degree', 'qualification', 'academic'] },
  { key: 'warning', label: 'Warning Records', required: false, keywords: ['warning', 'warnings', 'reprimand'] },
  { key: 'penaltyFineRemarks', label: 'Penalty/Fine/Remarks', required: false, keywords: ['penalty', 'fine', 'remarks', 'penalty/fine rs./remarks'] },
  { key: 'appStatus', label: 'APP Status', required: false, keywords: ['appstatus', 'app status', 'app_status', 'active status'] },
];

interface ImportStaffModalProps {
  onClose: () => void;
  onImportSuccess: () => void;
}

export default function ImportStaffModal({ onClose, onImportSuccess }: ImportStaffModalProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Parse state
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<'csv' | 'json' | null>(null);
  const [parsedEmployees, setParsedEmployees] = useState<Partial<Employee>[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({}); // originalCSVHeaderName -> TargetEmployeeSchemaKey
  
  // Custom configurations
  const [importOption, setImportOption] = useState<'merge' | 'skip' | 'overwrite'>('merge');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper: Advanced Escaped CSV parsing
  const parseCSVRows = (text: string): string[][] => {
    const result: string[][] = [];
    let row: string[] = [];
    let inQuotes = false;
    let currentVal = '';
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          currentVal += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentVal.trim());
        currentVal = '';
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++; // skip \n
        }
        row.push(currentVal.trim());
        result.push(row);
        row = [];
        currentVal = '';
      } else {
        currentVal += char;
      }
    }
    
    if (currentVal || row.length > 0) {
      row.push(currentVal.trim());
      result.push(row);
    }
    
    // Remove blank rows
    return result.filter(r => r.length > 0 && r.some(cell => cell !== ''));
  };

  // Automatically intelligent mapper based on similarity normalized keywords
  const generateAutoMapping = (csvHeaders: string[]) => {
    const map: Record<string, string> = {};
    
    csvHeaders.forEach(col => {
      const normalizedHeader = col.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      // Attempt to find schema field matching keywords
      const matchedField = SCHEMA_FIELDS.find(field => {
        return field.keywords.some(kw => {
          const normalizedKeyword = kw.toLowerCase().replace(/[^a-z0-9]/g, '');
          return normalizedHeader === normalizedKeyword || normalizedHeader.includes(normalizedKeyword);
        });
      });
      
      if (matchedField) {
        map[col] = matchedField.key;
      } else {
        map[col] = 'ignore'; // ignore by default
      }
    });

    setColumnMapping(map);
  };

  // Process and analyze file contents
  const processFile = async (file: File) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setFileName(file.name);

    const reader = new FileReader();
    
    if (file.name.endsWith('.json')) {
      setFileType('json');
      reader.onload = async (e) => {
        try {
          const text = e.target?.result as string;
          const data = JSON.parse(text);
          
          let list: any[] = [];
          
          // Case 1: Standard system backup JSON
          if (data.checksum === 'HRMS_LOCAL_LEDGER_BACKUP' && Array.isArray(data.employees)) {
            list = data.employees;
          } 
          // Case 2: Pure array of employee objects
          else if (Array.isArray(data)) {
            list = data;
          } else {
            throw new Error("JSON file must be a flat array of employees or a SwissLedger backup file.");
          }

          if (list.length === 0) {
            throw new Error("The uploaded JSON file is empty.");
          }

          setParsedEmployees(list);
          setIsAnalyzing(false);
        } catch (err) {
          console.error(err);
          setErrorMsg(err instanceof Error ? err.message : 'Invalid JSON ledger format.');
          setIsAnalyzing(false);
          setFileType(null);
        }
      };
      reader.readAsText(file);
    } else if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
      setFileType('csv');
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const rows = parseCSVRows(text);
          
          if (rows.length < 2) {
            throw new Error("The CSV roster does not contain enough records (missing header or content rows).");
          }

          const rawHeaders = rows[0];
          const rawDataRows = rows.slice(1);

          setHeaders(rawHeaders);
          setRawRows(rawDataRows);
          generateAutoMapping(rawHeaders);
          setIsAnalyzing(false);
        } catch (err) {
          console.error(err);
          setErrorMsg(err instanceof Error ? err.message : 'Invalid CSV file structure.');
          setIsAnalyzing(false);
          setFileType(null);
        }
      };
      reader.readAsText(file, 'utf-8'); // Read with utf-8 to preserve custom local language scripts
    } else {
      setErrorMsg("Unauthorized format: please upload a valid spreadsheet file (.csv) or database exchange file (.json).");
      setIsAnalyzing(false);
    }
  };

  // Convert raw CSV rows to state based on current mapped columns
  const getMappedEmployees = (): Partial<Employee>[] => {
    if (fileType !== 'csv') return parsedEmployees;

    return rawRows.map(row => {
      const emp: any = {};
      
      headers.forEach((hdr, colIndex) => {
        const schemaKey = columnMapping[hdr];
        if (schemaKey && schemaKey !== 'ignore' && colIndex < row.length) {
          emp[schemaKey] = row[colIndex];
        }
      });
      
      return emp as Partial<Employee>;
    });
  };

  // Map state logic
  const handleMapChange = (hdr: string, val: string) => {
    setColumnMapping(prev => ({
      ...prev,
      [hdr]: val
    }));
  };

  // File drop/drag mechanics
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      processFile(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  // Trigger Excel-compatible demo template generation and download
  const handleTemplateDownload = () => {
    const sampleHeaders = SCHEMA_FIELDS.map(f => f.label);
    const sampleKeys = SCHEMA_FIELDS.map(f => f.key);
    
    // Create an elegant Pakistani corporate staff sample record to serve as reference
    const sampleRowValues = sampleKeys.map(key => {
      switch (key) {
        case 'employeeId': return 'EMP-999';
        case 'firstName': return 'Kashif';
        case 'lastName': return 'Mehmood';
        case 'localName': return 'کاشف محمود';
        case 'fatherName': return 'Muhammad Mehmood';
        case 'motherName': return 'Shehnaz Begum';
        case 'gender': return 'Male';
        case 'dateOfBirth': return '1994-06-21';
        case 'religion': return 'Islam';
        case 'mobileNo': return '+92 301 5554819';
        case 'email': return 'kashif.m@company.com';
        case 'address': return 'House 22-C, G.O.R. I, Lahore, Punjab';
        case 'superior': return 'Zain Ul Hassan';
        case 'cardNo': return 'CRD-5028';
        case 'department': return 'Logistics';
        case 'departmentCode': return 'LOG-LHR';
        case 'position': return 'Fleet Officer';
        case 'employmentType': return 'Full-Time Permanent';
        case 'hiredDate': return '2023-01-15';
        case 'placeOfPosting': return 'Raiwind Depot';
        case 'assignType': return 'Direct Allocation';
        case 'workerCategory': return 'Staff';
        case 'assistantManagerOpsHead': return 'Sikandar Hayat';
        case 'typeUrbanRural': return 'Urban';
        case 'areaCode': return 'LHR-042';
        case 'area': return 'Raiwind';
        case 'salaryRate': return '65000';
        case 'branchCode': return 'UBL-0524';
        case 'bankAccountNo': return 'PK12UNIL00052481930284';
        case 'cnic': return '35201-9871024-3';
        case 'cnicIssuanceDate': return '2017-09-02';
        case 'cnicExpDate': return '2027-09-01';
        case 'ssCardStatus': return 'Registered';
        case 'ssCardNo': return 'SS-90483-PK';
        case 'policeVerification': return 'Clear / Verified';
        case 'education': return 'Bachelor of Commerce (B.Com)';
        case 'warning': return 'None';
        case 'penaltyFineRemarks': return 'Punctual with great customer feedback.';
        case 'appStatus': return 'Active';
        default: return '';
      }
    });

    const csvContent = '\uFEFF' + [
      sampleHeaders.join(','),
      sampleRowValues.map(v => {
        const csvStr = String(v).replace(/"/g, '""');
        return csvStr.includes(',') || csvStr.includes('\n') || csvStr.includes('"') ? `"${csvStr}"` : csvStr;
      }).join(',')
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `swissledger_roster_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import finalized mapping into IndexDB database
  const executeImport = async () => {
    const listToImport = getMappedEmployees();
    
    if (listToImport.length === 0) {
      setErrorMsg("No records parsed. Verify your mappings.");
      return;
    }

    // Verify raw requirements (At least Employee ID & First Name)
    const invalidRows = listToImport.filter(emp => !emp.employeeId || !emp.firstName);
    if (invalidRows.length > 0) {
      setErrorMsg(`Pre-import Validation Failed: ${invalidRows.length} rows are missing required 'Employee ID' or 'First Name' files. Please check mapping parameters.`);
      return;
    }

    setIsImporting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      // Load current database roster for conflicts checks
      const existingDbEmployees = await getAllEmployees();
      const existingMap = new Map(existingDbEmployees.map(e => [e.employeeId, e]));

      let successCount = 0;
      let ignoredCount = 0;

      for (const rawEmp of listToImport) {
        const empId = String(rawEmp.employeeId).trim();
        const existingRecord = existingMap.get(empId);

        if (existingRecord) {
          if (importOption === 'skip') {
            ignoredCount++;
            continue; // Skip
          }
        }

        // Generate complete Employee file
        const finalEmployee: Employee = {
          // Fallbacks for any missing attributes
          id: empId,
          employeeId: empId,
          firstName: rawEmp.firstName || 'Imported',
          lastName: rawEmp.lastName || '',
          localName: rawEmp.localName || '',
          fatherName: rawEmp.fatherName || '',
          motherName: rawEmp.motherName || '',
          gender: rawEmp.gender || 'Male',
          dateOfBirth: rawEmp.dateOfBirth || '',
          religion: rawEmp.religion || '',
          mobileNo: rawEmp.mobileNo || '',
          email: rawEmp.email || '',
          address: rawEmp.address || '',
          superior: rawEmp.superior || '',
          cardNo: rawEmp.cardNo || '',
          department: rawEmp.department || 'Operations',
          departmentCode: rawEmp.departmentCode || 'OPS-SUB',
          position: rawEmp.position || 'Staff',
          employmentType: rawEmp.employmentType || 'Full-Time Permanent',
          hiredDate: rawEmp.hiredDate || new Date().toISOString().split('T')[0],
          placeOfPosting: rawEmp.placeOfPosting || 'Urban Office',
          assignType: rawEmp.assignType || 'Direct Allocation',
          workerCategory: rawEmp.workerCategory || 'Staff',
          assistantManagerOpsHead: rawEmp.assistantManagerOpsHead || '',
          typeUrbanRural: rawEmp.typeUrbanRural || 'Urban',
          areaCode: rawEmp.areaCode || 'LHR',
          area: rawEmp.area || 'Lahore',
          salaryRate: rawEmp.salaryRate || '0',
          branchCode: rawEmp.branchCode || '',
          bankAccountNo: rawEmp.bankAccountNo || '',
          cnic: rawEmp.cnic || '',
          cnicIssuanceDate: rawEmp.cnicIssuanceDate || '',
          cnicExpDate: rawEmp.cnicExpDate || '',
          ssCardStatus: rawEmp.ssCardStatus || 'Pending',
          ssCardNo: rawEmp.ssCardNo || 'N/A',
          policeVerification: rawEmp.policeVerification || 'Not Verified',
          education: rawEmp.education || '',
          warning: rawEmp.warning || 'None',
          penaltyFineRemarks: rawEmp.penaltyFineRemarks || '',
          appStatus: rawEmp.appStatus || 'Active',
          
          createdAt: existingRecord ? existingRecord.createdAt : new Date().toISOString(),
          updateTime: new Date().toISOString(),
          
          // Re-map flags safely
          hasProfilePic: existingRecord ? existingRecord.hasProfilePic : false,
          hasCnicDoc: existingRecord ? existingRecord.hasCnicDoc : false,
          hasEducationDoc: existingRecord ? existingRecord.hasEducationDoc : false,
          hasOtherDoc: existingRecord ? existingRecord.hasOtherDoc : false,
          hasPoliceDoc: existingRecord ? existingRecord.hasPoliceDoc : false,
        };

        await saveEmployee(finalEmployee);
        successCount++;
      }

      setSuccessMsg(`Database updated successfully! Imported +${successCount} records, skipped ${ignoredCount} conflicts.`);
      
      // Delay so they can read success visual banner, then reload main roster
      setTimeout(() => {
        onImportSuccess();
        onClose();
      }, 2500);

    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to synchronize imported rows into IndexedDB database.");
    } finally {
      setIsImporting(false);
    }
  };

  const finalMappedList = getMappedEmployees();

  return (
    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in" id="import-assembly-modal">
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-slide-up">
        
        {/* Header toolbar */}
        <div className="bg-slate-950 text-white px-6 py-5 flex items-center justify-between border-b border-emerald-500/10 shrink-0">
          <div className="space-y-1">
            <span className="text-[7.5px] font-bold font-mono text-emerald-400 bg-emerald-500/15 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
              Personnel Registry Assembly
            </span>
            <h2 className="text-base font-bold font-serif italic text-slate-100 flex items-center gap-1.5 leading-none">
              <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-450" /> Import External Staff List
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full transition text-slate-400 hover:text-white border-none cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Stages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-250 text-rose-850 rounded-2xl flex items-start gap-3 text-xs font-semibold leading-relaxed">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">System Error Notification:</span> {errorMsg}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-250 text-emerald-855 rounded-2xl flex items-start gap-3 text-xs font-semibold leading-relaxed animate-bounce">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Import Complete:</span> {successMsg}
              </div>
            </div>
          )}

          {!fileType ? (
            /* STAGE 1: Upload Dropzone & Templates */
            <div className="space-y-6">
              
              {/* Intelligent advice banner */}
              <div className="bg-slate-50 border border-slate-100 p-4.5 rounded-2xl flex gap-3 text-xs leading-relaxed text-slate-600">
                <Info className="w-5 h-5 text-slate-450 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Prerequisite Roster Protocols:</span> Download and fill our template or match column structures. When importing, employees will be populated inside the IndexedDB ledger system. Double entries with identical <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">Employee ID</span> values can be handled via customized collision presets.
                </div>
              </div>

              {/* Drag and Drop Zone */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-4 transition duration-200 cursor-pointer ${
                  isDragOver 
                    ? 'border-emerald-500 bg-emerald-50/20' 
                    : 'border-slate-300 hover:border-emerald-500 hover:bg-slate-50/50'
                }`}
              >
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".csv,.json"
                  className="hidden"
                />
                
                <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full">
                  <Upload className="w-8 h-8 stroke-1.8 animate-pulse" />
                </div>
                
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-sans">Drag & Drop Spreadsheet Files</h3>
                  <p className="text-xs text-slate-500 mt-1">Supports UTF-8 CSV sheets (.csv) or database exports (.json)</p>
                </div>
                
                <span className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-mono text-[9.5px] uppercase tracking-wider font-bold rounded-xl shadow-xs">
                  Select System File
                </span>
              </div>

              {/* Downloadable Reference Template Block */}
              <div className="border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-center bg-slate-50/50 gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="text-xs font-bold text-slate-850 font-serif italic">Need a structural blueprint?</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Download our preloaded Roster Excel CSV template containing all 40+ system fields and real Pakistan corporate staff sample placeholders pre-encoded with Urdu script tags.
                  </p>
                </div>
                <button
                  onClick={handleTemplateDownload}
                  className="flex items-center gap-1.5 px-4.5 py-2.2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-mono uppercase tracking-wider rounded-xl transition cursor-pointer shrink-0"
                >
                  <DownloadCloud className="w-4 h-4 text-slate-500" />
                  Get Template CSV
                </button>
              </div>

            </div>
          ) : isAnalyzing ? (
            /* LOADING / ANALYZING STATE */
            <div className="py-20 text-center space-y-4">
              <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
              <p className="text-xs font-mono text-slate-500 font-semibold uppercase">Analyzing spreadsheet rows & schema fields...</p>
            </div>
          ) : (
            /* STAGE 2: Mapping controls and Live Preview visual grids */
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-3">
                <div>
                  <div className="text-[10px] font-mono text-slate-450 uppercase font-bold">Roster Source Assembly</div>
                  <div className="text-sm font-bold text-slate-800">{fileName} <span className="text-xs text-slate-500 font-normal">({fileType.toUpperCase()} schema)</span></div>
                </div>
                <button 
                  onClick={() => {
                    setFileType(null);
                    setParsedEmployees([]);
                    setHeaders([]);
                    setRawRows([]);
                    setColumnMapping({});
                    setErrorMsg(null);
                  }}
                  className="px-3.5 py-1.5 border border-rose-200 bg-white hover:bg-rose-50 text-rose-650 text-[10px] font-mono uppercase tracking-wider font-bold rounded-lg transition"
                >
                  Discard File
                </button>
              </div>

              {/* 1. Header/Scope mapping panel for CSV sheets */}
              {fileType === 'csv' && (
                <div className="border border-slate-200 rounded-3xl overflow-hidden shadow-xs bg-slate-100/10">
                  <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 font-serif italic text-xs font-semibold text-slate-700 flex items-center justify-between">
                    <span>1. Match Directory Header Values ({headers.length} columns detected)</span>
                    <span className="text-[9px] font-mono uppercase tracking-widest font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">Interactive Matching</span>
                  </div>
                  
                  <div className="p-5 max-h-[220px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                    {headers.map(hdr => {
                      const selectedVal = columnMapping[hdr];
                      const isMapped = selectedVal && selectedVal !== 'ignore';
                      
                      return (
                        <div key={hdr} className="p-3 bg-white border border-slate-250/70 rounded-xl flex items-center justify-between gap-3 text-xs">
                          <span className="font-semibold text-slate-800 truncate max-w-[150px]" title={hdr}>{hdr}</span>
                          <div className="flex items-center gap-2">
                            <ArrowRight className={`w-3.5 h-3.5 ${isMapped ? 'text-emerald-500' : 'text-slate-350'}`} />
                            <select
                              value={selectedVal || 'ignore'}
                              onChange={(e) => handleMapChange(hdr, e.target.value)}
                              className={`px-2.5 py-1 border text-xs rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none focus:border-emerald-500 ${
                                isMapped 
                                  ? 'border-emerald-250 text-emerald-800 bg-emerald-50/20 font-bold' 
                                  : 'border-slate-250 text-slate-400 bg-slate-50'
                              }`}
                            >
                              <option value="ignore">❌ Ignore value</option>
                              {SCHEMA_FIELDS.map(field => (
                                <option key={field.key} value={field.key}>
                                  {field.label} {field.required ? '*' : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Roster Collision Directives */}
              <div className="border border-slate-200 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-850 font-serif italic flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <ClipboardCheck className="w-4 h-4 text-emerald-600" /> 2. Roster Overwriting Collision Directives
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs font-sans">
                  
                  <label className={`p-4 rounded-2xl border cursor-pointer flex gap-3 transition-all duration-150 ${
                    importOption === 'merge' 
                      ? 'border-emerald-500 bg-emerald-50/10 shadow-3xs' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input 
                      type="radio" 
                      name="collision_protocol"
                      checked={importOption === 'merge'} 
                      onChange={() => setImportOption('merge')}
                      className="mt-0.5 accent-emerald-600 cursor-pointer h-4 w-4 shrink-0" 
                    />
                    <div>
                      <div className="font-bold text-slate-800">Append & Merge</div>
                      <div className="text-[10.5px] text-slate-500 leading-tight mt-1">Overwrite database employee records matching IDs, append new ones.</div>
                    </div>
                  </label>

                  <label className={`p-4 rounded-2xl border cursor-pointer flex gap-3 transition-all duration-150 ${
                    importOption === 'skip' 
                      ? 'border-emerald-500 bg-emerald-50/10 shadow-3xs' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input 
                      type="radio" 
                      name="collision_protocol"
                      checked={importOption === 'skip'} 
                      onChange={() => setImportOption('skip')}
                      className="mt-0.5 accent-emerald-600 cursor-pointer h-4 w-4 shrink-0" 
                    />
                    <div>
                      <div className="font-bold text-slate-800">Skip Conflicts</div>
                      <div className="text-[10.5px] text-slate-500 leading-tight mt-1">Skip rows if their Employee ID already exists. Safely keeps active records.</div>
                    </div>
                  </label>

                  <label className={`p-4 rounded-2xl border cursor-pointer flex gap-3 transition-all duration-150 ${
                    importOption === 'overwrite' 
                      ? 'border-emerald-500 bg-emerald-50/10 shadow-3xs' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input 
                      type="radio" 
                      name="collision_protocol"
                      checked={importOption === 'overwrite'} 
                      onChange={() => setImportOption('overwrite')}
                      className="mt-0.5 accent-emerald-600 cursor-pointer h-4 w-4 shrink-0" 
                    />
                    <div>
                      <div className="font-bold text-slate-800">Wipe & Overwrite</div>
                      <div className="text-[10.5px] text-slate-500 leading-tight mt-1">Purges the current roster entirely before executing this clean import.</div>
                    </div>
                  </label>

                </div>
              </div>

              {/* 3. Live Preview Visual Matrix */}
              <div className="border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
                <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 font-serif italic text-xs font-semibold text-slate-705 flex justify-between items-center">
                  <span>3. Visual Row Verification Output (Mapping {finalMappedList.length} rows)</span>
                  <span className="text-[9.5px] font-mono uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">First 5 Preview rows</span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-[#FAF9F6] text-slate-500 font-mono text-[9px] uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-bold font-serif whitespace-nowrap">Status</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">Employee ID</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">English Name</th>
                        <th className="py-3 px-4 text-right font-bold whitespace-nowrap">Urdu (Local) Name</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">Job Designation</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">Division Dept</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">CNIC</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">Mobile No.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[11.5px]">
                      {finalMappedList.slice(0, 5).map((emp, index) => {
                        const hasId = !!emp.employeeId;
                        const hasName = !!emp.firstName;
                        const isValid = hasId && hasName;
                        
                        return (
                          <tr key={index} className="hover:bg-slate-50/60 font-medium">
                            <td className="py-3.5 px-4 font-mono font-bold text-[8.5px]">
                              {isValid ? (
                                <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">READY</span>
                              ) : !hasId ? (
                                <span className="bg-rose-50 text-rose-700 px-2 py-0.5 rounded border border-rose-105" title="Missing employeeId">MISSING ID</span>
                              ) : (
                                <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-105" title="Missing firstName">MISSING NAME</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{emp.employeeId || '—'}</td>
                            <td className="py-3.5 px-4 font-bold text-slate-750">{emp.firstName} {emp.lastName || ''}</td>
                            <td className="py-3.5 px-4 text-right font-serif font-bold text-emerald-800 text-sm">{emp.localName || '—'}</td>
                            <td className="py-3.5 px-4 text-slate-550 italic font-serif">{emp.position || '—'}</td>
                            <td className="py-3.5 px-4 text-slate-500 font-mono text-[10.5px]">{emp.department || '—'}</td>
                            <td className="py-3.5 px-4 text-slate-650 font-mono">{emp.cnic || '—'}</td>
                            <td className="py-3.5 px-4 text-slate-500 font-mono">{emp.mobileNo || '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                
                {finalMappedList.length > 5 && (
                  <div className="bg-slate-50/50 p-3.5 text-center text-[10px] text-slate-400 font-mono tracking-wide border-t border-slate-150">
                    Showing first 5 of {finalMappedList.length} total rows matched in roster.
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* Footer toolbar actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200.5 flex justify-between items-center shrink-0 font-mono">
          <div className="text-xs text-slate-500">
            {fileType && (
              <span>Roster Assembly: <strong className="text-slate-820 font-bold">{finalMappedList.length} staff</strong> prepared.</span>
            )}
          </div>
          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              disabled={isImporting}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-[10px] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
            >
              Cancel Roster
            </button>
            {fileType && (
              <button
                onClick={executeImport}
                disabled={isImporting || finalMappedList.length === 0}
                className="flex items-center gap-1.5 px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-650 text-[10px] font-bold text-white rounded-xl shadow-md hover:shadow-emerald-500/15 hover:opacity-95 transition cursor-pointer active:scale-[0.98] disabled:opacity-40"
              >
                {isImporting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Synchronizing...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="w-4 h-4" />
                    Complete Assembly
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
