/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  getRegistryPositions, saveRegistryPositions, RegistryItem,
  getRegistryAreas, saveRegistryAreas,
  getRegistryDepartments, saveRegistryDepartments
} from '../constants';
import { getAllEmployees, saveEmployee } from '../db';
import { Employee, UserRole, RolePermissions, UserAccount } from '../types';
import { getRolePermissions, saveRolePermissions, hasPermission } from '../utils/auth';
import { 
  Settings, Plus, Trash2, Check, AlertCircle, MapPin, Briefcase, Landmark, Search,
  Edit3, Save, X, ToggleLeft, ToggleRight, Loader2, Users, BarChart3, HelpCircle, RefreshCw,
  Lock, Shield, ShieldAlert, CheckCircle2, Fingerprint
} from 'lucide-react';

interface SettingsPanelProps {
  currentUser: UserAccount | null;
}

export default function SettingsPanel({ currentUser }: SettingsPanelProps) {
  // Role based permissions state
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, RolePermissions>>(() => getRolePermissions());

  // Registry lists
  const [positions, setPositions] = useState<RegistryItem[]>(() => getRegistryPositions());
  const [areas, setAreas] = useState<RegistryItem[]>(() => getRegistryAreas());
  const [departments, setDepartments] = useState<RegistryItem[]>(() => getRegistryDepartments());

  // Form inputs for additions
  const [newPosition, setNewPosition] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newDepartment, setNewDepartment] = useState('');

  // Editing state
  const [editingItem, setEditingItem] = useState<{
    category: 'position' | 'area' | 'department';
    originName: string;
    currentName: string;
  } | null>(null);

  // Status and Search Filters
  const [posSearch, setPosSearch] = useState('');
  const [areaSearch, setAreaSearch] = useState('');
  const [deptSearch, setDeptSearch] = useState('');

  const [posStatusFilter, setPosStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [areaStatusFilter, setAreaStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [deptStatusFilter, setDeptStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  // Strength Metrics calculation state
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [strengthFilter, setStrengthFilter] = useState('All');
  const [designationTotals, setDesignationTotals] = useState<Record<string, number>>({});
  const [areaTotals, setAreaTotals] = useState<Record<string, number>>({});
  const [matrixTotals, setMatrixTotals] = useState<Record<string, Record<string, number>>>({});

  // Loading & Feedback Feedback
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  // On mount: load database stats & calculate matrix quantities
  useEffect(() => {
    loadEmployeesAndStrengths();
  }, []);

  const loadEmployeesAndStrengths = async () => {
    try {
      const list = await getAllEmployees();
      setEmployees(list);
      
      // Calculate active strengths (Active or On Leave employees constitute filled seats / active strength)
      const activeStaff = list.filter(emp => emp.appStatus === 'Active' || emp.appStatus === 'On Leave');
      
      const desTotals: Record<string, number> = {};
      const arTotals: Record<string, number> = {};
      const matTotals: Record<string, Record<string, number>> = {};
      
      activeStaff.forEach(emp => {
        const des = emp.position ? emp.position.trim() : 'Unassigned';
        const ar = emp.area ? emp.area.trim() : 'Unassigned';
        
        // Designation single totals
        desTotals[des] = (desTotals[des] || 0) + 1;
        
        // Area single totals
        arTotals[ar] = (arTotals[ar] || 0) + 1;
        
        // Pivot matrix totals
        if (!matTotals[des]) {
          matTotals[des] = {};
        }
        matTotals[des][ar] = (matTotals[des][ar] || 0) + 1;
      });
      
      setDesignationTotals(desTotals);
      setAreaTotals(arTotals);
      setMatrixTotals(matTotals);
    } catch (err) {
      console.error("Failed to compute designation & area strength quantities", err);
    }
  };

  /**
   * Addition Handlers
   */
  const handleAddPosition = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPosition.trim();
    if (!clean) return;

    if (positions.some(p => p.name.toLowerCase() === clean.toLowerCase())) {
      showFeedback(`"${clean}" designation already exists!`, 'error');
      return;
    }

    const updated = [...positions, { name: clean, status: 'Active' as const }];
    saveRegistryPositions(updated);
    setPositions(updated);
    setNewPosition('');
    showFeedback(`Successfully added designation: "${clean}"`);
  };

  const handleAddArea = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newArea.trim();
    if (!clean) return;

    if (areas.some(a => a.name.toLowerCase() === clean.toLowerCase())) {
      showFeedback(`"${clean}" area already exists!`, 'error');
      return;
    }

    const updated = [...areas, { name: clean, status: 'Active' as const }];
    saveRegistryAreas(updated);
    setAreas(updated);
    setNewArea('');
    showFeedback(`Successfully added posting area: "${clean}"`);
  };

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newDepartment.trim();
    if (!clean) return;

    if (departments.some(d => d.name.toLowerCase() === clean.toLowerCase())) {
      showFeedback(`"${clean}" department already exists!`, 'error');
      return;
    }

    const updated = [...departments, { name: clean, status: 'Active' as const }];
    saveRegistryDepartments(updated);
    setDepartments(updated);
    setNewDepartment('');
    showFeedback(`Successfully added department: "${clean}"`);
  };

  /**
   * Toggle Active/Inactive Status Handlers
   */
  const handleToggleStatus = (category: 'position' | 'area' | 'department', name: string) => {
    if (category === 'position') {
      const updated = positions.map(p => p.name === name ? { ...p, status: p.status === 'Active' ? 'Inactive' as const : 'Active' as const } : p);
      saveRegistryPositions(updated);
      setPositions(updated);
      const isNowActive = updated.find(p => p.name === name)?.status === 'Active';
      showFeedback(`Designation "${name}" is now marked ${isNowActive ? 'Active' : 'Inactive'}`);
    } else if (category === 'area') {
      const updated = areas.map(a => a.name === name ? { ...a, status: a.status === 'Active' ? 'Inactive' as const : 'Active' as const } : a);
      saveRegistryAreas(updated);
      setAreas(updated);
      const isNowActive = updated.find(a => a.name === name)?.status === 'Active';
      showFeedback(`Area "${name}" is now marked ${isNowActive ? 'Active' : 'Inactive'}`);
    } else if (category === 'department') {
      const updated = departments.map(d => d.name === name ? { ...d, status: d.status === 'Active' ? 'Inactive' as const : 'Active' as const } : d);
      saveRegistryDepartments(updated);
      setDepartments(updated);
      const isNowActive = updated.find(d => d.name === name)?.status === 'Active';
      showFeedback(`Department "${name}" is now marked ${isNowActive ? 'Active' : 'Inactive'}`);
    }
  };

  /**
   * Delete Handlers (Blocks delete if active records rely on it!)
   */
  const handleDelete = async (category: 'position' | 'area' | 'department', name: string) => {
    setLoading(true);
    try {
      const list = await getAllEmployees();
      const usages = list.filter(emp => {
        if (emp.appStatus === 'Terminated') return false; // skip terminated
        if (category === 'position') return emp.position?.trim().toLowerCase() === name.trim().toLowerCase();
        if (category === 'area') return emp.area?.trim().toLowerCase() === name.trim().toLowerCase();
        if (category === 'department') return emp.department?.trim().toLowerCase() === name.trim().toLowerCase();
        return false;
      });

      if (usages.length > 0) {
        showFeedback(
          `Cannot delete "${name}" registry lookup. It is currently assigned to ${usages.length} active employee profile(s).`,
          'error'
        );
        return;
      }

      if (category === 'position') {
        const updated = positions.filter(p => p.name !== name);
        saveRegistryPositions(updated);
        setPositions(updated);
      } else if (category === 'area') {
        const updated = areas.filter(a => a.name !== name);
        saveRegistryAreas(updated);
        setAreas(updated);
      } else if (category === 'department') {
        const updated = departments.filter(d => d.name !== name);
        saveRegistryDepartments(updated);
        setDepartments(updated);
      }

      showFeedback(`Successfully deleted "${name}" from registry list.`);
      loadEmployeesAndStrengths();
    } catch (err) {
      console.error(err);
      showFeedback('Failed to execute safety check.', 'error');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Inline Edit Handlers with automatic database cascade
   */
  const startEditItem = (category: 'position' | 'area' | 'department', name: string) => {
    setEditingItem({
      category,
      originName: name,
      currentName: name
    });
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    const { category, originName, currentName } = editingItem;
    const trimmed = currentName.trim();

    if (!trimmed) {
      showFeedback("Name cannot be left blank!", "error");
      return;
    }

    // If name didn't change, just close
    if (originName === trimmed) {
      setEditingItem(null);
      return;
    }

    // Check duplicate
    let isDupe = false;
    if (category === 'position') {
      isDupe = positions.some(p => p.name.toLowerCase() === trimmed.toLowerCase() && p.name !== originName);
    } else if (category === 'area') {
      isDupe = areas.some(a => a.name.toLowerCase() === trimmed.toLowerCase() && a.name !== originName);
    } else if (category === 'department') {
      isDupe = departments.some(d => d.name.toLowerCase() === trimmed.toLowerCase() && d.name !== originName);
    }

    if (isDupe) {
      showFeedback(`"${trimmed}" registry keyword already exists!`, "error");
      return;
    }

    setLoading(true);
    try {
      // 1. Update Registry Storage
      if (category === 'position') {
        const updated = positions.map(item => item.name === originName ? { ...item, name: trimmed } : item);
        saveRegistryPositions(updated);
        setPositions(updated);
      } else if (category === 'area') {
        const updated = areas.map(item => item.name === originName ? { ...item, name: trimmed } : item);
        saveRegistryAreas(updated);
        setAreas(updated);
      } else if (category === 'department') {
        const updated = departments.map(item => item.name === originName ? { ...item, name: trimmed } : item);
        saveRegistryDepartments(updated);
        setDepartments(updated);
      }

      // 2. Cascade down to IndexedDB (Update all employees utilizing this entry)
      const allEmps = await getAllEmployees();
      let cascadeCount = 0;

      for (const emp of allEmps) {
        let isModified = false;
        if (category === 'position' && emp.position === originName) {
          emp.position = trimmed;
          isModified = true;
        } else if (category === 'area' && emp.area === originName) {
          emp.area = trimmed;
          isModified = true;
        } else if (category === 'department' && emp.department === originName) {
          emp.department = trimmed;
          isModified = true;
        }

        if (isModified) {
          emp.updateTime = new Date().toISOString();
          await saveEmployee(emp);
          cascadeCount++;
        }
      }

      setEditingItem(null);
      await loadEmployeesAndStrengths();

      if (cascadeCount > 0) {
        showFeedback(`Successfully updated registry to "${trimmed}" and cascaded onto ${cascadeCount} staff record(s) safely!`);
      } else {
        showFeedback(`Renamed registry lookup to "${trimmed}" successfully.`);
      }
    } catch (err) {
      console.error(err);
      showFeedback("Failed to complete cascade update.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (role: UserRole, permissionKey: keyof RolePermissions) => {
    // Audit check: does the current user have permission to configure user rights?
    const userRole = currentUser?.userType || 'admin'; // fallback default
    const canConfig = hasPermission(userRole, 'configUserRights');

    if (!canConfig) {
      showFeedback("Authorization Denied: Only Super Administrators can alter global access permission profiles.", "error");
      return;
    }

    // Role-based protection: Admin role configUserRights must remain true so nobody is permanently locked out of settings
    if (role === 'admin' && permissionKey === 'configUserRights') {
      showFeedback("Registry Lock: The Super Admin's configuration privilege is structural and cannot be disabled.", "error");
      return;
    }

    const updated = {
      ...rolePermissions,
      [role]: {
        ...rolePermissions[role],
        [permissionKey]: !rolePermissions[role][permissionKey]
      }
    };

    saveRolePermissions(updated);
    setRolePermissions(updated);
    showFeedback(`Successfully updated ${role.toUpperCase()} rights for "${permissionKey}"!`);
  };

  return (
    <div className="space-y-10" id="hrms-settings-workspace">
      
      {/* Intro Layout Header */}
      <div className="bg-[#EAE7E2] p-8 md:p-10 rounded-3xl border border-[#1A1A1A]/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-2xl font-serif font-light text-[#1A1A1A] flex items-center gap-3">
            <Settings className="w-6 h-6 stroke-1 text-[#1A1A1A]/70" /> System Registry Workspace &amp; Roster Control
          </h2>
          <p className="text-xs text-[#1A1A1A]/60 mt-2 uppercase tracking-widest font-mono font-bold leading-relaxed">
            Configure active/inactive states for positions, districts, and divisions. Update once to cascade automatically across employee profile rosters.
          </p>
        </div>
        
        <div className="flex items-center gap-3 shrink-0">
          {loading && (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-white/50 border border-[#1A1A1A]/5 rounded-full text-[10px] font-mono uppercase font-bold text-[#1A1A1A]/70">
              <Loader2 className="w-3 h-3 animate-spin text-[#C2410C]" /> Updating Database...
            </div>
          )}

          {message && (
            <div className={`px-4 py-2 border rounded-full text-xs font-bold font-mono flex items-center gap-2 animate-fade-in shadow-xs ${
              message.type === 'success' 
                ? 'bg-[#1A1A1A] text-white border-black' 
                : 'bg-[#C2410C]/10 border-[#C2410C]/20 text-[#C2410C]'
            }`}>
              {message.type === 'success' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {message.text}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* USER RIGHTS ACCESS & ROLE-BASED AUTHORITY GRID */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-[#1A1A1A]/10 shadow-xs overflow-hidden" id="user-rights-configuration-panel">
        
        {/* Section Header */}
        <div className="bg-[#F8F5F2] border-b border-[#1A1A1A]/10 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <span className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-[#C2410C]" />
              <h3 className="font-serif text-lg font-bold text-[#1A1A1A]">User Rights Access Configuration</h3>
            </span>
            <p className="text-[11px] font-mono text-[#1A1A1A]/50 uppercase tracking-wider font-bold">
              Adjust global authority privileges for SwissLedger user classes. Admin privileges lock key paths.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider bg-[#1A1A1A]/5 px-3 py-1.5 rounded-full text-[#1A1A1A]/70">
            <Fingerprint className="w-4 h-4 text-emerald-600" /> Active: {currentUser?.fullName || 'Swiss Ledger Agent'} ({currentUser?.userType?.toUpperCase()})
          </div>
        </div>

        {/* Permissions Grid */}
        <div className="p-6 md:p-8">
          <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-2xl bg-white shadow-3xs">
            <table className="w-full border-collapse text-left text-xs text-slate-800">
              <thead>
                <tr className="bg-[#1A1A1A] text-white text-[10px] font-mono uppercase tracking-widest">
                  <th className="py-4 px-5 border-r border-white/10 min-w-[220px]">Saga System Permission Key</th>
                  <th className="py-4 px-4 border-r border-white/10 text-center uppercase tracking-wide text-rose-400">Super Admin</th>
                  <th className="py-4 px-4 border-r border-white/10 text-center uppercase tracking-wide text-teal-400">HR Officer / Analyst</th>
                  <th className="py-4 px-4 text-center uppercase tracking-wide text-emerald-400">Sentry / Access Guard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {[
                  { key: 'viewDashboard', label: 'View Dashboard & Quantitative Metrics', desc: 'Allow user to inspect analytical stats, visual gender distribution charts, and district headcounts.' },
                  { key: 'editStaff', label: 'Register & Update Staff Profiles', desc: 'Allows creation of raw staff profiles, editing identity properties, and uploading document verification files.' },
                  { key: 'deleteStaff', label: 'Delete Personnel Profile Listings', desc: 'Enables deleting active and historical staff directories from standard sandboxed databases.' },
                  { key: 'manageRegistry', label: 'Manage Designation, Area, and Dept Registry Lookups', desc: 'Permission to add, edit, or delete items inside system-wide lookup registries.' },
                  { key: 'manageDbOps', label: 'Access Local Storage Database Operations (DB Ops)', desc: 'Provides full administrative control over DB operations, including importing data files and purging rosters.' },
                  { key: 'printBadges', label: 'Generate & Print Identity Badges / Dossiers', desc: 'Authorizes creating print layouts, downloading physical credentials, and saving high-contrast PDF sheets.' },
                  { key: 'configUserRights', label: 'Configure System Access Rights & Role permissions', desc: 'Possesses access authorization to adjust global privilege toggles in the Settings Workspace.' }
                ].map((row, idx) => (
                  <tr key={row.key} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="py-4 px-5 border-r border-slate-100 max-w-sm">
                      <div className="font-semibold text-slate-900">{row.label}</div>
                      <div className="text-[10px] text-slate-500 mt-1 leading-relaxed">{row.desc}</div>
                    </td>
                    {(['admin', 'hr', 'sentry'] as UserRole[]).map(role => {
                      const hasPerm = rolePermissions[role]?.[row.key as keyof RolePermissions] ?? false;
                      const isProtected = role === 'admin' && row.key === 'configUserRights';
                      return (
                        <td key={role} className="py-4 px-4 text-center border-r border-slate-100 last:border-r-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(role, row.key as keyof RolePermissions)}
                            disabled={isProtected}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-mono uppercase font-bold tracking-wider cursor-pointer border transition-all ${
                              hasPerm 
                                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/20' 
                                : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                            } ${isProtected ? 'opacity-85 pointer-events-none cursor-not-allowed bg-rose-50 text-rose-700 border-rose-100' : ''}`}
                          >
                            <span>{hasPerm ? 'Permitted' : 'Revoked'}</span>
                            {hasPerm ? <Check className="w-3 h-3 stroke-3" /> : <X className="w-3 h-3 stroke-3" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-[#F8F5F2] border border-[#1A1A1A]/5 rounded-2xl p-4.5 mt-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-[10.5px] font-sans text-slate-500 leading-relaxed font-semibold">
              <span className="text-[#1A1A1A]">Ledger Access Warning:</span> Changes to these security configurations will apply immediately to any active sessions. Removing permissions restricts access to views, edit buttons, or tab links dynamically.
            </div>
          </div>
        </div>

      </div>

      {/* THREE-COLUMN LOOKUPS WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ========================================================= */}
        {/* 1. DESIGNATION POSITIONS LIST */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-[#1A1A1A]/10 shadow-xs p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10 mb-5">
              <span className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#C2410C] stroke-2" />
                <h3 className="font-serif italic font-semibold text-base text-[#1A1A1A]">Designated Positions</h3>
              </span>
              <span className="text-[10px] bg-[#1A1A1A]/5 font-mono px-2 py-0.5 rounded-full text-[#1A1A1A]/60 font-bold">
                Total: {positions.length}
              </span>
            </div>

            {/* Addition form */}
            <form onSubmit={handleAddPosition} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="New Position (e.g. Sanitary Worker)"
                value={newPosition}
                onChange={(e) => setNewPosition(e.target.value)}
                className="flex-1 px-3.5 py-2 text-xs border border-[#1A1A1A]/15 bg-[#F8F5F2]/40 rounded-full focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A] transition"
              />
              <button 
                type="submit"
                className="p-2 bg-[#1A1A1A] text-white hover:bg-black rounded-full cursor-pointer transition active:scale-95 shrink-0"
                title="Create Position"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Filters */}
            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-[#1A1A1A]/30" />
                <input
                  type="text"
                  placeholder="Filter by name..."
                  value={posSearch}
                  onChange={(e) => setPosSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-[10px] border border-[#1A1A1A]/10 rounded-lg focus:outline-hidden focus:bg-[#F8F5F2]/20 font-mono"
                />
              </div>

              <select 
                value={posStatusFilter} 
                onChange={(e) => setPosStatusFilter(e.target.value as any)}
                className="px-2 py-1 text-[9px] font-mono tracking-wider uppercase bg-[#F8F5F2] border border-[#1A1A1A]/10 rounded-lg text-[#1A1A1A]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* List */}
            <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1 border border-[#1A1A1A]/5 rounded-xl p-2 bg-[#F8F5F2]/10">
              {positions
                .filter(p => p.name.toLowerCase().includes(posSearch.toLowerCase()))
                .filter(p => posStatusFilter === 'All' || p.status === posStatusFilter)
                .map(item => {
                  const isActive = item.status === 'Active';
                  const isEditingThis = editingItem?.category === 'position' && editingItem.originName === item.name;
                  const activeQuant = designationTotals[item.name] || 0;

                  return (
                    <div 
                      key={item.name} 
                      className={`flex flex-col p-2.5 rounded-xl text-xs transition border ${
                        isActive 
                          ? 'bg-white border-[#1A1A1A]/5 text-[#1A1A1A] hover:border-[#1A1A1A]/15' 
                          : 'bg-neutral-50/70 border-neutral-200/50 text-[#1A1A1A]/50'
                      }`}
                    >
                      {isEditingThis ? (
                        <div className="flex items-center gap-2 w-full">
                          <input
                            type="text"
                            value={editingItem.currentName}
                            onChange={(e) => setEditingItem({ ...editingItem, currentName: e.target.value })}
                            className="flex-1 px-2 py-1 border border-neutral-400 bg-white rounded-md text-xs font-sans text-black"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                          />
                          <button 
                            type="button" 
                            onClick={handleSaveEdit}
                            className="bg-neutral-900 text-white p-1 rounded-md hover:bg-black cursor-pointer"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setEditingItem(null)}
                            className="bg-neutral-100 text-neutral-600 p-1 rounded-md hover:bg-neutral-200 cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-medium pr-1 select-all break-all">{item.name}</span>
                          
                          <div className="flex items-center gap-1 shrink-0">
                            {/* Strength indicator */}
                            <span 
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                                activeQuant > 0 
                                  ? 'bg-[#C2410C]/10 text-[#C2410C]' 
                                  : 'bg-neutral-100 text-neutral-400'
                              }`}
                              title={`${activeQuant} active staff with this designation`}
                            >
                              Qty: {activeQuant}
                            </span>

                            {/* Status toggler badge */}
                            <button
                              type="button"
                              onClick={() => handleToggleStatus('position', item.name)}
                              className={`text-[8px] font-mono uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md cursor-pointer transition ${
                                isActive 
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200' 
                                  : 'bg-neutral-200 text-neutral-600 border border-neutral-300 hover:bg-neutral-300'
                              }`}
                              title="Click to toggle Active/Inactive"
                            >
                              {item.status}
                            </button>

                            {/* Edit Pencil */}
                            <button 
                              onClick={() => startEditItem('position', item.name)}
                              className="text-neutral-400 hover:text-black hover:bg-neutral-100 p-1 rounded-md cursor-pointer"
                              title="Rename Designation & Cascade Profiles"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>

                            {/* Delete Button */}
                            <button 
                              onClick={() => handleDelete('position', item.name)}
                              className="text-neutral-300 hover:text-[#C2410C] hover:bg-red-50 p-1 rounded-md cursor-pointer"
                              title="Delete Item"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

              {positions.filter(p => p.name.toLowerCase().includes(posSearch.toLowerCase())).length === 0 && (
                <div className="py-12 text-center text-[#1A1A1A]/40 text-xs italic">
                  No designations found.
                </div>
              )}
            </div>
          </div>

          <p className="text-[10px] font-mono text-[#1A1A1A]/50 bg-[#1A1A1A]/5 p-3 rounded-xl border border-[#1A1A1A]/5">
            <strong>Active status only</strong> allows selection inside staff intake forms. Inactive lookups are kept historical.
          </p>
        </div>

        {/* ========================================================= */}
        {/* 2. AREA / LOCATION DISTRICTS */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-[#1A1A1A]/10 shadow-xs p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10 mb-5">
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700 stroke-2" />
                <h3 className="font-serif italic font-semibold text-base text-[#1A1A1A]">Posting Areas</h3>
              </span>
              <span className="text-[10px] bg-[#1A1A1A]/5 font-mono px-2 py-0.5 rounded-full text-[#1A1A1A]/60 font-bold">
                Total: {areas.length}
              </span>
            </div>

            {/* Addition Form */}
            <form onSubmit={handleAddArea} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="New District (e.g. Model Town)"
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                className="flex-1 px-3.5 py-2 text-xs border border-[#1A1A1A]/15 bg-[#F8F5F2]/40 rounded-full focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A] transition"
              />
              <button 
                type="submit"
                className="p-2 bg-[#1A1A1A] text-white hover:bg-black rounded-full cursor-pointer transition active:scale-95 shrink-0"
                title="Create Area"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Filters */}
            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-[#1A1A1A]/30" />
                <input
                  type="text"
                  placeholder="Filter by name..."
                  value={areaSearch}
                  onChange={(e) => setAreaSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-[10px] border border-[#1A1A1A]/10 rounded-lg focus:outline-hidden focus:bg-[#F8F5F2]/20 font-mono"
                />
              </div>

              <select 
                value={areaStatusFilter} 
                onChange={(e) => setAreaStatusFilter(e.target.value as any)}
                className="px-2 py-1 text-[9px] font-mono tracking-wider uppercase bg-[#F8F5F2] border border-[#1A1A1A]/10 rounded-lg text-[#1A1A1A]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* List */}
            <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1 border border-[#1A1A1A]/5 rounded-xl p-2 bg-[#F8F5F2]/10">
              {areas
                .filter(a => a.name.toLowerCase().includes(areaSearch.toLowerCase()))
                .filter(a => areaStatusFilter === 'All' || a.status === areaStatusFilter)
                .map(item => {
                  const isActive = item.status === 'Active';
                  const isEditingThis = editingItem?.category === 'area' && editingItem.originName === item.name;
                  const activeQuant = areaTotals[item.name] || 0;

                  return (
                    <div 
                      key={item.name} 
                      className={`flex flex-col p-2.5 rounded-xl text-xs transition border ${
                        isActive 
                          ? 'bg-white border-[#1A1A1A]/5 text-[#1A1A1A] hover:border-[#1A1A1A]/15' 
                          : 'bg-neutral-50/70 border-neutral-200/50 text-[#1A1A1A]/50'
                      }`}
                    >
                      {isEditingThis ? (
                        <div className="flex items-center gap-2 w-full">
                          <input
                            type="text"
                            value={editingItem.currentName}
                            onChange={(e) => setEditingItem({ ...editingItem, currentName: e.target.value })}
                            className="flex-1 px-2 py-1 border border-neutral-400 bg-white rounded-md text-xs font-sans text-black"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                          />
                          <button 
                            type="button" 
                            onClick={handleSaveEdit}
                            className="bg-neutral-900 text-white p-1 rounded-md hover:bg-black cursor-pointer"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setEditingItem(null)}
                            className="bg-neutral-100 text-neutral-600 p-1 rounded-md hover:bg-neutral-200 cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-medium pr-1 select-all break-all">{item.name}</span>
                          
                          <div className="flex items-center gap-1 shrink-0">
                            {/* Strength Quantity */}
                            <span 
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                                activeQuant > 0 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : 'bg-neutral-100 text-neutral-400'
                              }`}
                              title={`${activeQuant} active staff in this area`}
                            >
                              Qty: {activeQuant}
                            </span>

                            {/* Status toggler */}
                            <button
                              type="button"
                              onClick={() => handleToggleStatus('area', item.name)}
                              className={`text-[8px] font-mono uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md cursor-pointer transition ${
                                isActive 
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200' 
                                  : 'bg-neutral-200 text-neutral-600 border border-neutral-300 hover:bg-neutral-300'
                              }`}
                            >
                              {item.status}
                            </button>

                            {/* Edit */}
                            <button 
                              onClick={() => startEditItem('area', item.name)}
                              className="text-neutral-400 hover:text-black hover:bg-neutral-100 p-1 rounded-md cursor-pointer"
                              title="Rename Area & Cascade Profiles"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>

                            {/* Delete */}
                            <button 
                              onClick={() => handleDelete('area', item.name)}
                              className="text-neutral-300 hover:text-[#C2410C] hover:bg-red-50 p-1 rounded-md cursor-pointer"
                              title="Delete Area"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

              {areas.filter(a => a.name.toLowerCase().includes(areaSearch.toLowerCase())).length === 0 && (
                <div className="py-12 text-center text-[#1A1A1A]/40 text-xs italic">
                  No posting areas found.
                </div>
              )}
            </div>
          </div>

          <p className="text-[10px] font-mono text-[#1A1A1A]/50 bg-[#1A1A1A]/5 p-3 rounded-xl border border-[#1A1A1A]/5">
            <strong>Renaming an area</strong> updates both current roster listings and autocompletion lookup references dynamically.
          </p>
        </div>

        {/* ========================================================= */}
        {/* 3. DEPARTMENTS / DIVISIONS LIST */}
        {/* ========================================================= */}
        <div className="bg-white rounded-3xl border border-[#1A1A1A]/10 shadow-xs p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]/10 mb-5">
              <span className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-blue-800 stroke-2" />
                <h3 className="font-serif italic font-semibold text-base text-[#1A1A1A]">Departments</h3>
              </span>
              <span className="text-[10px] bg-[#1A1A1A]/5 font-mono px-2 py-0.5 rounded-full text-[#1A1A1A]/60 font-bold">
                Total: {departments.length}
              </span>
            </div>

            {/* Addition Form */}
            <form onSubmit={handleAddDepartment} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="New Division (e.g. Audit)"
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                className="flex-1 px-3.5 py-2 text-xs border border-[#1A1A1A]/15 bg-[#F8F5F2]/40 rounded-full focus:outline-hidden focus:border-[#1A1A1A] text-[#1A1A1A] transition"
              />
              <button 
                type="submit"
                className="p-2 bg-[#1A1A1A] text-white hover:bg-black rounded-full cursor-pointer transition active:scale-95 shrink-0"
                title="Create Department"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {/* Filters */}
            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-[#1A1A1A]/30" />
                <input
                  type="text"
                  placeholder="Filter by name..."
                  value={deptSearch}
                  onChange={(e) => setDeptSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-[10px] border border-[#1A1A1A]/10 rounded-lg focus:outline-hidden focus:bg-[#F8F5F2]/20 font-mono"
                />
              </div>

              <select 
                value={deptStatusFilter} 
                onChange={(e) => setDeptStatusFilter(e.target.value as any)}
                className="px-2 py-1 text-[9px] font-mono tracking-wider uppercase bg-[#F8F5F2] border border-[#1A1A1A]/10 rounded-lg text-[#1A1A1A]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* List */}
            <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1 border border-[#1A1A1A]/5 rounded-xl p-2 bg-[#F8F5F2]/10">
              {departments
                .filter(d => d.name.toLowerCase().includes(deptSearch.toLowerCase()))
                .filter(d => deptStatusFilter === 'All' || d.status === deptStatusFilter)
                .map(item => {
                  const isActive = item.status === 'Active';
                  const isEditingThis = editingItem?.category === 'department' && editingItem.originName === item.name;

                  return (
                    <div 
                      key={item.name} 
                      className={`flex flex-col p-2.5 rounded-xl text-xs transition border ${
                        isActive 
                          ? 'bg-white border-[#1A1A1A]/5 text-[#1A1A1A] hover:border-[#1A1A1A]/15' 
                          : 'bg-neutral-50/70 border-neutral-200/50 text-[#1A1A1A]/50'
                      }`}
                    >
                      {isEditingThis ? (
                        <div className="flex items-center gap-2 w-full">
                          <input
                            type="text"
                            value={editingItem.currentName}
                            onChange={(e) => setEditingItem({ ...editingItem, currentName: e.target.value })}
                            className="flex-1 px-2 py-1 border border-neutral-400 bg-white rounded-md text-xs font-sans text-black"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit();
                              if (e.key === 'Escape') setEditingItem(null);
                            }}
                          />
                          <button 
                            type="button" 
                            onClick={handleSaveEdit}
                            className="bg-neutral-900 text-white p-1 rounded-md hover:bg-black cursor-pointer"
                            title="Save"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setEditingItem(null)}
                            className="bg-neutral-100 text-neutral-600 p-1 rounded-md hover:bg-neutral-200 cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-medium pr-1 select-all break-all">{item.name}</span>
                          
                          <div className="flex items-center gap-1 shrink-0">
                            {/* Status */}
                            <button
                              type="button"
                              onClick={() => handleToggleStatus('department', item.name)}
                              className={`text-[8px] font-mono uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md cursor-pointer transition ${
                                isActive 
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200' 
                                  : 'bg-neutral-200 text-neutral-600 border border-neutral-300 hover:bg-neutral-300'
                              }`}
                            >
                              {item.status}
                            </button>

                            {/* Edit */}
                            <button 
                              onClick={() => startEditItem('department', item.name)}
                              className="text-neutral-400 hover:text-black hover:bg-neutral-100 p-1 rounded-md cursor-pointer"
                              title="Rename Division & Cascade Profiles"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>

                            {/* Delete */}
                            <button 
                              onClick={() => handleDelete('department', item.name)}
                              className="text-neutral-300 hover:text-[#C2410C] hover:bg-red-50 p-1 rounded-md cursor-pointer"
                              title="Delete Department"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

              {departments.filter(d => d.name.toLowerCase().includes(deptSearch.toLowerCase())).length === 0 && (
                <div className="py-12 text-center text-[#1A1A1A]/40 text-xs italic">
                  No divisions found.
                </div>
              )}
            </div>
          </div>

          <p className="text-[10px] font-mono text-[#1A1A1A]/50 bg-[#1A1A1A]/5 p-3 rounded-xl border border-[#1A1A1A]/5">
            <strong>System sanity:</strong> Registry profiles prevent deleting codes that have any active dependencies allocated to prevent broken entries.
          </p>
        </div>

      </div>

      {/* ========================================================= */}
      {/* STRENGTH ANALYTICS SECTION: DESIGNATION & AREA WISE QUANTITIES */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-[#1A1A1A]/10 shadow-xs overflow-hidden" id="registry-strength-matrix">
        
        {/* Header bar */}
        <div className="bg-[#F8F5F2] border-b border-[#1A1A1A]/10 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <span className="flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-[#C2410C]" />
              <h3 className="font-serif text-lg font-light text-[#1A1A1A]">Designation &amp; Posting Area Strength Matrix</h3>
            </span>
            <p className="text-[11px] font-mono text-[#1A1A1A]/50 uppercase tracking-wider font-bold">
              Current active headcount quantity mapped. Non-terminated staff on-duty or on-leave.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadEmployeesAndStrengths}
              className="p-1.5 hover:bg-neutral-200 rounded-full cursor-pointer transition text-[#1A1A1A]/60 hover:text-black"
              title="Refresh Roster Quantities"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            
            <div className="flex bg-[#1A1A1A]/5 p-1 rounded-lg">
              <button
                onClick={() => setStrengthFilter('All')}
                className={`px-3 py-1 text-[9px] font-mono uppercase tracking-widest font-bold rounded-md transition ${
                  strengthFilter === 'All' ? 'bg-[#1A1A1A] text-white shadow-xs' : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
                }`}
              >
                Grid Ledger
              </button>
              <button
                onClick={() => setStrengthFilter('ByArea')}
                className={`px-3 py-1 text-[9px] font-mono uppercase tracking-widest font-bold rounded-md transition ${
                  strengthFilter === 'ByArea' ? 'bg-[#1A1A1A] text-white shadow-xs' : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
                }`}
              >
                Breakdown List
              </button>
            </div>
          </div>
        </div>

        {/* Matrix display container */}
        <div className="p-6 md:p-8">
          {strengthFilter === 'All' ? (
            <div className="space-y-6">
              
              {/* Matrix Table */}
              <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-2xl bg-white shadow-3xs max-h-[500px] overflow-y-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#1A1A1A] text-white text-[10px] font-mono uppercase tracking-widest sticky top-0 z-10">
                      <th className="py-4 px-5 border-r border-white/10 sticky left-0 bg-[#1A1A1A] z-20 min-w-[200px]">Designated Position</th>
                      {/* Unique active Areas columns */}
                      {areas.filter(a => a.status === 'Active').map(ar => (
                        <th key={ar.name} className="py-4 px-4 border-r border-white/10 text-center min-w-[130px] whitespace-nowrap">
                          {ar.name}
                        </th>
                      ))}
                      <th className="py-4 px-5 text-center bg-[#C2410C]">Total Strength</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A1A1A]/10 text-xs">
                    {positions.filter(p => p.status === 'Active').map(pos => {
                      const overallRowTotal = designationTotals[pos.name] || 0;
                      
                      return (
                        <tr key={pos.name} className="hover:bg-[#F8F5F2]/40 transition">
                          <td className="py-3 px-5 font-medium border-r border-[#1A1A1A]/10 sticky left-0 bg-white font-sans text-[#1A1A1A] shadow-xs">
                            {pos.name}
                          </td>
                          
                          {/* Map cell columns */}
                          {areas.filter(a => a.status === 'Active').map(ar => {
                            const CellQuantity = matrixTotals[pos.name]?.[ar.name] || 0;
                            return (
                              <td key={ar.name} className="py-3 px-4 text-center border-r border-[#1A1A1A]/10 font-mono">
                                {CellQuantity > 0 ? (
                                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#1A1A1A] text-white font-bold animate-pulse text-[11px]">
                                    {CellQuantity}
                                  </span>
                                ) : (
                                  <span className="text-[#1A1A1A]/20 font-light">&mdash;</span>
                                )}
                              </td>
                            );
                          })}

                          {/* Row Total */}
                          <td className="py-3 px-5 text-center bg-[#F8F5F2] font-mono font-bold text-[#1A1A1A]">
                            {overallRowTotal > 0 ? (
                              <span className="text-[#C2410C] font-extrabold text-[13px]">{overallRowTotal}</span>
                            ) : (
                              <span className="text-[#1A1A1A]/30">0</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Bottom Grand Totals Row */}
                    <tr className="bg-[#1A1A1A]/5 font-bold uppercase text-[10px] font-mono tracking-wider">
                      <td className="py-4 px-5 border-r border-[#1A1A1A]/10 sticky left-0 bg-[#F8F5F2] shadow-xs text-[#1A1A1A]">Area Grand Total</td>
                      {areas.filter(a => a.status === 'Active').map(ar => {
                        const totalArea = areaTotals[ar.name] || 0;
                        return (
                          <td key={ar.name} className="py-4 px-4 text-center border-r border-[#1A1A1A]/10 text-[#1A1A1A] font-extrabold text-xs">
                            {totalArea}
                          </td>
                        );
                      })}
                      <td className="py-4 px-5 text-center bg-[#C2410C]/20 text-[#C2410C] font-extrabold text-xs">
                        {employees.filter(emp => emp.appStatus === 'Active' || emp.appStatus === 'On Leave').length}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-[#1A1A1A]/50 bg-neutral-50 p-4 rounded-2xl border">
                <HelpCircle className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  The grid matrix displays active personnel allocation. Click on <strong>Staff Ledger</strong> to filter down to employees of a specific area or designation of interest. Double-click registry entries over column lookups to perform live renaming with matching updates.
                </p>
              </div>

            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Designation Breakdown list */}
              <div className="border border-[#1A1A1A]/10 rounded-2xl p-5 bg-white space-y-4">
                <h4 className="font-serif italic font-bold text-[#1A1A1A] border-b pb-2 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#C2410C]" /> Designated Strength Standings
                </h4>
                <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                  {positions.filter(p => p.status === 'Active').map(pos => {
                    const count = designationTotals[pos.name] || 0;
                    const percent = employees.length > 0 ? Math.round((count / employees.length) * 100) : 0;
                    return (
                      <div key={pos.name} className="flex items-center justify-between p-2.5 bg-[#F8F5F2]/35 rounded-xl text-xs">
                        <span className="font-medium text-[#1A1A1A]">{pos.name}</span>
                        <div className="flex items-center gap-3 font-mono">
                          <span className="text-[10px] text-[#1A1A1A]/50">({percent}%)</span>
                          <span className="font-bold bg-[#1A1A1A] text-white px-2.5 py-0.5 rounded-full text-[10px]">{count} Staff</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Area Breakdown list */}
              <div className="border border-[#1A1A1A]/10 rounded-2xl p-5 bg-white space-y-4">
                <h4 className="font-serif italic font-bold text-[#1A1A1A] border-b pb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700" /> Posting Area Strengths
                </h4>
                <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                  {areas.filter(a => a.status === 'Active').map(ar => {
                    const count = areaTotals[ar.name] || 0;
                    const percent = employees.length > 0 ? Math.round((count / employees.length) * 100) : 0;
                    return (
                      <div key={ar.name} className="flex items-center justify-between p-2.5 bg-emerald-50/20 rounded-xl text-xs">
                        <span className="font-medium text-[#1A1A1A]">{ar.name}</span>
                        <div className="flex items-center gap-3 font-mono">
                          <span className="text-[10px] text-emerald-700/60">({percent}%)</span>
                          <span className="font-bold bg-emerald-800 text-white px-2.5 py-0.5 rounded-full text-[10px]">{count} Staff</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
