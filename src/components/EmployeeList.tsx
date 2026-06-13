/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Employee } from '../types';
import { Search, Eye, Edit2, Trash2, Download, FileText, Plus, SlidersHorizontal, Check, Upload } from 'lucide-react';
import { motion } from 'motion/react';
import ImportStaffModal from './ImportStaffModal';

interface EmployeeListProps {
  employees: Employee[];
  onSelectEmployee: (employee: Employee) => void;
  onEditEmployee: (employee: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onAddEmployeeClick: () => void;
  initialFilter?: { type: string; value: string } | null;
  onImportSuccess?: () => void;
}

export default function EmployeeList({
  employees,
  onSelectEmployee,
  onEditEmployee,
  onDeleteEmployee,
  onAddEmployeeClick,
  initialFilter,
  onImportSuccess
}: EmployeeListProps) {
  
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  // Set up filters
  const [searchTerm, setSearchTerm] = useState(initialFilter?.type === 'search' ? initialFilter.value : '');
  const [selectedDept, setSelectedDept] = useState(initialFilter?.type === 'department' ? initialFilter.value : 'all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedGender, setSelectedGender] = useState(initialFilter?.type === 'gender' ? initialFilter.value : 'all');
  const [selectedType, setSelectedType] = useState('all'); // Urban/Rural
  const [selectedVerification, setSelectedVerification] = useState(initialFilter?.type === 'police' ? 'verified' : 'all');
  const [selectedSSCard, setSelectedSSCard] = useState(initialFilter?.type === 'ssCard' ? 'registered' : 'all');
  const [showAdvanceFilters, setShowAdvanceFilters] = useState(false);

  // Sync initialFilter when it updates
  useEffect(() => {
    if (initialFilter) {
      if (initialFilter.type === 'search') {
        setSearchTerm(initialFilter.value);
        setSelectedDept('all');
        setSelectedStatus('all');
        setSelectedCategory('all');
        setSelectedGender('all');
        setSelectedType('all');
        setSelectedVerification('all');
        setSelectedSSCard('all');
      } else if (initialFilter.type === 'department') {
        setSelectedDept(initialFilter.value);
        setSearchTerm('');
        setSelectedStatus('all');
        setSelectedCategory('all');
        setSelectedGender('all');
        setSelectedType('all');
        setSelectedVerification('all');
        setSelectedSSCard('all');
      } else if (initialFilter.type === 'gender') {
        setSelectedGender(initialFilter.value);
        setSearchTerm('');
        setSelectedDept('all');
        setSelectedStatus('all');
        setSelectedCategory('all');
        setSelectedType('all');
        setSelectedVerification('all');
        setSelectedSSCard('all');
      } else if (initialFilter.type === 'police') {
        setSelectedVerification('verified');
        setSearchTerm('');
        setSelectedDept('all');
        setSelectedStatus('all');
        setSelectedCategory('all');
        setSelectedGender('all');
        setSelectedType('all');
        setSelectedSSCard('all');
      } else if (initialFilter.type === 'ssCard') {
        setSelectedSSCard('registered');
        setSearchTerm('');
        setSelectedDept('all');
        setSelectedStatus('all');
        setSelectedCategory('all');
        setSelectedGender('all');
        setSelectedType('all');
        setSelectedVerification('all');
      }
    }
  }, [initialFilter]);

  // Departments List
  const departments = useMemo(() => {
    const s = new Set<string>();
    employees.forEach(e => { if (e.department) s.add(e.department); });
    return Array.from(s);
  }, [employees]);

  // Categories List
  const categories = useMemo(() => {
    const s = new Set<string>();
    employees.forEach(e => { if (e.workerCategory) s.add(e.workerCategory); });
    return Array.from(s);
  }, [employees]);

  // Apply Search and Filters
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      // 1. Text Search Across Essential Fields
      const text = `${emp.employeeId} ${emp.firstName} ${emp.localName} ${emp.lastName} ${emp.position} ${emp.cnic} ${emp.mobileNo} ${emp.email} ${emp.area} ${emp.placeOfPosting}`.toLowerCase();
      if (searchTerm && !text.includes(searchTerm.toLowerCase())) return false;

      // 2. Department Filter
      if (selectedDept !== 'all' && emp.department !== selectedDept) return false;

      // 3. Status Filter
      if (selectedStatus !== 'all' && emp.appStatus !== selectedStatus) return false;

      // 4. Category Filter
      if (selectedCategory !== 'all' && emp.workerCategory !== selectedCategory) return false;

      // 5. Gender Filter
      if (selectedGender !== 'all' && emp.gender !== selectedGender) return false;

      // 6. Family Geography Type (Urban/Rural)
      if (selectedType !== 'all' && emp.typeUrbanRural !== selectedType) return false;

      // 7. Police Verification Status
      if (selectedVerification !== 'all') {
        const pv = (emp.policeVerification || '').toLowerCase();
        const isVerified = pv.includes('clear') || pv.includes('verified') || pv.includes('yes') || pv.includes('ok');
        if (selectedVerification === 'verified' && !isVerified) return false;
        if (selectedVerification === 'pending' && isVerified) return false;
      }

      // 8. Social Security Card Status
      if (selectedSSCard !== 'all') {
        const ss = (emp.ssCardStatus || '').toLowerCase();
        const isRegistered = ss === 'registered' || ss === 'yes' || ss === 'issued';
        if (selectedSSCard === 'registered' && !isRegistered) return false;
        if (selectedSSCard === 'pending' && isRegistered) return false;
      }

      return true;
    });
  }, [employees, searchTerm, selectedDept, selectedStatus, selectedCategory, selectedGender, selectedType, selectedVerification, selectedSSCard]);

  // Export Staff tabular data to CSV (with Excel-compatible UTF-8 BOM encoding)
  const handleExportCSV = () => {
    if (filteredEmployees.length === 0) return;

    // Build standard CSV headers matching user requested sequence
    const headers = [
      'Employee ID', 'First Name', 'Local Name', 'Last Name', 'Superior', 'Card NO.', 
      'Department', 'Department Code', 'Position', 'Employment Type', 'Hired Date', 
      'Gender', 'Email', 'APP Status', 'Area Code', 'Area', 'Update Time', 
      'Father Name', 'CNIC', 'CNIC Exp Date', 'Address', 'Date Of Birth', 
      'Place of Posting', 'Assign Type', 'Salary Rate', 'Religion', 'Worker Category', 
      'Branch Code', 'Bank Account No', 'Assistant Manager Operations/Head', 'Type (Urban/Rural)', 
      'SS Card Status', 'SS Card NO', 'Warning', 'Penalty/Fine Rs./Remarks', 'Mother Name', 
      'CNIC Issuance Date', 'Education', 'Mobile No', 'Police Verification'
    ];

    const csvRows = [headers.join(',')];

    filteredEmployees.forEach(emp => {
      const values = [
        emp.employeeId,
        emp.firstName,
        emp.localName,
        emp.lastName,
        emp.superior,
        emp.cardNo,
        emp.department,
        emp.departmentCode,
        emp.position,
        emp.employmentType,
        emp.hiredDate,
        emp.gender,
        emp.email,
        emp.appStatus,
        emp.areaCode,
        emp.area,
        emp.updateTime,
        emp.fatherName,
        emp.cnic,
        emp.cnicExpDate,
        emp.address,
        emp.dateOfBirth,
        emp.placeOfPosting,
        emp.assignType,
        emp.salaryRate,
        emp.religion,
        emp.workerCategory,
        emp.branchCode,
        emp.bankAccountNo,
        emp.assistantManagerOpsHead,
        emp.typeUrbanRural,
        emp.ssCardStatus,
        emp.ssCardNo,
        emp.warning,
        emp.penaltyFineRemarks,
        emp.motherName,
        emp.cnicIssuanceDate,
        emp.education,
        emp.mobileNo,
        emp.policeVerification
      ];

      // Escape values containing commas or quotes
      const escapedValues = values.map(val => {
        const str = String(val || '').replace(/"/g, '""');
        return str.includes(',') || str.includes('\n') || str.includes('"') ? `"${str}"` : str;
      });

      csvRows.push(escapedValues.join(','));
    });

    // Excel compatibility requires UTF-8 Byte Order Mark (BOM) (\uFEFF) at the start to recognize Urdu letters
    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `swissledger_staff_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    setTimeout(() => {
      setExportSuccess(false);
    }, 4000);
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden animate-fade-in relative" id="staff-directory">
      
      {/* Absolute Toast feedback for successful ledger assembly */}
      {exportSuccess && (
        <div className="absolute top-4 right-4 z-50 bg-slate-900 text-white border border-emerald-500/20 px-4.5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold">
          <div className="p-1 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <div>
            <div className="font-bold text-slate-200">Ledger File Exported</div>
            <div className="text-[10px] text-slate-450 font-normal mt-0.5">Downloaded {filteredEmployees.length} profiles to Excel-compatible CSV</div>
          </div>
        </div>
      )}
      
      {/* Search and Main Filters Area */}
      <div className="p-6 border-b border-emerald-50/70 bg-slate-50/60 space-y-4 font-sans">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              id="search-id"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ID, Name, CNIC, Phone, Position..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl bg-white text-sm focus:outline-hidden focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 transition-all duration-200 shadow-3xs placeholder:text-slate-400 text-slate-800"
            />
          </div>

          <div className="flex flex-wrap gap-2 self-end md:self-start font-mono">
            <button
              onClick={() => setShowAdvanceFilters(!showAdvanceFilters)}
              className={`flex items-center gap-2 px-5 py-2.5 border text-[9px] font-bold uppercase tracking-wider rounded-xl transition-all duration-200 cursor-pointer ${
                showAdvanceFilters || selectedCategory !== 'all' || selectedStatus !== 'all' || selectedType !== 'all' || selectedVerification !== 'all' || selectedSSCard !== 'all'
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-355'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
              {(selectedCategory !== 'all' || selectedStatus !== 'all' || selectedType !== 'all' || selectedVerification !== 'all' || selectedSSCard !== 'all') && (
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>

            <button
              onClick={handleExportCSV}
              disabled={filteredEmployees.length === 0}
              className="flex items-center gap-1.5 px-5 py-2.5 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-355 text-[9px] font-bold uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>

            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 px-5 py-2.5 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-355 text-[9px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Staff
            </button>

            <button
              id="add-staff-top-btn"
              onClick={onAddEmployeeClick}
              className="flex items-center gap-1 px-5 py-2.5 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white hover:shadow-lg hover:shadow-emerald-500/25 text-[9px] font-bold uppercase tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              Add Staff
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filtering Suite */}
        {showAdvanceFilters && (
          <motion.div 
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white border border-emerald-100/30 rounded-2xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs shadow-3xs"
          >
            {/* Department */}
            <div>
              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Division/Dept</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-hidden focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100/30 transition text-slate-700"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Contract Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-hidden focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100/30 transition text-slate-700"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Appraisal Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-hidden focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100/30 transition text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Terminated">Terminated</option>
              </select>
            </div>

            {/* Type */}
            <div>
              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Geography (Urban/Rural)</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-hidden focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100/30 transition text-slate-700"
              >
                <option value="all">All Areas</option>
                <option value="Urban">Urban</option>
                <option value="Rural">Rural</option>
              </select>
            </div>

            {/* Police Verification */}
            <div>
              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Police Status</label>
              <select
                value={selectedVerification}
                onChange={(e) => setSelectedVerification(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-hidden focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100/30 transition text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="verified">Verified / Clear</option>
                <option value="pending">Pending Verification</option>
              </select>
            </div>

            {/* SS Card Status */}
            <div>
              <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">Social Security</label>
              <select
                value={selectedSSCard}
                onChange={(e) => setSelectedSSCard(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-hidden focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100/30 transition text-slate-700"
              >
                <option value="all">All Coverages</option>
                <option value="registered">Registered</option>
                <option value="pending">Unregistered/Pending</option>
              </select>
            </div>
          </motion.div>
        )}

        <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
          <span>Found {filteredEmployees.length} registered employee profiles</span>
          {searchTerm || selectedDept !== 'all' || selectedStatus !== 'all' || selectedCategory !== 'all' || selectedGender !== 'all' || selectedType !== 'all' || selectedVerification !== 'all' || selectedSSCard !== 'all' ? (
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedDept('all');
                setSelectedStatus('all');
                setSelectedCategory('all');
                setSelectedGender('all');
                setSelectedType('all');
                setSelectedVerification('all');
                setSelectedSSCard('all');
              }}
              className="text-emerald-700 font-bold font-mono tracking-wider text-[10px] uppercase hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Staff Catalog list/table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#FAF9F6] text-slate-500 font-mono text-[9px] uppercase tracking-wider border-b border-emerald-50/50">
            <tr>
              <th className="py-4.5 px-5 font-bold">Employee ID</th>
              <th className="py-4.5 px-4 font-bold">English Name</th>
              <th className="py-4.5 px-4 font-bold text-right">Local Name (اردو)</th>
              <th className="py-4.5 px-4 font-bold">Department</th>
              <th className="py-4.5 px-4 font-bold">Position / Supervisor</th>
              <th className="py-4.5 px-4 font-bold">CNIC</th>
              <th className="py-4.5 px-4 font-bold">Hired Date</th>
              <th className="py-4.5 px-4 font-bold">Attachments</th>
              <th className="py-4.5 px-4 font-bold text-center">Status</th>
              <th className="py-4.5 px-5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-50/40 font-sans">
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-16 text-center text-slate-400 bg-slate-50/10">
                  <div className="flex flex-col items-center justify-center">
                    <FileText className="w-8 h-8 mb-2 stroke-[1.2] text-slate-300" />
                    <span className="font-sans font-medium text-slate-500">No employee records match the given filters.</span>
                    <button 
                      onClick={onAddEmployeeClick}
                      className="mt-4 text-[9px] uppercase tracking-wider font-bold font-mono bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl shadow-md shadow-emerald-500/10 active:scale-95 transition cursor-pointer"
                    >
                      Add New Staff Member
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredEmployees.map((emp) => {
                const pv = (emp.policeVerification || '').toLowerCase();
                const isPoliceClear = pv.includes('clear') || pv.includes('verified') || pv.includes('yes') || pv.includes('ok');
                
                return (
                  <tr 
                    key={emp.id}
                    className="hover:bg-emerald-50/25 group/row transition-all duration-150"
                  >
                    {/* Employee ID */}
                    <td className="py-4.5 px-5 font-mono font-bold text-emerald-700">
                      {emp.employeeId}
                    </td>

                    {/* English Name */}
                    <td className="py-4.5 px-4 font-serif font-bold italic text-slate-900 text-sm">
                      {emp.firstName} {emp.lastName}
                    </td>

                    {/* Local Name */}
                    <td className="py-4.5 px-4 text-right font-serif text-emerald-755 text-sm font-semibold">
                      {emp.localName || '—'}
                    </td>

                    {/* Department / Dept Code */}
                    <td className="py-4.5 px-4">
                      <div className="font-semibold text-slate-800">{emp.department}</div>
                      <div className="text-[10px] text-slate-450 font-mono mt-0.5">{emp.departmentCode || '—'}</div>
                    </td>

                    {/* Position / Supervisor */}
                    <td className="py-4.5 px-4">
                      <div className="font-medium text-slate-800">{emp.position}</div>
                      <div className="text-[10px] text-slate-450 mt-0.5 font-mono">Sup: {emp.superior || 'None'}</div>
                    </td>

                    {/* CNIC Details */}
                    <td className="py-4.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {emp.cnic || '—'}
                    </td>

                    {/* Hired Date */}
                    <td className="py-4.5 px-4 text-slate-500 whitespace-nowrap font-mono">
                      {emp.hiredDate || '—'}
                    </td>

                    {/* File Attachments Indicators */}
                    <td className="py-4.5 px-4">
                      <div className="flex gap-1">
                        {emp.hasProfilePic && (
                          <span className="h-4.5 px-1.5 rounded-md border border-emerald-100 bg-emerald-50/40 text-[8px] text-emerald-700 font-bold uppercase tracking-wider flex items-center justify-center cursor-help" title="Profile Picture Attached">Pic</span>
                        )}
                        {emp.hasCnicDoc && (
                          <span className="h-4.5 px-1.5 rounded-md border border-violet-100 bg-violet-50/40 text-[8px] text-violet-700 font-bold uppercase tracking-wider flex items-center justify-center cursor-help" title="CNIC Copy Attached">CNIC</span>
                        )}
                        {emp.hasEducationDoc && (
                          <span className="h-4.5 px-1.5 rounded-md border border-blue-100 bg-blue-50/40 text-[8px] text-blue-700 font-bold uppercase tracking-wider flex items-center justify-center cursor-help" title="Academic Qualification Attached">Edu</span>
                        )}
                        {emp.hasPoliceDoc && (
                          <span className="h-4.5 px-1.5 rounded-md border border-emerald-100 bg-emerald-50 text-[8px] text-emerald-700 font-bold uppercase tracking-wider flex items-center justify-center cursor-help" title="Police Clearance Certificate Attached">Pol</span>
                        )}
                        {(!emp.hasProfilePic && !emp.hasCnicDoc && !emp.hasEducationDoc && !emp.hasPoliceDoc) && (
                          <span className="text-[10px] text-slate-350 italic font-serif">None</span>
                        )}
                      </div>
                    </td>

                    {/* Active Status Badge */}
                    <td className="py-4.5 px-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[8px] font-extrabold font-mono uppercase tracking-wider ${
                        emp.appStatus === 'Active' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
                          : emp.appStatus === 'On Leave'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200/50'
                          : 'bg-rose-50 text-rose-700 border border-rose-200/50'
                      }`}>
                        {emp.appStatus}
                      </span>
                    </td>

                    {/* Action buttons list */}
                    <td className="py-4.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover/row:opacity-100 transition-opacity">
                        <button
                          onClick={() => onSelectEmployee(emp)}
                          className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-colors cursor-pointer"
                          title="View Profile Details"
                        >
                          <Eye className="w-4 h-4 stroke-[1.8]" />
                        </button>
                        <button
                          onClick={() => onEditEmployee(emp)}
                          className="p-2 hover:bg-amber-50 text-amber-600 hover:text-amber-700 rounded-lg transition-colors cursor-pointer"
                          title="Edit Staff Member"
                        >
                          <Edit2 className="w-4 h-4 stroke-[1.8]" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you absolutely sure you want to delete profile of ${emp.firstName} ${emp.lastName} (${emp.employeeId})? This will also remove all attached scans.`)) {
                              onDeleteEmployee(emp.id);
                            }
                          }}
                          className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors cursor-pointer"
                          title="Delete Employee File"
                        >
                          <Trash2 className="w-4 h-4 stroke-[1.8]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showImportModal && (
        <ImportStaffModal
          onClose={() => setShowImportModal(false)}
          onImportSuccess={onImportSuccess || (() => {})}
        />
      )}
    </div>
  );
}
