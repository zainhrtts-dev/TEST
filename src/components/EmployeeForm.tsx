/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Employee, AttachmentType } from '../types';
import { saveEmployee, saveAttachment, getAttachment } from '../db';
import { getActivePositions, getActiveAreas, getActiveDepartments } from '../constants';
import { 
  Save, X, UploadCloud, CheckCircle, FileText, Delete, Trash, ShieldAlert, AlertCircle, FileCheck 
} from 'lucide-react';

interface EmployeeFormProps {
  employeeToEdit?: Employee | null;
  onSave: () => void;
  onCancel: () => void;
}

interface FileState {
  file: File | null;
  fileName: string;
  fileSize: number;
  fileType: string;
  blob: Blob | null;
  isExisting: boolean;
}

export default function EmployeeForm({ employeeToEdit, onSave, onCancel }: EmployeeFormProps) {
  const isEditMode = !!employeeToEdit;
  const [activeTab, setActiveTab] = useState<'personal' | 'corporate' | 'financial' | 'verification'>('personal');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 40 State fields initialized matching the user request
  const [employeeId, setEmployeeId] = useState('');
  const [firstName, setFirstName] = useState('');
  const [localName, setLocalName] = useState('');
  const [lastName, setLastName] = useState('');
  const [superior, setSuperior] = useState('');
  const [cardNo, setCardNo] = useState('');
  const [department, setDepartment] = useState('');
  const [departmentCode, setDepartmentCode] = useState('');
  const [position, setPosition] = useState('');
  const [employmentType, setEmploymentType] = useState('Full-Time Permanent');
  const [hiredDate, setHiredDate] = useState('');
  const [gender, setGender] = useState('Male');
  const [email, setEmail] = useState('');
  const [appStatus, setAppStatus] = useState('Active');
  const [areaCode, setAreaCode] = useState('');
  const [area, setArea] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [cnic, setCnic] = useState('');
  const [cnicExpDate, setCnicExpDate] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [placeOfPosting, setPlaceOfPosting] = useState('');
  const [assignType, setAssignType] = useState('Direct Allocation');
  const [salaryRate, setSalaryRate] = useState('');
  const [religion, setReligion] = useState('Islam');
  const [workerCategory, setWorkerCategory] = useState('Staff');
  const [branchCode, setBranchCode] = useState('');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [assistantManagerOpsHead, setAssistantManagerOpsHead] = useState('');
  const [typeUrbanRural, setTypeUrbanRural] = useState('Urban');
  const [ssCardStatus, setSSCardStatus] = useState('Registered');
  const [ssCardNo, setSSCardNo] = useState('');
  const [warning, setWarning] = useState('None');
  const [penaltyFineRemarks, setPenaltyFineRemarks] = useState('');
  const [motherName, setMotherName] = useState('');
  const [cnicIssuanceDate, setCnicIssuanceDate] = useState('');
  const [education, setEducation] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [policeVerification, setPoliceVerification] = useState('Clear / Verified');

  // Preloaded lists for dropdown autocompletion suggestions
  const [availablePositions] = useState(() => getActivePositions());
  const [availableAreas] = useState(() => getActiveAreas());
  const [availableDepartments] = useState(() => getActiveDepartments());

  // File Upload State Variables
  const [files, setFiles] = useState<Record<AttachmentType, FileState>>({
    profilePic: { file: null, fileName: '', fileSize: 0, fileType: '', blob: null, isExisting: false },
    cnicDoc: { file: null, fileName: '', fileSize: 0, fileType: '', blob: null, isExisting: false },
    educationDoc: { file: null, fileName: '', fileSize: 0, fileType: '', blob: null, isExisting: false },
    policeDoc: { file: null, fileName: '', fileSize: 0, fileType: '', blob: null, isExisting: false },
    otherDoc: { file: null, fileName: '', fileSize: 0, fileType: '', blob: null, isExisting: false }
  });

  // Populate data when editing an existing staff member
  useEffect(() => {
    if (employeeToEdit) {
      setEmployeeId(employeeToEdit.employeeId || '');
      setFirstName(employeeToEdit.firstName || '');
      setLocalName(employeeToEdit.localName || '');
      setLastName(employeeToEdit.lastName || '');
      setSuperior(employeeToEdit.superior || '');
      setCardNo(employeeToEdit.cardNo || '');
      setDepartment(employeeToEdit.department || '');
      setDepartmentCode(employeeToEdit.departmentCode || '');
      setPosition(employeeToEdit.position || '');
      setEmploymentType(employeeToEdit.employmentType || 'Full-Time Permanent');
      setHiredDate(employeeToEdit.hiredDate || '');
      setGender(employeeToEdit.gender || 'Male');
      setEmail(employeeToEdit.email || '');
      setAppStatus(employeeToEdit.appStatus || 'Active');
      setAreaCode(employeeToEdit.areaCode || '');
      setArea(employeeToEdit.area || '');
      setFatherName(employeeToEdit.fatherName || '');
      setCnic(employeeToEdit.cnic || '');
      setCnicExpDate(employeeToEdit.cnicExpDate || '');
      setAddress(employeeToEdit.address || '');
      setDateOfBirth(employeeToEdit.dateOfBirth || '');
      setPlaceOfPosting(employeeToEdit.placeOfPosting || '');
      setAssignType(employeeToEdit.assignType || 'Direct Allocation');
      setSalaryRate(employeeToEdit.salaryRate || '');
      setReligion(employeeToEdit.religion || 'Islam');
      setWorkerCategory(employeeToEdit.workerCategory || 'Staff');
      setBranchCode(employeeToEdit.branchCode || '');
      setBankAccountNo(employeeToEdit.bankAccountNo || '');
      setAssistantManagerOpsHead(employeeToEdit.assistantManagerOpsHead || '');
      setTypeUrbanRural(employeeToEdit.typeUrbanRural || 'Urban');
      setSSCardStatus(employeeToEdit.ssCardStatus || 'Registered');
      setSSCardNo(employeeToEdit.ssCardNo || '');
      setWarning(employeeToEdit.warning || 'None');
      setPenaltyFineRemarks(employeeToEdit.penaltyFineRemarks || '');
      setMotherName(employeeToEdit.motherName || '');
      setCnicIssuanceDate(employeeToEdit.cnicIssuanceDate || '');
      setEducation(employeeToEdit.education || '');
      setMobileNo(employeeToEdit.mobileNo || '');
      setPoliceVerification(employeeToEdit.policeVerification || 'Clear / Verified');

      // Setup file existence indicators
      setFiles({
        profilePic: { file: null, fileName: employeeToEdit.hasProfilePic ? 'avatar.svg' : '', fileSize: 0, fileType: 'image/svg+xml', blob: null, isExisting: employeeToEdit.hasProfilePic },
        cnicDoc: { file: null, fileName: employeeToEdit.hasCnicDoc ? 'cnic_scan.svg' : '', fileSize: 0, fileType: 'image/svg+xml', blob: null, isExisting: employeeToEdit.hasCnicDoc },
        educationDoc: { file: null, fileName: employeeToEdit.hasEducationDoc ? 'degree.svg' : '', fileSize: 0, fileType: 'image/svg+xml', blob: null, isExisting: employeeToEdit.hasEducationDoc },
        policeDoc: { file: null, fileName: employeeToEdit.hasPoliceDoc ? 'police_clearance.svg' : '', fileSize: 0, fileType: 'image/svg+xml', blob: null, isExisting: employeeToEdit.hasPoliceDoc },
        otherDoc: { file: null, fileName: employeeToEdit.hasOtherDoc ? 'other_doc.svg' : '', fileSize: 0, fileType: 'image/svg+xml', blob: null, isExisting: employeeToEdit.hasOtherDoc }
      });
    } else {
      // Auto-generate employee code on add for neatness
      const randomIdSuffix = Math.floor(100 + Math.random() * 900);
      setEmployeeId(`EMP-${randomIdSuffix}`);
    }
  }, [employeeToEdit]);

  // Handles standard file selection inputs
  const handleFileChange = (type: AttachmentType, file: File | null) => {
    if (!file) return;

    // Convert file to Blob for storage
    const reader = new FileReader();
    reader.onloadend = () => {
      const arrayBuffer = reader.result as ArrayBuffer;
      const blob = new Blob([arrayBuffer], { type: file.type });
      setFiles(prev => ({
        ...prev,
        [type]: {
          file,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          blob,
          isExisting: false
        }
      }));
    };
    reader.readAsArrayBuffer(file);
  };

  // Drag and Drop wrappers
  const handleDragOver = (e: React.DragEvent) => {
     e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, type: AttachmentType) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(type, e.dataTransfer.files[0]);
    }
  };

  const removeFile = (type: AttachmentType) => {
    setFiles(prev => ({
      ...prev,
      [type]: { file: null, fileName: '', fileSize: 0, fileType: '', blob: null, isExisting: false }
    }));
  };

  // Run validation on submit
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!employeeId.trim()) newErrors.employeeId = "Employee ID is required";
    if (!firstName.trim()) newErrors.firstName = "First Name is required";
    if (!lastName.trim()) newErrors.lastName = "Last Name is required";
    if (!cnic.trim()) newErrors.cnic = "CNIC Number is required";
    if (!mobileNo.trim()) newErrors.mobileNo = "Mobile No is required";
    if (!department.trim()) newErrors.department = "Department name is required";

    // CNIC check
    const cnicClean = cnic.replace(/[^0-9-]/g, '');
    if (cnicClean.length < 10) {
      newErrors.cnic = "Please enter a valid CNIC ID";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      alert("Please correct highlighted errors before saving.");
      return;
    }

    setIsSubmitting(true);

    try {
      const targetId = employeeId.trim().toUpperCase();
      
      // Build Employee Profile Record Metadata
      const savedMetadata: Employee = {
        id: targetId,
        employeeId: targetId,
        firstName: firstName.trim(),
        localName: localName.trim(),
        lastName: lastName.trim(),
        superior: superior.trim(),
        cardNo: cardNo.trim(),
        department: department.trim(),
        departmentCode: departmentCode.trim().toUpperCase() || 'OPS',
        position: position.trim(),
        employmentType,
        hiredDate,
        gender,
        email: email.trim(),
        appStatus,
        areaCode: areaCode.trim(),
        area: area.trim(),
        fatherName: fatherName.trim(),
        cnic: cnic.trim(),
        cnicExpDate,
        address: address.trim(),
        dateOfBirth,
        placeOfPosting: placeOfPosting.trim(),
        assignType,
        salaryRate: salaryRate.trim(),
        religion,
        workerCategory,
        branchCode: branchCode.trim(),
        bankAccountNo: bankAccountNo.trim(),
        assistantManagerOpsHead: assistantManagerOpsHead.trim(),
        typeUrbanRural,
        ssCardStatus,
        ssCardNo: ssCardNo.trim(),
        warning: warning.trim(),
        penaltyFineRemarks: penaltyFineRemarks.trim(),
        motherName: motherName.trim(),
        cnicIssuanceDate,
        education: education.trim(),
        mobileNo: mobileNo.trim(),
        policeVerification,
        createdAt: employeeToEdit ? employeeToEdit.createdAt : new Date().toISOString(),
        updateTime: new Date().toISOString(),
        
        // Attachment flags reflect whether files exist or have new uploads
        hasProfilePic: !!(files.profilePic.isExisting || files.profilePic.blob),
        hasCnicDoc: !!(files.cnicDoc.isExisting || files.cnicDoc.blob),
        hasEducationDoc: !!(files.educationDoc.isExisting || files.educationDoc.blob),
        hasPoliceDoc: !!(files.policeDoc.isExisting || files.policeDoc.blob),
        hasOtherDoc: !!(files.otherDoc.isExisting || files.otherDoc.blob),
      };

      // Save employee meta
      await saveEmployee(savedMetadata);

      // Now dispatch newly uploaded files to attachments store
      const uploadPromises = (Object.entries(files) as [AttachmentType, FileState][]).map(async ([key, state]) => {
        if (!state.isExisting && state.blob) {
          await saveAttachment({
            id: `${targetId}_${key}`,
            employeeId: targetId,
            type: key,
            fileName: state.fileName,
            fileType: state.fileType,
            fileSize: state.fileSize,
            blob: state.blob,
            uploadedAt: new Date().toISOString()
          });
        }
      });

      await Promise.all(uploadPromises);
      onSave(); // Trigger callback
    } catch (err) {
      console.error(err);
      alert("Failed to save employee profile. IndexedDB error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden" id="staff-form-card">
      <div className="bg-gradient-to-r from-emerald-50/70 via-slate-50 to-emerald-55/35 px-6 py-5 border-b border-emerald-100/50 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-serif italic">{isEditMode ? 'Update Staff Member Profile' : 'Register New Staff Member'}</h2>
          <p className="text-xs text-slate-450 mt-0.5">Enter complete credentials matching administrative ledger files.</p>
        </div>
        <button 
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Internal Tabs for Form Sections */}
      <div className="border-b border-emerald-50/60 bg-slate-50/50 flex">
        {[
          { id: 'personal', label: '1. Identity & Family' },
          { id: 'corporate', label: '2. Job Info & Area' },
          { id: 'financial', label: '3. Finance Details' },
          { id: 'verification', label: '4. Documents scan' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3.5 text-center text-[10px] font-bold border-b-2 font-mono uppercase tracking-wider transition ${
              activeTab === tab.id 
                ? 'border-emerald-600 text-emerald-700 bg-white' 
                : 'border-transparent text-slate-400 hover:text-emerald-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleFormSubmit} className="p-6 md:p-8 space-y-6">
        
        {/* SUB-SECTION 1: PERSONAL IDENTITY DETAILS */}
        {activeTab === 'personal' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5">Direct Personal & Family Particulars</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              
              {/* Employee ID */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Employee ID <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  disabled={isEditMode}
                  placeholder="e.g. EMP-1049"
                  className={`w-full px-3 py-2 border rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700 bg-neutral-50 ${
                    errors.employeeId ? 'border-red-500 focus:ring-red-200' : 'border-neutral-300'
                  }`}
                />
                {errors.employeeId && <p className="text-[11px] text-red-500 mt-1">{errors.employeeId}</p>}
              </div>

              {/* First Name */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">First Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Zain"
                  className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700 ${
                    errors.firstName ? 'border-red-500 focus:ring-red-200' : 'border-neutral-300'
                  }`}
                />
                {errors.firstName && <p className="text-[11px] text-red-500 mt-1">{errors.firstName}</p>}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Last Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Ul Hassan"
                  className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700 ${
                    errors.lastName ? 'border-red-500 focus:ring-red-200' : 'border-neutral-300'
                  }`}
                />
                {errors.lastName && <p className="text-[11px] text-red-500 mt-1">{errors.lastName}</p>}
              </div>

              {/* Local Name (e.g. Urdu/regional script) */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Local Name (اردو نام)</label>
                <input
                  type="text"
                  value={localName}
                  onChange={(e) => setLocalName(e.target.value)}
                  placeholder="جیسے: زین الحسن"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono text-emerald-800 placeholder-neutral-300 focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Father Name */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Father Name</label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="Father's full name"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Mother Name */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Mother Name</label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="Mother's name"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* DOB */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Date Of Birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Religion */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Religion</label>
                <input
                  type="text"
                  value={religion}
                  onChange={(e) => setReligion(e.target.value)}
                  placeholder="e.g. Islam"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Mobile No */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Mobile No <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                  placeholder="e.g. +92 300 1234567"
                  className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700 ${
                    errors.mobileNo ? 'border-red-500' : 'border-neutral-300'
                  }`}
                />
                {errors.mobileNo && <p className="text-[11px] text-red-500 mt-1">{errors.mobileNo}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Education Level */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Academic Education</label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. Bachelor/Master (MBA/DAE)"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>
            </div>

            {/* Residential Address physical location */}
            <div>
              <label className="block text-xs font-bold text-neutral-600 mb-1.5">Residential Permanent Address</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full residential address, district, state..."
                rows={2}
                className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700 resize-none"
              />
            </div>
          </div>
        )}

        {/* SUB-SECTION 2: CORPORATE STRUCTURE AND ASSIGNMENTS */}
        {activeTab === 'corporate' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5">Corporate & Command Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              
              {/* Department */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Department Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  list="form-departments-list"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Operations, Logistics"
                  className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700 ${
                    errors.department ? 'border-red-500' : 'border-neutral-300'
                  }`}
                />
                <datalist id="form-departments-list">
                  {availableDepartments.map(d => <option key={d} value={d} />)}
                </datalist>
                {errors.department && <p className="text-[11px] text-red-500 mt-1">{errors.department}</p>}
              </div>

              {/* Department Code */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Department Code</label>
                <input
                  type="text"
                  value={departmentCode}
                  onChange={(e) => setDepartmentCode(e.target.value)}
                  placeholder="e.g. OPS-LHR"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Position */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Designated Position / Title</label>
                <input
                  type="text"
                  list="form-positions-list"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="e.g. Operations Coordinator"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
                <datalist id="form-positions-list">
                  {availablePositions.map(p => <option key={p} value={p} />)}
                </datalist>
              </div>

              {/* Superior */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Reporting Superior (Manager)</label>
                <input
                  type="text"
                  value={superior}
                  onChange={(e) => setSuperior(e.target.value)}
                  placeholder="Manager's full name"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Card NO. */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Identity Card NO.</label>
                <input
                  type="text"
                  value={cardNo}
                  onChange={(e) => setCardNo(e.target.value)}
                  placeholder="e.g. CRD-9481"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Employment Type */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Employment Tier Type</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                >
                  <option value="Full-Time Permanent">Full-Time Permanent</option>
                  <option value="Contractual Officer">Contractual Officer</option>
                  <option value="Temporary Probation">Temporary Probation</option>
                  <option value="Outsourced Labor">Outsourced Labor</option>
                </select>
              </div>

              {/* Hired Date */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Date Of Joining (Hired)</label>
                <input
                  type="date"
                  value={hiredDate}
                  onChange={(e) => setHiredDate(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* APP Status */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">State Status</label>
                <select
                  value={appStatus}
                  onChange={(e) => setAppStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-700 font-semibold text-emerald-800"
                >
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Terminated">Terminated</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              {/* Worker Category */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Worker Category</label>
                <input
                  type="text"
                  value={workerCategory}
                  onChange={(e) => setWorkerCategory(e.target.value)}
                  placeholder="e.g. Staff, Technical, Manager"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Assistant Manager Operations/Head */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Assistant Manager Operations / Head</label>
                <input
                  type="text"
                  value={assistantManagerOpsHead}
                  onChange={(e) => setAssistantManagerOpsHead(e.target.value)}
                  placeholder="AM Ops full name"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Place of Posting */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Place of Posting</label>
                <input
                  type="text"
                  value={placeOfPosting}
                  onChange={(e) => setPlaceOfPosting(e.target.value)}
                  placeholder="City branch / Depot"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Assign Type */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Assign Type</label>
                <input
                  type="text"
                  value={assignType}
                  onChange={(e) => setAssignType(e.target.value)}
                  placeholder="e.g. Direct, Delegative"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

            </div>

            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5 pt-4">Posting Region Codes</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              {/* Type (Urban/Rural) */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Area Registry Type (Urban/Rural)</label>
                <select
                  value={typeUrbanRural}
                  onChange={(e) => setTypeUrbanRural(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                >
                  <option value="Urban">Urban Area</option>
                  <option value="Rural">Rural Area</option>
                </select>
              </div>

              {/* Area */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Area District</label>
                <input
                  type="text"
                  list="form-areas-list"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Cantt Lahore"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
                <datalist id="form-areas-list">
                  {availableAreas.map(a => <option key={a} value={a} />)}
                </datalist>
              </div>

              {/* Area Code */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Area Code</label>
                <input
                  type="text"
                  value={areaCode}
                  onChange={(e) => setAreaCode(e.target.value)}
                  placeholder="e.g. LHR-042"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB-SECTION 3: FINANCIAL LEDGER SETUPS */}
        {activeTab === 'financial' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5">Financial & Compensation Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              
              {/* Salary Rate */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Salary Rate (Monthly / PKR)</label>
                <input
                  type="number"
                  value={salaryRate}
                  onChange={(e) => setSalaryRate(e.target.value)}
                  placeholder="e.g. 85000"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Branch Code */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Bank Branch Code</label>
                <input
                  type="text"
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value)}
                  placeholder="e.g. HBL-0248"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Bank Account No */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Bank Account IBAN / Number</label>
                <input
                  type="text"
                  value={bankAccountNo}
                  onChange={(e) => setBankAccountNo(e.target.value)}
                  placeholder="Enter full IBAN number"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

            </div>
          </div>
        )}

        {/* SUB-SECTION 4: IDENTIFICATIONS & UPLOADS */}
        {activeTab === 'verification' && (
          <div className="space-y-6">
            
            {/* Credentials Fields */}
            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5">National Ledger Identities</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              {/* CNIC Number */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">CNIC Card Number <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="e.g. 35201-1234567-1"
                  className={`w-full px-3 py-2 border rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700 ${
                    errors.cnic ? 'border-red-500' : 'border-neutral-300'
                  }`}
                />
                {errors.cnic && <p className="text-[11px] text-red-500 mt-1">{errors.cnic}</p>}
              </div>

              {/* CNIC Issuance Date */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">CNIC Issuance Date</label>
                <input
                  type="date"
                  value={cnicIssuanceDate}
                  onChange={(e) => setCnicIssuanceDate(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* CNIC Exp Date */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">CNIC Expiry Date</label>
                <input
                  type="date"
                  value={cnicExpDate}
                  onChange={(e) => setCnicExpDate(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Social Security Status */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">SS Card Status</label>
                <select
                  value={ssCardStatus}
                  onChange={(e) => setSSCardStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                >
                  <option value="Registered">Registered</option>
                  <option value="Pending">Pending / Unregistered</option>
                  <option value="Not Applicable">Not Applicable</option>
                </select>
              </div>

              {/* SS Card NO */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Social Security Card NO</label>
                <input
                  type="text"
                  value={ssCardNo}
                  onChange={(e) => setSSCardNo(e.target.value)}
                  placeholder="e.g. SS-LA-4819"
                  className="w-full px-2.5 py-2 border border-neutral-300 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Police Verification */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Police Verification</label>
                <select
                  value={policeVerification}
                  onChange={(e) => setPoliceVerification(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                >
                  <option value="Clear / Verified">Clear / Verified</option>
                  <option value="Pending Investigation">Pending Investigation</option>
                  <option value="Warning flagged">Warning Flagged</option>
                </select>
              </div>
            </div>

            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5 pt-4">Warnings & Penalties Remarks</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Warnings */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Administrative Warnings / Remarks</label>
                <input
                  type="text"
                  value={warning}
                  onChange={(e) => setWarning(e.target.value)}
                  placeholder="Warnings list, or 'None'"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>

              {/* Penalties */}
              <div>
                <label className="block text-xs font-bold text-neutral-600 mb-1.5">Penalties / Fine / Remarks</label>
                <input
                  type="text"
                  value={penaltyFineRemarks}
                  onChange={(e) => setPenaltyFineRemarks(e.target.value)}
                  placeholder="Fine amount deductions or performance notes"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-neutral-700"
                />
              </div>
            </div>

            {/* DRAG AND DROP FILE COMPLIANCE UPLOADERS */}
            <h3 className="text-xs font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-1.5 pt-4">Compliance Document Uploaders</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { type: 'profilePic', title: 'Profile Picture', desc: 'Avatar portrait (JPEG/PNG/SVG)' },
                { type: 'cnicDoc', title: 'CNIC Card Scan', desc: 'Front & back ID scan' },
                { type: 'educationDoc', title: 'Academic Degree Copy', desc: 'University diploma certified scan' },
                { type: 'policeDoc', title: 'Police Clear Slip', desc: 'Local police verification report copy' },
                { type: 'otherDoc', title: 'Miscellaneous Docs', desc: 'Other compliance files' }
              ].map(item => {
                const state = files[item.type as AttachmentType];
                return (
                  <div 
                    key={item.type}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, item.type as AttachmentType)}
                    className="border border-dashed border-neutral-300 rounded-xl p-4.5 bg-neutral-50/50 flex flex-col justify-between hover:border-neutral-500 transition-colors"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-neutral-700">{item.title}</h4>
                      <p className="text-[10px] text-neutral-400 leading-tight mt-0.5">{item.desc}</p>
                    </div>

                    <div className="mt-4">
                      {state.fileName ? (
                        <div className="flex items-center justify-between bg-white p-2 border border-neutral-200 rounded-lg">
                          <div className="flex items-center gap-2 truncate flex-1 pr-2">
                            <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="text-[11px] font-medium text-neutral-800 truncate" title={state.fileName}>{state.fileName}</span>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => removeFile(item.type as AttachmentType)}
                            className="p-1 text-red-500 hover:bg-neutral-100 rounded-md transition shrink-0"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center p-3 border border-dashed border-neutral-200 rounded-lg bg-white cursor-pointer hover:bg-neutral-50 active:scale-[0.98] transition">
                          <UploadCloud className="w-6 h-6 text-neutral-400 stroke-1" />
                          <span className="text-[10px] font-bold text-neutral-500 mt-1">Select File</span>
                          <span className="text-[9px] text-neutral-400 font-mono mt-0.5">Drag - drop</span>
                          <input
                            type="file"
                            accept="image/*,.pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) => handleFileChange(item.type as AttachmentType, e.target.files ? e.target.files[0] : null)}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* Global Errors Banner */}
        {Object.keys(errors).length > 0 && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 flex gap-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Missing required variables:</span>
              <ul className="list-disc pl-4 mt-1 space-y-0.5 font-semibold">
                {Object.values(errors).map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          </div>
        )}

        {/* Footer actions toolbar */}
        <div className="mt-8 pt-5 border-t border-emerald-50 flex justify-end gap-3 font-mono">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4.5 py-2 border border-slate-205 hover:bg-slate-50 text-[10px] font-bold text-slate-600 rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-[10px] font-bold text-white rounded-xl shadow-sm hover:shadow-md hover:shadow-emerald-500/15 transition active:scale-95 disabled:opacity-50 cursor-pointer border-none"
          >
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Saving Ledger...' : isEditMode ? 'Update Record' : 'Register Member'}
          </button>
        </div>

      </form>
    </div>
  );
}
