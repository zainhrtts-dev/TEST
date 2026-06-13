/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Employee, EmployeeAttachment, AttachmentType } from '../types';
import { getAttachment } from '../db';
import { 
  Building2, Calendar, FileText, User, ShieldAlert, Landmark, Phone, Mail, 
  MapPin, Clock, Edit3, X, Download, Eye, AlertCircle, FileCheck, CircleUser, Printer
} from 'lucide-react';

interface EmployeeDetailProps {
  employee: Employee;
  onEdit: (employee: Employee) => void;
  onClose: () => void;
}

export default function EmployeeDetail({ employee, onEdit, onClose }: EmployeeDetailProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'job' | 'finance' | 'documents'>('profile');
  
  // Print preview configuration states
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printLayout, setPrintLayout] = useState<'badge-v' | 'badge-h' | 'dossier'>('badge-v');
  const [badgeColor, setBadgeColor] = useState<'navy' | 'emerald' | 'amber' | 'slate' | 'crimson'>('navy');

  // Document preview state
  const [previewDocType, setPreviewDocType] = useState<AttachmentType | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<EmployeeAttachment | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(null);

  // Load profile picture on component mount
  useEffect(() => {
    let url: string | null = null;
    if (employee.hasProfilePic) {
      getAttachment(employee.id, 'profilePic').then(attach => {
        if (attach && attach.blob) {
          url = URL.createObjectURL(attach.blob);
          setProfilePicUrl(url);
        }
      }).catch(err => console.error("Error loading profile picture Blob:", err));
    } else {
      setProfilePicUrl(null);
    }

    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [employee]);

  // Load a document and generate safe URL for interactive previewing
  const handlePreviewDoc = async (type: AttachmentType) => {
    setLoadingDoc(true);
    setPreviewDocType(type);
    try {
      const attachment = await getAttachment(employee.id, type);
      if (attachment) {
        setPreviewAttachment(attachment);
        const url = URL.createObjectURL(attachment.blob);
        setPreviewUrl(url);
      } else {
        setPreviewAttachment(null);
        setPreviewUrl(null);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to load document path from local database.");
    } finally {
      setLoadingDoc(false);
    }
  };

  // Close the document previewer and revoke ObjectURLs
  const handleClosePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewDocType(null);
    setPreviewAttachment(null);
    setPreviewUrl(null);
  };

  // Clean-up on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="bg-white rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden animate-fade-in" id="staff-profile-detail">
      
      {/* Detail Header Banner */}
      <div className="bg-gradient-to-r from-emerald-50/70 via-slate-50 to-emerald-55/35 border-b border-emerald-100/50 text-slate-800 p-8 md:p-10 relative">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 bg-slate-200/50 hover:bg-slate-200 text-slate-600 p-2 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 stroke-2" />
        </button>

        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Avatar Area with Elegant Portrait Layout */}
          <div className="relative shrink-0">
            {profilePicUrl ? (
              <img 
                src={profilePicUrl} 
                alt={`${employee.firstName} Profile`} 
                className="w-28 h-28 rounded-[28px] object-cover border-4 border-white shadow-md bg-slate-50"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-28 h-28 rounded-[28px] bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 shadow-md flex items-center justify-center text-white font-serif italic text-4xl uppercase">
                {employee.firstName ? employee.firstName[0] : '—'}
                {employee.lastName ? employee.lastName[0] : ''}
              </div>
            )}
            
            <span className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white ${
              employee.appStatus === 'Active' ? 'bg-emerald-500' : employee.appStatus === 'On Leave' ? 'bg-amber-500' : 'bg-rose-500'
            }`} />
          </div>

          <div className="text-center md:text-left space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold leading-tight text-slate-900">{employee.firstName} {employee.lastName}</h2>
              {employee.localName && (
                <span className="text-sm font-serif italic text-emerald-750 font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-100/80 self-center">
                  {employee.localName}
                </span>
              )}
            </div>
            
            <p className="text-sm text-slate-500 font-medium font-serif italic">{employee.position} &bull; {employee.department}</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-3 text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
              <span className="bg-white/80 px-3 py-1 rounded-full border border-emerald-100/50">ID: {employee.employeeId}</span>
              <span className="bg-white/80 px-3 py-1 rounded-full border border-emerald-100/50">Card: {employee.cardNo || '—'}</span>
              <span className="bg-white/80 px-3 py-1 rounded-full border border-emerald-100/50">Category: {employee.workerCategory || '—'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation tabs for categories */}
      <div className="border-b border-emerald-100/50 bg-white px-4 flex overflow-x-auto gap-1">
        {[
          { id: 'profile', label: 'Personal & Family', icon: User },
          { id: 'job', label: 'Job & Posting', icon: Building2 },
          { id: 'finance', label: 'Finance Ledger', icon: Landmark },
          { id: 'documents', label: 'Document Attachments', icon: FileText }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
               key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3.5 px-4 text-[10px] font-bold font-mono uppercase tracking-wider border-b-2 transition whitespace-nowrap cursor-pointer ${
                isSelected 
                  ? 'border-emerald-600 text-emerald-700 font-extrabold -mb-px' 
                  : 'border-transparent text-slate-400 hover:text-emerald-600 hover:border-emerald-250'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}

        <div className="ml-auto flex items-center pr-2 border-none gap-2 font-mono">
          <button
            onClick={() => setShowPrintModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-slate-355 text-slate-700 text-[9px] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
          >
            <Printer className="w-3 h-3 stroke-[2]" />
            Print Profile
          </button>
          <button
            onClick={() => onEdit(employee)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg hover:shadow-emerald-500/20 text-[9px] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
          >
            <Edit3 className="w-3 h-3 stroke-[2]" />
            Edit Profile
          </button>
        </div>
      </div>

      {/* Tab Contents Frame */}
      <div className="p-8 md:p-10 bg-white">
        
        {/* TAB 1: Profile & General information */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2">Family & Demographics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">First Name</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.firstName || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Last Name</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.lastName || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Local Name / اردو نام</label>
                <div className="mt-1 font-semibold text-emerald-800 font-mono">{employee.localName || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Father Name</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.fatherName || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Mother Name</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.motherName || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Gender</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.gender || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Date Of Birth</label>
                <div className="mt-1 font-semibold text-neutral-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-neutral-400" />
                  {employee.dateOfBirth || '—'}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Religion</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.religion || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Education Level</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.education || '—'}</div>
              </div>
            </div>

            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2 pt-4">Contact Directories</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-neutral-100 rounded-lg text-neutral-500 mt-1">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Mobile Number</label>
                  <div className="mt-0.5 font-semibold text-neutral-800">{employee.mobileNo || '—'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-neutral-100 rounded-lg text-neutral-500 mt-1">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Corporate Email</label>
                  <div className="mt-0.5 font-semibold text-blue-700 hover:underline">{employee.email || '—'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3 md:col-span-2 lg:col-span-1">
                <div className="p-2 bg-neutral-100 rounded-lg text-neutral-500 mt-1">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Current Residential Address</label>
                  <div className="mt-0.5 font-semibold text-neutral-800 leading-normal">{employee.address || '—'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Corporate Job details & Postings */}
        {activeTab === 'job' && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2">Organizational Framework</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Department</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.department || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Department Code</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800">{employee.departmentCode || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Position/Role</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.position || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Direct Reporting Superior</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.superior || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Employment Type</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.employmentType || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Hired Date</label>
                <div className="mt-1 font-semibold text-neutral-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-neutral-400" />
                  {employee.hiredDate || '—'}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Worker Category</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.workerCategory || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Assistant Manager Operations/Head</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.assistantManagerOpsHead || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Card NO.</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800">{employee.cardNo || '—'}</div>
              </div>
            </div>

            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2 pt-4">Posting Location & Areas</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Place of Posting</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.placeOfPosting || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Assignment Type</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.assignType || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Family Type (Urban/Rural)</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.typeUrbanRural || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Area</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.area || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Area Code</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800">{employee.areaCode || '—'}</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Finance and banking setups */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2">Compensation Ledger</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Salary Rate (Monthly / PKR)</label>
                <div className="mt-1 font-extrabold text-neutral-900 text-lg font-mono">
                  {employee.salaryRate 
                    ? `PKR ${Number(employee.salaryRate).toLocaleString()}`
                    : 'Unassigned'
                  }
                </div>
              </div>
            </div>

            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2 pt-4">Direct Deposit Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Bank Account IBAN / No</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800 tracking-wider">
                  {employee.bankAccountNo || 'Not Provided'}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Bank Branch Code</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800">
                  {employee.branchCode || '—'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Documents and Verification lists */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2">Identification Credentials</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">CNIC Number</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800 tracking-wider">{employee.cnic || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">CNIC Issuance Date</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.cnicIssuanceDate || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">CNIC Expiry Date</label>
                <div className="mt-1 font-semibold text-neutral-800">{employee.cnicExpDate || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">SS Card Status</label>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                    employee.ssCardStatus === 'Registered' 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                      : 'bg-amber-50 text-amber-800 border border-amber-100'
                  }`}>
                    {employee.ssCardStatus || 'Pending'}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">SS Card NO.</label>
                <div className="mt-1 font-semibold font-mono text-neutral-800">{employee.ssCardNo || '—'}</div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-400 font-mono uppercase tracking-wider">Police Verification Status</label>
                <div className="mt-1">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                    (employee.policeVerification || '').toLowerCase().includes('clear') || (employee.policeVerification || '').toLowerCase().includes('verified')
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                      : 'bg-red-50 text-red-800 border border-red-100'
                  }`}>
                    <FileCheck className="w-3.5 h-3.5 shrink-0" />
                    {employee.policeVerification || 'Pending / Unverified'}
                  </span>
                </div>
              </div>
            </div>

            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2 pt-4">Verification Incidents & System</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 text-amber-900">
                <label className="block text-[11px] font-bold text-amber-600 font-mono uppercase tracking-wider">Active HR Warnings</label>
                <p className="mt-1.5 font-medium leading-relaxed">{employee.warning || 'No warning logs found in record.'}</p>
              </div>

              <div className="bg-red-50/30 p-4 rounded-xl border border-red-200/50 text-red-900">
                <label className="block text-[11px] font-bold text-red-600 font-mono uppercase tracking-wider">Penalties / Fines / Remarks</label>
                <p className="mt-1.5 font-medium leading-relaxed">{employee.penaltyFineRemarks || 'No formal penalties registered.'}</p>
              </div>
            </div>

            {/* Document Scans Attachment Directory Grid */}
            <h3 className="text-sm font-bold text-neutral-400 font-mono uppercase tracking-widest border-b border-neutral-100 pb-2 pt-4">Attached Scanned Certificates</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              
              {/* National Identity Copy (CNIC) */}
              <div className="border border-neutral-200 rounded-xl p-4 flex flex-col justify-between bg-neutral-50/50">
                <div>
                  <h4 className="text-xs font-bold text-neutral-700">CNIC Copy Scan</h4>
                  <p className="text-[10px] text-neutral-400 font-mono mt-0.5">National identity ledger copy.</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`text-[10px] font-bold font-mono uppercase ${employee.hasCnicDoc ? 'text-emerald-600' : 'text-neutral-400'}`}>
                    {employee.hasCnicDoc ? '● Connected' : '○ Vacant'}
                  </span>
                  {employee.hasCnicDoc && (
                    <button
                      onClick={() => handlePreviewDoc('cnicDoc')}
                      className="flex items-center gap-1 text-[10px] bg-neutral-800 text-white hover:bg-black font-bold px-3 py-1 rounded-lg"
                    >
                      <Eye className="w-3 h-3" /> View
                    </button>
                  )}
                </div>
              </div>

              {/* Education Degree Academic credentials */}
              <div className="border border-neutral-200 rounded-xl p-4 flex flex-col justify-between bg-neutral-50/50">
                <div>
                  <h4 className="text-xs font-bold text-neutral-700">Education Document</h4>
                  <p className="text-[10px] text-neutral-400 font-mono mt-0.5">Highest verified degree scan.</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`text-[10px] font-bold font-mono uppercase ${employee.hasEducationDoc ? 'text-emerald-600' : 'text-neutral-400'}`}>
                    {employee.hasEducationDoc ? '● Connected' : '○ Vacant'}
                  </span>
                  {employee.hasEducationDoc && (
                    <button
                      onClick={() => handlePreviewDoc('educationDoc')}
                      className="flex items-center gap-1 text-[10px] bg-neutral-800 text-white hover:bg-black font-bold px-3 py-1 rounded-lg"
                    >
                      <Eye className="w-3 h-3" /> View
                    </button>
                  )}
                </div>
              </div>

              {/* Police Verification certified scan */}
              <div className="border border-neutral-200 rounded-xl p-4 flex flex-col justify-between bg-neutral-50/50">
                <div>
                  <h4 className="text-xs font-bold text-neutral-700">Police Report Scan</h4>
                  <p className="text-[10px] text-neutral-400 font-mono mt-0.5">Local station clearance report.</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`text-[10px] font-bold font-mono uppercase ${employee.hasPoliceDoc ? 'text-emerald-600' : 'text-neutral-400'}`}>
                    {employee.hasPoliceDoc ? '● Connected' : '○ Vacant'}
                  </span>
                  {employee.hasPoliceDoc && (
                    <button
                      onClick={() => handlePreviewDoc('policeDoc')}
                      className="flex items-center gap-1 text-[10px] bg-neutral-800 text-white hover:bg-black font-bold px-3 py-1 rounded-lg"
                    >
                      <Eye className="w-3 h-3" /> View
                    </button>
                  )}
                </div>
              </div>

              {/* Other Documents miscellaneous scan */}
              <div className="border border-neutral-200 rounded-xl p-4 flex flex-col justify-between bg-neutral-50/50">
                <div>
                  <h4 className="text-xs font-bold text-neutral-700">Other Documents</h4>
                  <p className="text-[10px] text-neutral-400 font-mono mt-0.5">Custom compliance reports.</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className={`text-[10px] font-bold font-mono uppercase ${employee.hasOtherDoc ? 'text-emerald-600' : 'text-neutral-400'}`}>
                    {employee.hasOtherDoc ? '● Connected' : '○ Vacant'}
                  </span>
                  {employee.hasOtherDoc && (
                    <button
                      onClick={() => handlePreviewDoc('otherDoc')}
                      className="flex items-center gap-1 text-[10px] bg-neutral-800 text-white hover:bg-black font-bold px-3 py-1 rounded-lg"
                    >
                      <Eye className="w-3 h-3" /> View
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* System Ledger Timestamps */}
        <div className="mt-8 pt-4 border-t border-neutral-100 flex justify-between items-center text-[10px] text-neutral-400 font-mono">
          <span>Registered: {new Date(employee.createdAt).toLocaleString()}</span>
          <span>Last Updated: {employee.updateTime ? new Date(employee.updateTime).toLocaleString() : '—'}</span>
        </div>
      </div>

      {/* IMMERSIVE LIVE DOCUMENT PREVIEW MODAL */}
      {previewDocType && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xl max-w-3xl w-full h-[85vh] flex flex-col overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-neutral-950 text-white px-5 py-3.5 flex items-center justify-between border-b border-neutral-800">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider font-mono text-neutral-400">Compliance Document Screen</h4>
                <p className="text-sm font-semibold truncate max-w-md">
                  {previewAttachment ? `${previewAttachment.fileName} (${(previewAttachment.fileSize / 1024).toFixed(1)} KB)` : `Loading document...`}
                </p>
              </div>

              <div className="flex gap-2">
                {previewUrl && previewAttachment && (
                  <a
                    href={previewUrl}
                    download={previewAttachment.fileName}
                    className="p-1 px-3 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                )}
                <button
                  onClick={handleClosePreview}
                  className="bg-neutral-800 hover:bg-white/10 text-neutral-300 hover:text-white p-1 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Document display viewport */}
            <div className="flex-1 bg-neutral-100 p-6 overflow-y-auto flex items-center justify-center relative">
              {loadingDoc ? (
                <div className="text-center font-mono text-sm text-neutral-500">
                  <span>Contacting local ledger DB...</span>
                </div>
              ) : previewAttachment && previewUrl ? (
                // If it is an image / SVG, we can display directly!
                previewAttachment.fileType.startsWith('image/') ? (
                  <img
                    src={previewUrl}
                    alt={previewAttachment.fileName}
                    className="max-w-full max-h-full object-contain shadow-md border border-neutral-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  // General files fallback view
                  <div className="bg-white p-8 rounded-xl border border-neutral-200 max-w-md text-center space-y-4 shadow-md">
                    <FileText className="w-16 h-16 mx-auto stroke-1 text-neutral-400" />
                    <div>
                      <h4 className="text-sm font-bold text-neutral-800">Binary Attachment Safe-View</h4>
                      <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                        This file format ({previewAttachment.fileType}) cannot be directly previewed in-app. You can securely download this file to read on your computer.
                      </p>
                    </div>
                    <a
                      href={previewUrl}
                      download={previewAttachment.fileName}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition shadow-xs"
                    >
                      <Download className="w-4 h-4" /> Download Safe Copy
                    </a>
                  </div>
                )
              ) : (
                <div className="text-center space-y-2">
                  <AlertCircle className="w-8 h-8 text-neutral-400 mx-auto" />
                  <p className="text-sm font-mono text-neutral-500">This document scan payload is currently empty or unreadable.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRINT SETUP MODAL */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-[#0B0F19]/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto no-print">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-5xl w-full flex flex-col md:flex-row overflow-hidden animate-fade-in my-8 text-white">
            
            {/* Options Panel (Left Side on Desktop) */}
            <div className="w-full md:w-5/12 bg-slate-950 p-6 md:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Printer className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-base font-bold font-serif italic text-slate-100">Card & Document Print Engine</h3>
                  </div>
                  <button 
                    onClick={() => setShowPrintModal(false)}
                    className="p-1.5 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Generate professional physical access cards, security sentry ID badges, or comprehensive administrative dossiers directly from cached profile data.
                </p>

                {/* Form Layout Format */}
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Select Print Format</label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'badge-v', label: 'Vertical ID Badge (Portrait)', desc: 'CR-80 Clip-on/Lanyard format' },
                      { id: 'badge-h', label: 'Horizontal ID Badge (Landscape)', desc: 'Security pocket card format' },
                      { id: 'dossier', label: 'Detailed Dossier Record (A4 / Letter)', desc: 'Full HR files, audits, and remarks ledger' }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => setPrintLayout(opt.id as any)}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col ${
                          printLayout === opt.id 
                            ? 'bg-emerald-600/10 border-emerald-500 text-white shadow-xs shadow-emerald-600/5' 
                            : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <span className="text-xs font-bold font-sans">{opt.label}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 font-mono">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accent Color for Badges */}
                {printLayout !== 'dossier' && (
                  <div className="space-y-3">
                    <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Badge Security Accent Theme</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { id: 'navy', colorBg: 'bg-emerald-900 border-emerald-700', label: 'Operational Green' },
                        { id: 'emerald', colorBg: 'bg-emerald-800 border-emerald-600', label: 'Sentry Green' },
                        { id: 'amber', colorBg: 'bg-amber-800 border-amber-600', label: 'Amber Guard' },
                        { id: 'slate', colorBg: 'bg-slate-700 border-slate-500', label: 'Staff Grey' },
                        { id: 'crimson', colorBg: 'bg-rose-900 border-rose-700', label: 'Executive Ruby' }
                      ].map(theme => (
                        <button
                          key={theme.id}
                           onClick={() => setBadgeColor(theme.id as any)}
                          title={theme.label}
                          className={`h-10 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${theme.colorBg} ${
                            badgeColor === theme.id ? 'ring-2 ring-emerald-500 scale-105 border-white' : 'opacity-75 hover:opacity-100 border-transparent'
                          }`}
                        >
                          {badgeColor === theme.id && <span className="h-2 w-2 rounded-full bg-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Print CTA */}
              <div className="pt-6 border-t border-slate-800 space-y-3">
                <button
                  onClick={() => {
                    setTimeout(() => {
                      window.print();
                    }, 100);
                  }}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-xs font-mono uppercase tracking-widest rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95 transition-all text-center cursor-pointer flex items-center justify-center gap-2 border-none"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save to PDF
                </button>
                <p className="text-[9.5px] text-slate-400 leading-normal text-center font-mono opacity-80">
                  Saga Administrative Hub Sentry Integration.<br /> For optimal quality, check "Background graphics" on in the print window.
                </p>
              </div>
            </div>

            {/* Dynamic Real-time Live Preview Panel (Right Side on Desktop/Bottom Mobile) */}
            <div className="flex-1 bg-slate-950 p-6 md:p-8 flex flex-col items-center justify-center overflow-y-auto max-h-[70vh] md:max-h-[85vh] min-h-[400px]">
              <div className="text-center mb-4 text-slate-400 font-mono text-[10px] uppercase tracking-widest no-print">
                — Real-time Print Preview Card —
              </div>
              
              {/* Dynamic wrapper preview matching print spec */}
              <div className="flex justify-center items-center scale-90 md:scale-100 origin-center transition-all">
                {printLayout === 'badge-v' && (
                  <div className="w-[300px] h-[460px] bg-white rounded-3xl border-4 flex flex-col justify-between overflow-hidden shadow-2xl text-slate-800" style={{ borderColor: badgeColor === 'navy' ? '#3B82F6' : badgeColor === 'emerald' ? '#10B981' : badgeColor === 'amber' ? '#F59E0B' : badgeColor === 'slate' ? '#6B7280' : '#F43F5E' }}>
                    <div className="py-4.5 px-3 text-center text-white flex flex-col items-center justify-center" style={{ backgroundColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}>
                      <h1 className="text-[12px] font-black uppercase tracking-wider font-mono">SAGA OPERATIONS</h1>
                      <span className="text-[8px] tracking-widest uppercase font-mono opacity-80">Sentry Corporate Access</span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col items-center text-center justify-center space-y-4">
                      <div className="relative">
                        {profilePicUrl ? (
                          <img 
                            src={profilePicUrl} 
                            alt="Staff ID" 
                            className="w-24 h-24 rounded-2xl object-cover border-2 shadow-sm bg-slate-50"
                            style={{ borderColor: badgeColor === 'navy' ? '#3B82F6' : badgeColor === 'emerald' ? '#10B981' : badgeColor === 'amber' ? '#F59E0B' : badgeColor === 'slate' ? '#6B7280' : '#F43F5E' }}
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-2xl text-white flex items-center justify-center font-serif text-3xl font-extrabold shadow-sm" style={{ backgroundColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}>
                            {employee.firstName ? employee.firstName[0] : '—'}{employee.lastName ? employee.lastName[0] : ''}
                          </div>
                        )}
                        <span className="absolute -bottom-1 -right-1 h-5 w-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-white">
                          <FileCheck className="w-3 h-3 stroke-[3]" />
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-base font-bold tracking-tight text-slate-900 leading-tight">{employee.firstName} {employee.lastName}</h2>
                        {employee.localName && (
                          <p className="text-sm font-serif font-bold text-emerald-700 leading-none">{employee.localName}</p>
                        )}
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono pt-1">{employee.position}</p>
                      </div>

                      <div className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 grid grid-cols-2 gap-1 text-[9px] font-mono text-slate-600">
                        <div className="text-left border-r border-slate-100 pr-1">
                          <span className="block text-[7px] font-bold text-slate-400 uppercase">EMPLOYEE ID</span>
                          <span className="font-bold text-slate-800">{employee.employeeId}</span>
                        </div>
                        <div className="text-right pl-1">
                          <span className="block text-[7px] font-bold text-slate-400 uppercase">DIV / DEPT</span>
                          <span className="font-bold text-slate-800 truncate block">{employee.departmentCode || employee.department || '—'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 border-t border-slate-100 py-2.5 px-4 flex justify-between items-center text-[9px] font-mono text-slate-500">
                      <div>
                        <span className="block text-[6px] text-slate-400 uppercase leading-none mb-0.5">Card Index</span>
                        <span className="font-bold text-slate-700">{employee.cardNo || '—'}</span>
                      </div>
                      <div className="text-right flex items-center gap-1">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="font-extrabold uppercase text-emerald-700 text-[8px]">SENTRY CLEAR</span>
                      </div>
                    </div>
                  </div>
                )}

                {printLayout === 'badge-h' && (
                  <div className="w-[440px] h-[270px] bg-white rounded-3xl border-4 flex flex-col justify-between overflow-hidden shadow-2xl text-slate-800" style={{ borderColor: badgeColor === 'navy' ? '#3B82F6' : badgeColor === 'emerald' ? '#10B981' : badgeColor === 'amber' ? '#F59E0B' : badgeColor === 'slate' ? '#6B7280' : '#F43F5E' }}>
                    <div className="flex-1 flex">
                      <div className="w-5/12 text-white flex flex-col items-center justify-center p-4 text-center border-r-2 relative" style={{ backgroundColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239', borderColor: badgeColor === 'navy' ? '#3B82F6' : badgeColor === 'emerald' ? '#10B981' : badgeColor === 'amber' ? '#F59E0B' : badgeColor === 'slate' ? '#6B7280' : '#F43F5E' }}>
                        {profilePicUrl ? (
                          <img 
                            src={profilePicUrl} 
                            alt="Staff ID" 
                            className="w-24 h-24 rounded-2xl object-cover border-4 border-white/40 shadow-md bg-slate-50"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-2xl bg-white/25 border-4 border-white/40 text-white flex items-center justify-center font-serif text-3xl font-bold shadow-md">
                            {employee.firstName ? employee.firstName[0] : '—'}
                          </div>
                        )}
                        
                        <div className="mt-2 text-center">
                          <span className="block text-[10px] font-bold font-mono tracking-widest">ID: {employee.employeeId}</span>
                          <span className="block text-[7px] text-white/70 font-mono">CODE: {employee.cardNo || 'N/A'}</span>
                        </div>
                      </div>

                      <div className="flex-1 p-5 flex flex-col justify-between text-left space-y-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                            <span className="text-[8px] font-mono font-bold text-slate-450 uppercase">Saga Sentry Ledger</span>
                            <span className="text-[7.5px] bg-emerald-50 border border-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-md font-mono font-bold uppercase">Background Clear</span>
                          </div>
                          
                          <div>
                            <h2 className="text-base font-bold tracking-tight text-slate-900 leading-tight">{employee.firstName} {employee.lastName}</h2>
                            {employee.localName && (
                              <p className="text-xs font-serif font-bold text-emerald-700 mt-0.5">{employee.localName}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[9px] font-mono text-slate-600 leading-relaxed">
                          <div>
                            <span className="block text-[7px] text-slate-400 uppercase font-bold">DIVISION DEPT</span>
                            <span className="text-slate-800 font-bold truncate block">{employee.department}</span>
                          </div>
                          <div>
                            <span className="block text-[7px] text-slate-400 uppercase font-bold">DESIGNATION</span>
                            <span className="text-slate-800 font-semibold truncate block">{employee.position}</span>
                          </div>
                          <div>
                            <span className="block text-[7px] text-slate-400 uppercase font-bold">CNIC NUMBER</span>
                            <span className="text-slate-800 font-bold truncate block">{employee.cnic || '—'}</span>
                          </div>
                          <div>
                            <span className="block text-[7px] text-slate-400 uppercase font-bold">HIRED DATE</span>
                            <span className="text-slate-800 font-bold truncate block">{employee.hiredDate || '—'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 border-t border-slate-100 py-2 px-4 flex justify-between items-center text-[7.5px] font-mono text-slate-400">
                      <div className="flex items-center gap-1">
                        <span>||| | | |||||| | ||| | || | ||| ||</span>
                        <span className="font-semibold text-slate-500">AUTH ID SYSTEM MATCH</span>
                      </div>
                      <span className="font-extrabold text-slate-500 uppercase">SAGA SECURITY SYSTEM</span>
                    </div>
                  </div>
                )}

                {printLayout === 'dossier' && (
                  <div className="w-[380px] h-[480px] bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden p-5 text-slate-800 text-[10px] flex flex-col justify-between">
                    <div>
                      {/* Dossier Header */}
                      <div className="flex justify-between items-center border-b border-emerald-50 pb-3 mb-3">
                        <div className="text-left">
                          <span className="text-[7px] font-bold text-emerald-600 font-mono tracking-wider block">OFFICIAL ADMINISTRATIVE STUDY</span>
                          <h2 className="text-sm font-bold text-slate-900 font-serif leading-none mt-0.5">STAFF APPRAISAL DOSSIER</h2>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-bold text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded-md">ID: {employee.employeeId}</span>
                        </div>
                      </div>

                      {/* Brief Grid Info */}
                      <div className="flex gap-4 mb-3">
                        {profilePicUrl ? (
                          <img src={profilePicUrl} className="w-14 h-14 rounded-xl object-cover border border-slate-200" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg font-serif">
                            {employee.firstName ? employee.firstName[0] : '—'}
                          </div>
                        )}
                        <div className="flex-1 space-y-1">
                          <div className="font-bold text-sm text-slate-900 font-serif italic">{employee.firstName} {employee.lastName}</div>
                          <div className="text-slate-500 font-serif text-[11px] leading-none mb-1">{employee.localName} &bull; {employee.position}</div>
                          <div className="grid grid-cols-2 gap-1 text-[8px] font-mono text-slate-450 uppercase">
                            <div>Dept: <span className="text-slate-700 font-bold">{employee.department}</span></div>
                            <div>Hired: <span className="text-slate-700 font-bold">{employee.hiredDate}</span></div>
                          </div>
                        </div>
                      </div>

                      {/* Structured Details list */}
                      <div className="border border-slate-100 rounded-xl overflow-hidden mb-3">
                        <table className="w-full text-left border-collapse text-[8.5px]">
                          <tbody>
                            <tr className="border-b border-slate-50 bg-slate-50/50">
                              <td className="p-2 font-bold text-slate-500 font-mono">CNIC Number</td>
                              <td className="p-2 font-mono font-bold text-slate-800">{employee.cnic || '—'}</td>
                              <td className="p-2 font-bold text-slate-500 font-mono">Date of Birth</td>
                              <td className="p-2 text-slate-800 font-bold">{employee.dateOfBirth || '—'}</td>
                            </tr>
                            <tr className="border-b border-slate-50">
                              <td className="p-2 font-bold text-slate-500 font-mono">Contract Category</td>
                              <td className="p-2 text-slate-800 font-semibold">{employee.workerCategory || '—'}</td>
                              <td className="p-2 font-bold text-slate-500 font-mono">Card Registration</td>
                              <td className="p-2 font-mono text-slate-800">{employee.cardNo || '—'}</td>
                            </tr>
                            <tr className="border-b border-slate-50 bg-slate-50/50">
                              <td className="p-2 font-bold text-slate-500 font-mono">Bank details</td>
                              <td className="p-2 font-sans text-slate-800" colSpan={3}>
                                {employee.bankAccountNo ? `A/C No: ${employee.bankAccountNo} (Branch Code: ${employee.branchCode || '—'})` : 'No banking register connected.'}
                              </td>
                            </tr>
                            <tr className="border-b border-slate-50">
                              <td className="p-2 font-bold text-slate-500 font-mono">Social Security</td>
                              <td className="p-2 text-slate-800">{employee.ssCardStatus === 'Registered' ? `Registered (Card: ${employee.ssCardNo || '—'})` : 'Unregistered State'}</td>
                              <td className="p-2 font-bold text-slate-500 font-mono">Police Clearance</td>
                              <td className="p-2 text-slate-800 font-bold">{employee.policeVerification || 'Pending clearance'}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-100 text-amber-900 text-[8px] leading-relaxed">
                        <span className="font-bold uppercase tracking-wider block text-amber-700 font-mono mb-0.5">HR Warnings & Sentry Compliance Remark:</span>
                        {employee.warning ? employee.warning : 'Active ledger status matches requirements. Standard Sentry system check of background files completed clear.'}
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[7.5px] text-slate-400 font-mono mt-2">
                      <span>Certified: {new Date(employee.createdAt).toLocaleDateString()}</span>
                      <span>M. Saga Executive Stamp Required</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* DETACHED HIGH-FIDELITY PRINT CONTAINER EXCLUSIVE TO THE BROWSER PRINTER PORTAL */}
      <div id="print-area-wrapper" className="hidden print:block bg-white text-black p-0 m-0">
        
        {/* WE INJECT COMPREHENSIVE OVERRIDES DURING ACTIVE PRINTER SPAWNING */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            /* Absolute priority override to hide background layout */
            body, html {
              background-color: #FFFFFF !important;
              color: #000000 !important;
              margin: 0 !important;
              padding: 0 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            #root, .no-print, header, nav, select, button, input {
              display: none !important;
              visibility: hidden !important;
            }
            #print-area-wrapper {
              display: block !important;
              visibility: visible !important;
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              height: 100% !important;
              background-color: #ffffff !important;
              z-index: 9999999999 !important;
            }
            .print-badge-card {
              box-shadow: none !important;
              border-width: 4px !important;
              page-break-inside: avoid !important;
            }
          }
        ` }} />

        {/* PRINT ENGINE SPECIFIC RENDER ROUTER */}
        <div className="flex items-center justify-center min-h-screen bg-white">
          {printLayout === 'badge-v' && (
            <div className="print-badge-card w-[290px] h-[450px] bg-white rounded-[24px] border-4 flex flex-col justify-between overflow-hidden text-black font-sans relative" style={{ borderColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}>
              <div className="py-4.5 px-3 text-center text-white flex flex-col items-center justify-center text-print-theme" style={{ backgroundColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239', color: '#ffffff' }}>
                <h1 className="text-[12px] font-black uppercase tracking-wider font-mono">SAGA OPERATIONS</h1>
                <span className="text-[8px] tracking-widest uppercase font-mono opacity-90">Sentry Corporate Access</span>
              </div>

              <div className="p-4 flex-1 flex flex-col items-center text-center justify-center space-y-4">
                <div className="relative">
                  {profilePicUrl ? (
                    <img 
                      src={profilePicUrl}
                      alt="Staff ID" 
                      className="w-24 h-24 rounded-2xl object-cover border-2 bg-white"
                      style={{ borderColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl text-white flex items-center justify-center font-serif text-3xl font-extrabold" style={{ backgroundColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}>
                      {employee.firstName ? employee.firstName[0] : '—'}{employee.lastName ? employee.lastName[0] : ''}
                    </div>
                  )}
                  <span className="absolute -bottom-1 -right-1 h-5 w-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-white font-bold text-xs">✓</span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-base font-bold tracking-tight text-black leading-tight">{employee.firstName} {employee.lastName}</h2>
                  {employee.localName && (
                    <p className="text-sm font-serif font-bold text-emerald-700 leading-none">{employee.localName}</p>
                  )}
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono pt-1">{employee.position}</p>
                </div>

                <div className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 grid grid-cols-2 gap-1 text-[9px] font-mono text-gray-600">
                  <div className="text-left border-r border-gray-200 pr-1">
                    <span className="block text-[7px] font-bold text-gray-400 uppercase">EMPLOYEE ID</span>
                    <span className="font-bold text-black">{employee.employeeId}</span>
                  </div>
                  <div className="text-right pl-1">
                    <span className="block text-[7px] font-bold text-gray-400 uppercase">DIV / DEPT</span>
                    <span className="font-bold text-black truncate block">{employee.departmentCode || employee.department || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 border-t border-gray-200 py-2.5 px-4 flex justify-between items-center text-[9px] font-mono text-gray-500">
                <div>
                  <span className="block text-[6px] text-gray-400 uppercase leading-none mb-0.5">Card Index</span>
                  <span className="font-bold text-black">{employee.cardNo || '—'}</span>
                </div>
                <div className="text-right flex items-center gap-1">
                  <span className="font-extrabold uppercase text-emerald-700 text-[8px]">SENTRY CLEAR</span>
                </div>
              </div>
            </div>
          )}

          {printLayout === 'badge-h' && (
            <div className="print-badge-card w-[450px] h-[280px] bg-white rounded-[24px] border-4 flex flex-col justify-between overflow-hidden text-black font-sans relative" style={{ borderColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}>
              <div className="flex-1 flex">
                <div className="w-5/12 text-white flex flex-col items-center justify-center p-4 text-center border-r-2 relative whitespace-nowrap" style={{ backgroundColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239', borderColor: badgeColor === 'navy' ? '#1E3A8A' : badgeColor === 'emerald' ? '#064E3B' : badgeColor === 'amber' ? '#78350F' : badgeColor === 'slate' ? '#374151' : '#9F1239' }}>
                  {profilePicUrl ? (
                    <img 
                      src={profilePicUrl} 
                      alt="Staff ID" 
                      className="w-24 h-24 rounded-2xl object-cover border-4 border-white/30 shadow-md bg-white animate-none"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-white/20 border-4 border-white/30 text-white flex items-center justify-center font-serif text-3xl font-bold shadow-md animate-none">
                      {employee.firstName ? employee.firstName[0] : '—'}
                    </div>
                  )}
                  
                  <div className="mt-2 text-center text-white">
                    <span className="block text-[10px] font-bold font-mono tracking-widest text-white">ID: {employee.employeeId}</span>
                    <span className="block text-[7px] text-white/80 font-mono">CODE: {employee.cardNo || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between text-left space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-1">
                      <span className="text-[8px] font-mono font-bold text-gray-400 uppercase">Saga Sentry Ledger</span>
                      <span className="text-[7.5px] border border-emerald-300 text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono font-bold uppercase leading-none">Background Clear</span>
                    </div>
                    
                    <div>
                      <h2 className="text-base font-bold tracking-tight text-black leading-tight">{employee.firstName} {employee.lastName}</h2>
                      {employee.localName && (
                        <p className="text-xs font-serif font-bold text-emerald-750 mt-0.5 leading-none">{employee.localName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[9px] font-mono text-gray-600 leading-normal">
                    <div>
                      <span className="block text-[7px] text-gray-400 uppercase font-bold">DIVISION DEPT</span>
                      <span className="text-black font-bold truncate block">{employee.department}</span>
                    </div>
                    <div>
                      <span className="block text-[7px] text-gray-400 uppercase font-bold">DESIGNATION</span>
                      <span className="text-black font-semibold truncate block">{employee.position}</span>
                    </div>
                    <div>
                      <span className="block text-[7px] text-gray-400 uppercase font-bold">CNIC NUMBER</span>
                      <span className="text-black font-bold truncate block">{employee.cnic || '—'}</span>
                    </div>
                    <div>
                      <span className="block text-[7px] text-gray-400 uppercase font-bold">HIRED DATE</span>
                      <span className="text-black font-bold truncate block">{employee.hiredDate || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 border-t border-gray-200 py-2 px-4 flex justify-between items-center text-[7.5px] font-mono text-gray-400">
                <div className="flex items-center gap-1 leading-none">
                  <span>||| | | |||||| | ||| | || | ||| ||</span>
                  <span className="font-semibold text-gray-500">AUTH ID SYSTEM MATCH</span>
                </div>
                <span className="font-extrabold text-gray-500 uppercase">SAGA SECURITY SYSTEM</span>
              </div>
            </div>
          )}

          {printLayout === 'dossier' && (
            <div className="w-[620px] bg-white text-black p-8 font-sans border border-gray-200 rounded-lg">
              {/* Dossier Admin Header */}
              <div className="flex justify-between items-center border-b-2 border-black pb-4 mb-4">
                <div>
                  <span className="text-[8px] font-bold text-emerald-650 font-mono tracking-widest block uppercase">OFFICIAL APPRAISAL COMPLIANCE STUDY</span>
                  <h1 className="text-lg font-bold text-black font-serif tracking-tight mt-1 uppercase">ADMINISTRATIVE STAFF DOSSIER</h1>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold font-mono bg-black text-white px-2.5 py-1 rounded-sm">EMPLOYEE ID: {employee.employeeId}</div>
                  <span className="text-[8px] text-gray-400 font-mono block mt-1">SAGA SYSTEM PORTAL LOG FILE</span>
                </div>
              </div>

              {/* Identity Banner */}
              <div className="flex gap-6 mb-6">
                {profilePicUrl ? (
                  <img src={profilePicUrl} className="w-20 h-20 rounded-xl object-cover border border-gray-300" />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-gray-900 text-white flex items-center justify-center font-bold text-2xl font-serif">
                    {employee.firstName ? employee.firstName[0] : '—'}
                  </div>
                )}
                <div className="flex-1 space-y-1">
                  <h2 className="text-base font-bold text-black font-serif uppercase">{employee.firstName} {employee.lastName}</h2>
                  <p className="text-xs font-serif font-bold text-emerald-700">{employee.localName || '—'} &bull; {employee.position}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9px] font-mono text-gray-500 uppercase pt-1">
                    <div>Department: <span className="text-black font-bold">{employee.department}</span></div>
                    <div>Hired Date: <span className="text-black font-bold">{employee.hiredDate || '—'}</span></div>
                    <div>Contract Category: <span className="text-black font-bold">{employee.workerCategory || '—'}</span></div>
                    <div>Social Security Status: <span className="text-black font-bold">{employee.ssCardStatus || '—'}</span></div>
                  </div>
                </div>
              </div>

              {/* Master Ledger Details Table */}
              <h3 className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">1. Identity & Family Demographics</h3>
              <table className="w-full text-left text-[9px] border-collapse mb-6 border border-gray-200">
                <tbody>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 font-bold text-gray-500 font-mono w-1/4 bg-gray-50">Father's Name</td>
                    <td className="p-2 text-black w-1/4">{employee.fatherName || '—'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono w-1/4 bg-gray-50">Mother's Name</td>
                    <td className="p-2 text-black w-1/4">{employee.motherName || '—'}</td>
                  </tr>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">CNIC / ID Number</td>
                    <td className="p-2 font-mono text-black font-bold">{employee.cnic || '—'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">CNIC Expiry Date</td>
                    <td className="p-2 font-mono text-black">{employee.cnicExpDate || '—'}</td>
                  </tr>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Date of Birth</td>
                    <td className="p-2 text-black">{employee.dateOfBirth || '—'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Gender / Religion</td>
                    <td className="p-2 text-black">{employee.gender || '—'} / {employee.religion || '—'}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Academic Qualification</td>
                    <td className="p-2 text-black">{employee.education || '—'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Contact info</td>
                    <td className="p-2 text-black font-mono">{employee.mobileNo || '—'}</td>
                  </tr>
                </tbody>
              </table>

              <h3 className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">2. Corporate Setup & Posting Address</h3>
              <table className="w-full text-left text-[9px] border-collapse mb-6 border border-gray-200">
                <tbody>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 font-bold text-gray-500 font-mono w-1/4 bg-gray-50">Posting Supervisor</td>
                    <td className="p-2 text-black w-1/4">{employee.superior || 'None Assigned'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono w-1/4 bg-gray-50">Corporate Card Code</td>
                    <td className="p-2 font-mono text-black w-1/4">{employee.cardNo || '—'}</td>
                  </tr>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Mailing Address</td>
                    <td className="p-2 text-black" colSpan={3}>{employee.address || 'No residential address on file.'}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Active Hired Status</td>
                    <td className="p-2 text-black font-semibold"><span className="border border-green-300 text-green-700 bg-green-50 px-1 py-0.5 rounded text-[8px] uppercase font-mono tracking-wider font-extrabold">{employee.appStatus}</span></td>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">File Created On</td>
                    <td className="p-2 font-mono text-black">{new Date(employee.createdAt).toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>

              <h3 className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">3. Finance Ledger, Bank Accounts & Social Security</h3>
              <table className="w-full text-left text-[9px] border-collapse mb-6 border border-gray-200">
                <tbody>
                  <tr className="border-b border-gray-200">
                    <td className="p-2 font-bold text-gray-500 font-mono w-1/4 bg-gray-50">Bank Branch Code</td>
                    <td className="p-2 text-black w-1/4 font-semibold">{employee.branchCode || '—'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono w-1/4 bg-gray-50">Bank Account Number</td>
                    <td className="p-2 text-black w-1/4 font-mono font-bold text-emerald-700">{employee.bankAccountNo || '—'}</td>
                  </tr>
                  <tr className="border-b border-gray-200 font-mono">
                    <td className="p-2 font-bold text-gray-500 font-sans w-1/4 bg-gray-50">Bank Transfer State</td>
                    <td className="p-2 text-black w-1/4 font-sans font-medium">Standard Account Ledger</td>
                    <td className="p-2 font-bold text-gray-500 font-sans w-1/4 bg-gray-50">Listed Basic Salary / Wage</td>
                    <td className="p-2 text-slate-800 font-bold font-sans">PKR {Number(employee.salaryRate || 0).toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">ESSI / SS Card Status</td>
                    <td className="p-2 text-black">{employee.ssCardStatus === 'Registered' ? 'Registered with Social Security' : 'Pending ES Registration'}</td>
                    <td className="p-2 font-bold text-gray-500 font-mono bg-gray-50">Social Security Number</td>
                    <td className="p-2 font-mono text-black">{employee.ssCardNo || '—'}</td>
                  </tr>
                </tbody>
              </table>

              <h3 className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-widest border-b border-gray-200 pb-1 mb-2">4. Police Sentry Background Compliance Check</h3>
              <div className="grid grid-cols-2 gap-4 text-[9px] mb-8">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-black">
                  <span className="font-bold text-gray-500 font-mono uppercase block mb-1">Police Clearance Report:</span>
                  <p className="font-semibold">{employee.policeVerification || 'Pending Report Upload / Verification'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-black">
                  <span className="font-bold text-gray-500 font-mono uppercase block mb-1">Remarks & Infancy Warnings:</span>
                  <p className="font-medium italic text-gray-600">{employee.warning || 'No active warnings registered under target ledger profile.'}</p>
                </div>
              </div>

              {/* Signature Blocks */}
              <div className="mt-12 pt-12 border-t border-gray-200 grid grid-cols-2 gap-12 text-center text-[9px] font-mono leading-relaxed">
                <div>
                  <div className="w-[180px] border-b border-black mx-auto mb-1 h-8"></div>
                  <span className="block font-bold text-black uppercase">Prepared by SAGA HR Officer</span>
                  <span className="block text-gray-400">Electronic Ledger System</span>
                </div>
                <div>
                  <div className="w-[180px] border-b border-black mx-auto mb-1 h-8"></div>
                  <span className="block font-bold text-black uppercase">Approved by Executive Director</span>
                  <span className="block text-gray-400">Official Seal & Seal of Operations</span>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

    </div>
  );
}
