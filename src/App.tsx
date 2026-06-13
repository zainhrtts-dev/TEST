/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { getAllEmployees, deleteEmployee, loadDemoEmployees } from './db';
import { Employee, UserAccount } from './types';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import EmployeeDetail from './components/EmployeeDetail';
import EmployeeForm from './components/EmployeeForm';
import DbOps from './components/DbOps';
import SettingsPanel from './components/SettingsPanel';
import LoginScreen from './components/LoginScreen';
import IntimationLetterGenerator from './components/IntimationLetterGenerator';
import ReportsDashboard from './components/ReportsDashboard';
import { hasPermission } from './utils/auth';
import { 
  Building2, LayoutDashboard, Users, Database, HelpCircle, ShieldCheck, 
  Plus, AlertCircle, RefreshCw, FileText, Download, Settings, LogOut, Fingerprint, ShieldAlert,
  Menu, LayoutGrid, ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Navigation Menu Style: 'pill' | 'list'
  const [menuStyle, setMenuStyle] = useState<'pill' | 'list'>(() => {
    return (localStorage.getItem('swissledger_menu_style') as 'pill' | 'list') || 'pill';
  });
  
  // Mobile drawer expanded state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Navigation: 'dashboard' | 'staff' | 'db_ops' | 'settings' | 'letter_gen' | 'reports'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'staff' | 'db_ops' | 'settings' | 'letter_gen' | 'reports'>('dashboard');
  
  // Authentication session state
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const cached = localStorage.getItem('swissledger_current_session');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error("Session parse error:", e);
      }
    }
    return null;
  });
  
  // Back-and-forth filtering bridge (Dashboard to Staff Directory click-throughs)
  const [staffFilter, setStaffFilter] = useState<{ type: string; value: string } | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [seedBanner, setSeedBanner] = useState(false);

  // Sync staff records
  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllEmployees();
      setEmployees(list);
      
      // If db has 0 entries, prompt the user to seed demo records
      if (list.length === 0) {
        setSeedBanner(true);
      } else {
        setSeedBanner(false);
      }
    } catch (err) {
      console.error("IndexedDB read error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // Automatic permissions role redirection
  useEffect(() => {
    if (currentUser) {
      const canViewDashboard = hasPermission(currentUser.userType, 'viewDashboard');
      const canViewDbOps = hasPermission(currentUser.userType, 'manageDbOps');
      const canViewSettings = hasPermission(currentUser.userType, 'manageRegistry') || hasPermission(currentUser.userType, 'configUserRights');

      if (activeTab === 'dashboard' && !canViewDashboard) {
        setActiveTab('staff');
      } else if (activeTab === 'db_ops' && !canViewDbOps) {
        setActiveTab('staff');
      } else if (activeTab === 'settings' && !canViewSettings) {
        setActiveTab('staff');
      }
    }
  }, [currentUser, activeTab]);

  // Handle detailed drilldowns from Dashboard metrics
  const handleDashboardFilterNavigate = (filterType?: string, filterValue?: string) => {
    if (filterType && filterValue) {
      setStaffFilter({ type: filterType, value: filterValue });
    } else {
      setStaffFilter(null);
    }
    setActiveTab('staff');
  };

  // Guarded actions for adding/editing staff entries
  const handleAddNewEmployeeClick = () => {
    if (!currentUser) return;
    if (!hasPermission(currentUser.userType, 'editStaff')) {
      alert("Permission Denied: Your security profile model does not permit registering new personnel rosters.");
      return;
    }
    setShowAddForm(true);
  };

  const handleEditEmployeeClick = (emp: Employee) => {
    if (!currentUser) return;
    if (!hasPermission(currentUser.userType, 'editStaff')) {
      alert("Permission Denied: Your security profile model does not possess authorization to edit employee ledgers.");
      return;
    }
    setEditingEmployee(emp);
    setSelectedEmployee(null);
  };

  // Delete staff profiles
  const handleDelete = async (id: string) => {
    if (!currentUser) return;
    if (!hasPermission(currentUser.userType, 'deleteStaff')) {
      alert("Authorization Prohibited: Your role does not possess permissions to purge personnel roster catalogs from the directory ledger.");
      return;
    }
    try {
      await deleteEmployee(id);
      setSelectedEmployee(null);
      fetchEmployees();
    } catch (err) {
      console.error(err);
      alert("Error deleting employee profile.");
    }
  };

  // Seed sample DB instantly
  const handleAutoSeed = async () => {
    if (!currentUser) return;
    if (!hasPermission(currentUser.userType, 'editStaff')) {
      alert("Permission Denied: Loader utilities are restricted to personnel registrar operators.");
      return;
    }
    setLoading(true);
    try {
      await loadDemoEmployees();
      setSeedBanner(false);
      await fetchEmployees();
    } catch (err) {
      console.error(err);
      alert("Error seeding data.");
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <LoginScreen 
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem('swissledger_current_session', JSON.stringify(user));
          const canViewDashboard = hasPermission(user.userType, 'viewDashboard');
          if (!canViewDashboard) {
            setActiveTab('staff');
          } else {
            setActiveTab('dashboard');
          }
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen text-slate-800 font-sans antialiased selection:bg-emerald-600 selection:text-white bg-slate-50/25 pb-12">
      
      {/* 1. PILL NAVIGATION HEADER (If menuStyle === 'pill') */}
      {menuStyle === 'pill' && (
        <header className="sticky top-4 bg-slate-900/95 text-slate-100 backdrop-blur-md border border-slate-800 z-30 px-6 py-3.5 shadow-xl shadow-slate-950/20 max-w-7xl mx-auto rounded-3xl mt-4 transition-all duration-300">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
            
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-emerald-500 via-teal-500 to-emerald-600 text-white rounded-xl shadow-md shadow-emerald-500/10">
                <Building2 className="w-5 h-5 stroke-1.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-300">SwissLedger&trade;</h1>
                  <span className="flex items-center gap-1 text-[8px] font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> DIRECTORY LEDGER
                  </span>
                </div>
                <p className="text-[9px] uppercase tracking-[0.25em] font-semibold font-mono text-slate-400 mt-0.5">Staff Directory & Identity Scan Ledger</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto justify-end">
              {/* Navigation items */}
              <nav className="flex items-center gap-1 p-1 bg-slate-950/45 rounded-full border border-slate-800">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, permitted: hasPermission(currentUser.userType, 'viewDashboard') },
                  { id: 'staff', label: 'Staff Ledger', icon: Users, permitted: true },
                  { id: 'letter_gen', label: 'Intimation Letter', icon: FileText, permitted: true },
                  { id: 'reports', label: 'Compliance Reports', icon: ClipboardList, permitted: true },
                  { id: 'db_ops', label: 'Database', icon: Database, permitted: hasPermission(currentUser.userType, 'manageDbOps') },
                  { id: 'settings', label: 'Settings', icon: Settings, permitted: hasPermission(currentUser.userType, 'manageRegistry') || hasPermission(currentUser.userType, 'configUserRights') }
                ]
                .filter(tab => tab.permitted)
                .map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as any);
                        if (tab.id === 'staff') setStaffFilter(null); // Reset filter when directly navigating
                      }}
                      className={`flex items-center gap-2 py-1.8 px-4 text-[9px] font-bold font-mono uppercase tracking-[0.12em] rounded-full transition-all duration-200 cursor-pointer ${
                        isActive 
                          ? 'bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/35 scale-[1.03] font-black' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 stroke-2" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              {/* User Session capsule & Style toggler */}
              <div className="flex items-center gap-2.5 bg-slate-950/45 px-3 py-1.5 rounded-full border border-slate-805 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-emerald-400 font-mono">
                    {currentUser.username[0].toUpperCase()}
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-[9px] font-bold text-slate-100 font-sans truncate max-w-[130px] leading-tight">{currentUser.fullName}</div>
                    <div className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest font-black leading-none">{currentUser.userType.toUpperCase()}</div>
                  </div>
                </div>
                
                <div className="w-px h-4 bg-slate-800" />

                {/* Switch to List View Style */}
                <button
                  onClick={() => {
                    setMenuStyle('list');
                    localStorage.setItem('swissledger_menu_style', 'list');
                  }}
                  className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 rounded-full cursor-pointer transition"
                  title="Switch to List-Style Menu"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    setCurrentUser(null);
                    localStorage.removeItem('swissledger_current_session');
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 rounded-full cursor-pointer transition"
                  title="Logout session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </header>
      )}

      {/* 2. LIST NAVIGATION COMPACT HEADER FOR MOBILE (If menuStyle === 'list') */}
      {menuStyle === 'list' && (
        <header className="lg:hidden sticky top-4 bg-slate-900/95 text-slate-100 backdrop-blur-md border border-slate-800 z-30 px-5 py-3 shadow-xl max-w-7xl mx-auto rounded-3xl mt-4 flex justify-between items-center transition-all duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 hover:bg-slate-800 rounded-xl transition cursor-pointer border-none bg-transparent text-slate-350"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-gradient-to-tr from-emerald-500 to-emerald-650 text-white rounded-lg">
                <Building2 className="w-4 h-4 stroke-[2]" />
              </span>
              <span className="text-sm font-extrabold tracking-tight text-white font-mono">SwissLedger™</span>
            </div>
          </div>
          
          <button
            onClick={() => {
              setMenuStyle('pill');
              localStorage.setItem('swissledger_menu_style', 'pill');
            }}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-[8.5px] font-mono uppercase tracking-widest font-bold border-none text-emerald-400 rounded-xl transition"
          >
            Pill Style Menu
          </button>
        </header>
      )}

      {/* 3. MOBILE MENU STREAMLINED DRAWER FOR LIST STYLE */}
      <AnimatePresence>
        {menuStyle === 'list' && mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 lg:hidden flex justify-start animate-fade-in">
            <motion.div
              initial={{ x: -250, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -250, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-80 max-w-[85vw] bg-slate-900 h-full border-r border-[#1E293B]/60 p-6 flex flex-col justify-between text-slate-200 relative shadow-2xl"
            >
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white p-1.5 hover:bg-slate-800 rounded-full transition border-none bg-transparent text-xl font-bold"
              >
                &times;
              </button>

              <div className="space-y-6">
                <div>
                  <span className="text-[8px] font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-widest leading-none block w-fit mb-2">
                    Vertical List Menu
                  </span>
                  <h3 className="text-xl font-black tracking-tight text-white leading-none">SwissLedger™</h3>
                  <p className="text-[8px] text-slate-400 font-mono tracking-widest uppercase mt-1">Staff directory registry</p>
                </div>

                <nav className="space-y-2.5 text-left">
                  {[
                    { id: 'dashboard', label: 'Dashboard Overview', desc: 'Analytical visual metrics & alerts', icon: LayoutDashboard, permitted: hasPermission(currentUser.userType, 'viewDashboard') },
                    { id: 'staff', label: 'Staff Ledger', desc: 'Manage dossiers and documents', icon: Users, permitted: true },
                    { id: 'letter_gen', label: 'Intimation Letter', desc: 'Generate official IT replacements notification', icon: FileText, permitted: true },
                    { id: 'reports', label: 'Compliance Reports', desc: 'Checklists, file audits & sanction logs', icon: ClipboardList, permitted: true },
                    { id: 'db_ops', label: 'Database utilities', desc: 'Database backups, seeds and auditing', icon: Database, permitted: hasPermission(currentUser.userType, 'manageDbOps') },
                    { id: 'settings', label: 'System settings', desc: 'Configure company hierarchy & roles', icon: Settings, permitted: hasPermission(currentUser.userType, 'manageRegistry') || hasPermission(currentUser.userType, 'configUserRights') }
                  ]
                  .filter(tab => tab.permitted)
                  .map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id as any);
                          if (tab.id === 'staff') setStaffFilter(null);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition duration-205 cursor-pointer block ${
                          isActive 
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-700 border-emerald-500 text-white shadow-xl' 
                            : 'bg-slate-950/20 border-transparent text-slate-400 hover:text-white hover:bg-slate-805/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-5 h-5 flex-shrink-0" />
                          <div>
                            <div className="text-xs font-bold leading-tight">{tab.label}</div>
                            <div className="text-[9.5px] opacity-70 mt-0.5 font-normal leading-normal">{tab.desc}</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-850">
                <button
                  onClick={() => {
                    setMenuStyle('pill');
                    localStorage.setItem('swissledger_menu_style', 'pill');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white font-mono text-[9px] uppercase tracking-widest font-extrabold rounded-xl transition border-none"
                >
                  Return to Pill Menu
                </button>

                <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-2xl border border-slate-850">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-850 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-emerald-400 font-mono">
                      {currentUser.username[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[10px] font-extrabold text-slate-205">{currentUser.fullName}</div>
                      <div className="text-[8px] font-mono text-emerald-400 leading-none uppercase tracking-wider mt-0.5">{currentUser.userType}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentUser(null);
                      localStorage.removeItem('swissledger_current_session');
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-450 rounded-lg translate-x-1"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. MASTER GRID (WITH LEFT SIDEBAR ON DESKTOP UNDER LIST LAYOUT) */}
      <div className={`max-w-7xl mx-auto px-4 md:px-6 transition-all duration-300 ${menuStyle === 'list' ? 'flex flex-col lg:flex-row gap-6 mt-4 md:mt-6' : ''}`}>
             {/* DESKTOP LEFT SIDEBAR ON LIST NAVIGATION */}
        {menuStyle === 'list' && (
          <aside className="hidden lg:flex w-80 shrink-0 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex-col justify-between text-slate-205 h-[calc(100vh-4rem)] sticky top-8 shadow-2xl transition-all">
            <div className="space-y-8">
              {/* Branding Header Area */}
              <div>
                <span className="text-[8px] font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 px-2.5 py-0.5 rounded-full uppercase tracking-widest leading-none block w-fit mb-2">
                  System List Menu
                </span>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-tr from-emerald-500 to-emerald-700 text-white rounded-xl shadow-md">
                    <Building2 className="w-5 h-5 stroke-1.5" />
                  </div>
                  <div>
                    <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 leading-none">SwissLedger™</h1>
                    <p className="text-[8.5px] uppercase tracking-widest font-bold font-mono text-slate-400 mt-1">Staff directory registry</p>
                  </div>
                </div>
              </div>

              {/* Vertical List menu items */}
              <nav className="space-y-3">
                {[
                  { id: 'dashboard', label: 'Dashboard Overview', desc: 'Analytical visual stats & alerts', icon: LayoutDashboard, permitted: hasPermission(currentUser.userType, 'viewDashboard') },
                  { id: 'staff', label: 'Staff Ledger', desc: 'Manage profiles and records', icon: Users, permitted: true },
                  { id: 'letter_gen', label: 'Intimation Letter', desc: 'Generate official IT replacements notification', icon: FileText, permitted: true },
                  { id: 'reports', label: 'Compliance Reports', desc: 'Checklists, file audits & sanction logs', icon: ClipboardList, permitted: true },
                  { id: 'db_ops', label: 'Database utilities', desc: 'Database backups, seeds & wipes', icon: Database, permitted: hasPermission(currentUser.userType, 'manageDbOps') },
                  { id: 'settings', label: 'System setting parameters', desc: 'Configure designations & roles', icon: Settings, permitted: hasPermission(currentUser.userType, 'manageRegistry') || hasPermission(currentUser.userType, 'configUserRights') }
                ]
                .filter(tab => tab.permitted)
                .map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as any);
                        if (tab.id === 'staff') setStaffFilter(null);
                      }}
                      className={`w-full text-left p-4 rounded-2xl border transition duration-200 cursor-pointer block group ${
                        isActive 
                          ? 'bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 border-emerald-500 text-white shadow-xl shadow-emerald-650/20 scale-[1.02]' 
                          : 'bg-slate-950/20 border-slate-855/40 text-slate-400 hover:text-white hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 transition-transform ${isActive ? 'scale-110 text-white' : 'text-slate-400 group-hover:text-slate-205'}`} />
                        <div>
                          <div className={`text-xs font-extrabold ${isActive ? 'text-white' : 'text-slate-300'}`}>{tab.label}</div>
                          <div className={`text-[9.5px] mt-1 leading-normal font-normal ${isActive ? 'opacity-85 text-emerald-105' : 'text-slate-500 group-hover:text-slate-400'}`}>{tab.desc}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Switchers & Profile capsule */}
            <div className="space-y-4 pt-4 border-t border-slate-850 font-mono">
              <button
                onClick={() => {
                  setMenuStyle('pill');
                  localStorage.setItem('swissledger_menu_style', 'pill');
                }}
                className="w-full py-2.5 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white text-[9px] uppercase tracking-widest font-extrabold rounded-xl transition border border-slate-850 cursor-pointer"
              >
                Pill Menu View Mode
              </button>

              <div className="flex items-center justify-between bg-slate-950/40 p-3.5 rounded-2xl border border-slate-850/60 font-sans">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-850 border border-slate-700 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0 font-mono">
                    {currentUser.username[0].toUpperCase()}
                  </div>
                  <div className="text-left truncate max-w-[124px]">
                    <div className="text-xs font-extrabold text-slate-202 leading-tight">{currentUser.fullName}</div>
                    <div className="text-[8.5px] font-mono text-emerald-400 mt-1 leading-none uppercase font-black">{currentUser.userType} role</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setCurrentUser(null);
                    localStorage.removeItem('swissledger_current_session');
                  }}
                  className="p-1.5 text-slate-450 hover:text-rose-455 rounded-xl hover:bg-slate-850 transition cursor-pointer"
                  title="Logout Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* CORE ACTIVE PANEL WRAPPER AND MAIN ADMINISTRATIVE LAYOUT STAGE */}
        <main className={`flex-1 min-w-0 ${menuStyle === 'list' ? '' : 'mt-8'}`}>
          
          {/* Loading overlay indicator */}
          {loading && (
            <div className="py-24 text-center space-y-4">
              <RefreshCw className="w-8 h-8 text-[#1A1A1A]/40 animate-spin mx-auto stroke-1" />
              <p className="text-xs font-mono text-[#1A1A1A]/60">Retrieving secure Local ledger data...</p>
            </div>
          )}

          {/* Dashboard and Core Content Wrapper */}
          {!loading && (
            <div className="space-y-6">
              
              {/* Seeding Promotion Welcome Banner */}
              {seedBanner && (
                <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-850 text-white p-6 md:p-8 rounded-3xl border border-emerald-500/30 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-emerald-600/10 mb-2">

                  <div className="space-y-2 text-center md:text-left z-10">
                    <div className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold font-mono tracking-wider bg-white/10 text-emerald-300 border border-white/15 px-3 py-1 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5" /> SECURE SANDBOX LOCAL DB
                    </div>
                    <h3 className="text-xl md:text-2xl font-serif italic font-semibold leading-tight text-white">Your Local HR Database is Vacant</h3>
                    <p className="text-xs text-emerald-100/85 max-w-xl leading-relaxed">
                      This staff directory works completely offline in your browser sandboxed files. You can instantly populate it with mock employee profiles (Zain, Ayesha & Mahmood) including translation attributes and document attachments.
                    </p>
                  </div>

                  <div className="flex gap-3 shrink-0 z-10 font-mono">
                    <button
                      onClick={() => {
                        setShowAddForm(true);
                        setActiveTab('staff');
                        setStaffFilter(null);
                      }}
                      className="px-5 py-2.5 border border-white/20 hover:border-white hover:bg-white/10 text-white text-[10px] uppercase tracking-wider font-bold rounded-xl transition cursor-pointer"
                    >
                      Enter Manually
                    </button>
                    <button
                      onClick={handleAutoSeed}
                      className="flex items-center gap-1.5 px-6 py-2.5 bg-white hover:bg-slate-50 text-emerald-700 text-[10px] font-bold rounded-xl uppercase tracking-wider shadow-lg shadow-black/10 transition active:scale-95 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                      Load Demo Profiles
                    </button>
                  </div>
                </div>
              )}

              {/* Dynamic visual stage rendering */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  
                  {/* VIEW 1: Dashboard overview */}
                  {activeTab === 'dashboard' && currentUser && (
                    <Dashboard 
                      employees={employees} 
                      onNavigateToStaff={handleDashboardFilterNavigate}
                      currentUser={currentUser}
                    />
                  )}

                  {/* VIEW 2: Staff Ledger Page with Detail card and Forms */}
                  {activeTab === 'staff' && (
                    <div className="space-y-6">
                      
                      {/* Add/Edit wizard overlay */}
                      {showAddForm || editingEmployee ? (
                        <EmployeeForm
                          employeeToEdit={editingEmployee}
                          onSave={() => {
                            setShowAddForm(false);
                            setEditingEmployee(null);
                            fetchEmployees();
                          }}
                          onCancel={() => {
                            setShowAddForm(false);
                            setEditingEmployee(null);
                          }}
                        />
                      ) : selectedEmployee ? (
                        /* Detail view card panel */
                        <EmployeeDetail
                          employee={selectedEmployee}
                          onEdit={handleEditEmployeeClick}
                          onClose={() => setSelectedEmployee(null)}
                        />
                      ) : (
                        /* Master List Catalog grid */
                        <EmployeeList
                          employees={employees}
                          onSelectEmployee={setSelectedEmployee}
                          onEditEmployee={handleEditEmployeeClick}
                          onDeleteEmployee={handleDelete}
                          onAddEmployeeClick={handleAddNewEmployeeClick}
                          initialFilter={staffFilter}
                          onImportSuccess={fetchEmployees}
                        />
                      )}
                    </div>
                  )}

                  {/* VIEW 3: DB ops admin configurations */}
                  {activeTab === 'db_ops' && (
                    <DbOps 
                      onDatabaseChange={fetchEmployees}
                      totalEmployees={employees.length}
                    />
                  )}

                  {/* VIEW 4: System settings configuration (Designations, Areas, Departments) */}
                  {activeTab === 'settings' && (
                    <SettingsPanel currentUser={currentUser} />
                  )}

                  {/* VIEW 5: Intimation Letter Generator */}
                  {activeTab === 'letter_gen' && (
                    <IntimationLetterGenerator onSyncSuccess={fetchEmployees} />
                  )}

                  {/* VIEW 6: Compliance & Document Reports Dashboard */}
                  {activeTab === 'reports' && (
                    <ReportsDashboard employees={employees} />
                  )}

                </motion.div>
              </AnimatePresence>

            </div>
          )}

        </main>

      </div>

    </div>
  );
}
