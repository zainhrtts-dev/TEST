/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Employee, HRMSStats, UserAccount } from '../types';
import { Users, ShieldCheck, CreditCard, Building2, MapPin, Landmark, Award, AlertTriangle, ShieldAlert, ArrowRight } from 'lucide-react';
import AnnouncementsBoard from './AnnouncementsBoard';

interface DashboardProps {
  employees: Employee[];
  onNavigateToStaff: (filterType?: string, filterValue?: string) => void;
  currentUser: UserAccount;
}

export default function Dashboard({ employees, onNavigateToStaff, currentUser }: DashboardProps) {
  // Compute Stats Dynamically
  const stats = React.useMemo<HRMSStats>(() => {
    const total = employees.length;
    const active = employees.filter(e => e.appStatus === 'Active').length;
    const onLeave = employees.filter(e => e.appStatus === 'On Leave' || e.appStatus === 'Leave').length;
    const terminated = employees.filter(e => e.appStatus === 'Terminated' || e.appStatus === 'Inactive').length;
    
    const genders = { male: 0, female: 0, others: 0 };
    const departments: Record<string, number> = {};
    let urban = 0;
    let rural = 0;
    let policeVerified = 0;
    let ssCardCount = 0;

    employees.forEach(e => {
      // Gender
      const g = (e.gender || '').toLowerCase();
      if (g === 'male') genders.male++;
      else if (g === 'female') genders.female++;
      else genders.others++;

      // Department
      const dept = e.department || 'Unassigned';
      departments[dept] = (departments[dept] || 0) + 1;

      // Urban/Rural
      const ur = (e.typeUrbanRural || '').toLowerCase();
      if (ur === 'urban') urban++;
      else if (ur === 'rural') rural++;

      // Police Verification
      const pv = (e.policeVerification || '').toLowerCase();
      if (pv.includes('clear') || pv.includes('verified') || pv.includes('yes') || pv.includes('ok')) {
        policeVerified++;
      }

      // SS Card Status
      const ss = (e.ssCardStatus || '').toLowerCase();
      if (ss === 'registered' || ss === 'yes' || ss === 'issued') {
        ssCardCount++;
      }
    });

    return {
      totalStaff: total,
      activeStaff: active,
      onLeaveStaff: onLeave,
      terminatedStaff: terminated,
      genderStats: genders,
      departmentStats: departments,
      urbanRuralStats: { urban, rural },
      policeVerifiedCount: policeVerified,
      ssCardRegisteredCount: ssCardCount
    };
  }, [employees]);

  // Compute compliance alerts based on CNIC Expiration Date
  const complianceAlerts = React.useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const parseExpDate = (dateStr?: string): Date | null => {
      if (!dateStr) return null;
      const clean = dateStr.trim();
      if (!clean) return null;
      const d = new Date(clean);
      if (!isNaN(d.getTime())) return d;
      
      const parts = clean.split(/[-/]/);
      if (parts.length === 3) {
        const p0 = parseInt(parts[0], 10);
        const p1 = parseInt(parts[1], 10);
        const p2 = parseInt(parts[2], 10);
        if (p2 > 1000 && p1 >= 1 && p1 <= 12 && p0 >= 1 && p0 <= 31) {
          const checkD = new Date(p2, p1 - 1, p0);
          if (!isNaN(checkD.getTime())) return checkD;
        }
      }
      return null;
    };

    return employees
      .filter(e => e.appStatus !== 'Terminated' && e.appStatus !== 'Inactive')
      .map(emp => {
        const expiryDate = parseExpDate(emp.cnicExpDate);
        if (!expiryDate) return null;

        const diffTime = expiryDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return { emp, expiryDate, diffDays };
      })
      .filter((item): item is { emp: Employee; expiryDate: Date; diffDays: number } => {
        if (!item) return false;
        return item.diffDays <= 30; // already expired or expiring in the next 30 days
      })
      .sort((a, b) => a.diffDays - b.diffDays);
  }, [employees]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Employees */}
        <div 
          onClick={() => onNavigateToStaff()}
          className="bg-white p-6 rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] cursor-pointer hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-50 rounded-full blur-3xl -mr-6 -mt-6 transition-all duration-300 group-hover:bg-emerald-100/50" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <span className="text-[9px] uppercase tracking-widest font-extrabold text-slate-400 font-mono block">Total Workforce</span>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2">{stats.totalStaff}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white shadow-xs">
              <Users className="w-5 h-5 stroke-2" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 relative z-10">
            <span className="font-bold text-slate-800 font-mono bg-emerald-500/10 text-emerald-700 px-2.5 py-0.5 rounded-full">{stats.activeStaff} Active</span>
            <span>•</span>
            <span className="font-bold text-amber-700 font-mono bg-amber-500/10 px-2.5 py-0.5 rounded-full">{stats.onLeaveStaff} On Leave</span>
          </div>
        </div>

        {/* Police Verified Card */}
        <div 
          onClick={() => onNavigateToStaff('police', 'verified')}
          className="bg-white p-6 rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] cursor-pointer hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-50 rounded-full blur-3xl -mr-6 -mt-6 transition-all duration-300 group-hover:bg-emerald-100/50" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <span className="text-[9px] uppercase tracking-widest font-extrabold text-slate-400 font-mono block">Police Checked</span>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2">
                {stats.totalStaff > 0 ? `${Math.round((stats.policeVerifiedCount / stats.totalStaff) * 100)}%` : '0%'}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white shadow-xs">
              <ShieldCheck className="w-5 h-5 stroke-2" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500 relative z-10">
            <span className="font-mono">{stats.policeVerifiedCount} of {stats.totalStaff} Verified</span>
            {stats.totalStaff - stats.policeVerifiedCount > 0 && (
              <span className="text-rose-600 font-mono font-bold flex items-center gap-1 bg-rose-50 px-2.5 py-0.5 rounded-full">
                <AlertTriangle className="w-3.5 h-3.5" /> {stats.totalStaff - stats.policeVerifiedCount} Unverified
              </span>
            )}
          </div>
        </div>

        {/* Social Security Coverage */}
        <div 
          onClick={() => onNavigateToStaff('ssCard', 'registered')}
          className="bg-white p-6 rounded-3xl border border-teal-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] cursor-pointer hover:border-teal-500 hover:shadow-lg hover:shadow-teal-500/5 transition-all duration-300 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 h-24 w-24 bg-teal-50 rounded-full blur-3xl -mr-6 -mt-6 transition-all duration-300 group-hover:bg-teal-100/50" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <span className="text-[9px] uppercase tracking-widest font-extrabold text-slate-400 font-mono block">SS Coverage</span>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2">
                {stats.totalStaff > 0 ? `${Math.round((stats.ssCardRegisteredCount / stats.totalStaff) * 100)}%` : '0%'}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white shadow-xs">
              <CreditCard className="w-5 h-5 stroke-2" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 relative z-10">
            <span className="font-bold text-teal-700 font-mono bg-teal-50 px-2.5 py-0.5 rounded-full">{stats.ssCardRegisteredCount} Registered</span> to protection
          </div>
        </div>

        {/* Demographics Area Type */}
        <div className="bg-white p-6 rounded-3xl border border-amber-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] transition-all duration-300 group relative overflow-hidden hover:border-amber-500">
          <div className="absolute top-0 right-0 h-24 w-24 bg-amber-50 rounded-full blur-3xl -mr-6 -mt-6" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <span className="text-[9px] uppercase tracking-widest font-extrabold text-slate-400 font-mono block">Geographics</span>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-2">
                {stats.urbanRuralStats.urban}:{stats.urbanRuralStats.rural}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-xs">
              <MapPin className="w-5 h-5 stroke-2" />
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 flex justify-between items-center relative z-10">
            <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">Urban: {stats.urbanRuralStats.urban}</span>
            <span className="text-slate-300">|</span>
            <span className="bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-full">Rural: {stats.urbanRuralStats.rural}</span>
          </div>
        </div>
      </div>

      {/* Corporate Bulletins & Birthday Reminders Section */}
      <AnnouncementsBoard employees={employees} currentUser={currentUser} />

      {/* CNIC Compliance Alerts Widget Section */}
      <div className="bg-white rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-6 md:p-8 space-y-5" id="hrms-compliance-alerts">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h3 className="font-serif italic font-bold text-lg text-slate-950 flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-600" /> Compliance Alerts
            </h3>
            <p className="text-xs text-slate-500">
              Identity credentials (CNIC Expiry) expired or expiring within the next 30 days. Action required for payroll processing.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[9px] bg-red-500/10 text-red-600 border border-red-200/50 font-mono px-3 py-1 rounded-full font-extrabold uppercase tracking-wider">
              {complianceAlerts.length} Action Items
            </span>
          </div>
        </div>

        {complianceAlerts.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-emerald-200 bg-emerald-50/10 rounded-2xl flex flex-col items-center justify-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-serif italic text-sm font-semibold text-emerald-800">Roster Fully Compliant</h4>
            <p className="text-xs text-slate-550 max-w-md">
              All active staff members hold verified, currently active CNIC credentials. No expirations scheduled inside the next 30 days.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[380px] overflow-y-auto pr-1">
            {complianceAlerts.map(({ emp, expiryDate, diffDays }) => {
              const isExpired = diffDays < 0;
              const isHighlyUrgent = diffDays >= 0 && diffDays <= 7;
              
              let itemBadgeClass = '';
              let itemBorderClass = '';
              let badgeText = '';

              if (isExpired) {
                itemBadgeClass = 'bg-rose-50 text-rose-800 border-rose-200';
                itemBorderClass = 'border-rose-200 bg-rose-50/10 hover:bg-rose-50/20';
                badgeText = `Expired ${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? 'day' : 'days'} ago`;
              } else if (isHighlyUrgent) {
                itemBadgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
                itemBorderClass = 'border-amber-200 bg-amber-50/10 hover:bg-amber-50/25';
                badgeText = `Expires in ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
              } else {
                itemBadgeClass = 'bg-yellow-50 text-yellow-800 border-yellow-200';
                itemBorderClass = 'border-slate-100 hover:border-emerald-150 bg-slate-50/10 hover:bg-emerald-50/5';
                badgeText = `Expires in ${diffDays} days`;
              }

              // Format date nicely
              const formattedDate = expiryDate.toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              });

              return (
                <div 
                  key={emp.id}
                  onClick={() => onNavigateToStaff('search', emp.employeeId)}
                  className={`p-4 rounded-2xl border transition-all text-xs flex flex-col justify-between space-y-4 cursor-pointer hover:shadow-xs group hover:scale-[1.01] ${itemBorderClass}`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <h4 className="font-serif italic font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {emp.firstName} {emp.lastName}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400 block uppercase mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis max-w-[170px]">
                          ID: {emp.employeeId} • {emp.position || 'Staff Member'}
                        </span>
                      </div>
                      <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${itemBadgeClass} shrink-0`}>
                        {badgeText}
                      </span>
                    </div>

                    <div className="space-y-1.5 py-1 text-[11px] text-slate-600 font-mono border-t border-b border-slate-100 my-1">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-sans text-[10px]">CNIC No:</span>
                        <span className="font-bold text-slate-800">{emp.cnic || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-sans text-[10px]">Exp Date:</span>
                        <span className={`font-bold ${isExpired ? 'text-rose-600' : 'text-slate-800'}`}>{formattedDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-sans text-[10px]">Division:</span>
                        <span className="text-slate-600 truncate max-w-[140px]">{emp.department || 'Unassigned'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[9px] font-mono uppercase tracking-wider text-slate-400 group-hover:text-emerald-700 transition-colors">
                    <span>Open Staff Folder</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-500 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Charts & Breakdown Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Department Breakdowns (SVG Bar chart style) */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-serif italic font-bold text-lg text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" /> Department Distribution
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Staff breakdown per organizational division.</p>
            </div>
          </div>

          <div className="space-y-4">
            {Object.keys(stats.departmentStats).length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-2xl bg-slate-50 text-slate-400">
                <Building2 className="w-8 h-8 mb-2 stroke-1 animate-pulse" />
                <span className="text-xs font-mono">No staff records available for departments.</span>
              </div>
            ) : (
              (Object.entries(stats.departmentStats) as [string, number][])
                .sort((a, b) => b[1] - a[1]) // Sort largest first
                .map(([dept, count]) => {
                  const percentage = stats.totalStaff > 0 ? (count / stats.totalStaff) * 100 : 0;
                  return (
                    <div 
                      key={dept} 
                      onClick={() => onNavigateToStaff('department', dept)}
                      className="group cursor-pointer p-3 rounded-2xl hover:bg-slate-50 transition-all duration-200 border border-transparent hover:border-slate-100"
                    >
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-2">
                        <span className="group-hover:text-emerald-600 font-bold font-serif italic transition-colors text-slate-900">{dept}</span>
                        <span className="font-mono text-slate-400 group-hover:text-emerald-600 transition-colors font-bold">{count} Staff • {Math.round(percentage)}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-emerald-450 via-emerald-650 to-teal-500 rounded-full transition-all duration-550"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Gender & Demographic Breakdown (Circular Ring Visualizer) */}
        <div className="bg-white p-8 rounded-3xl border border-emerald-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <h3 className="font-serif italic font-bold text-lg text-slate-900 flex items-center gap-2 mb-1">
              <Landmark className="w-5 h-5 text-emerald-600" /> Staff Demographics
            </h3>
            <p className="text-xs text-slate-500 mb-6">Gender structure and regional profile types.</p>
          </div>

          {/* Gender Rings Diagram */}
          <div className="flex flex-col items-center py-2">
            {stats.totalStaff === 0 ? (
              <div className="h-36 w-36 rounded-full border border-dashed border-slate-200 flex items-center justify-center bg-slate-50 text-slate-400">
                <span className="text-xs font-mono">No data</span>
              </div>
            ) : (
              <div className="relative w-40 h-40 flex items-center justify-center">
                {/* SVG Donut Chart with bespoke elite colors (Deep Indigo, Vibrant Rose, and Soft Teal) */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Circle */}
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#F1F5F9" strokeWidth="10" />
                  
                  {/* Dynamic Angles calculation */}
                  {(() => {
                    const totalG = stats.genderStats.male + stats.genderStats.female + stats.genderStats.others;
                    const malePct = totalG > 0 ? (stats.genderStats.male / totalG) * 100 : 0;
                    const femalePct = totalG > 0 ? (stats.genderStats.female / totalG) * 100 : 0;
                    const othersPct = totalG > 0 ? (stats.genderStats.others / totalG) * 100 : 0;
                    
                    const r = 40;
                    const circ = 2 * Math.PI * r; // ~251.2
                    
                    const maleStrokeDash = circ * (malePct / 100);
                    const femaleStrokeDash = circ * (femalePct / 100);
                    const othersStrokeDash = circ * (othersPct / 100);
                    
                    let offset = 0;
                    const maleOffset = offset;
                    offset += maleStrokeDash;
                    const femaleOffset = offset;
                    offset += femaleStrokeDash;
                    const othersOffset = offset;

                    return (
                      <>
                        {/* Male - emerald */}
                        {malePct > 0 && (
                          <circle 
                            cx="50" cy="50" r={r} 
                             fill="transparent" 
                            stroke="#047857" 
                            strokeWidth="10" 
                            strokeDasharray={`${maleStrokeDash} ${circ}`}
                            strokeDashoffset={-maleOffset}
                            strokeLinecap="round"
                          />
                        )}
                        {/* Female - glamorous vibrant rose pink */}
                        {femalePct > 0 && (
                          <circle 
                            cx="50" cy="50" r={r} 
                            fill="transparent" 
                            stroke="#14B8A6" 
                            strokeWidth="10" 
                            strokeDasharray={`${femaleStrokeDash} ${circ}`}
                            strokeDashoffset={-femaleOffset}
                            strokeLinecap="round"
                          />
                        )}
                        {/* Others - light cyan / emerald */}
                        {othersPct > 0 && (
                          <circle 
                            cx="50" cy="50" r={r} 
                            fill="transparent" 
                            stroke="#84CC16" 
                            strokeWidth="10" 
                            strokeDasharray={`${othersStrokeDash} ${circ}`}
                            strokeDashoffset={-othersOffset}
                            strokeLinecap="round"
                          />
                        )}
                      </>
                    );
                  })()}
                </svg>
                {/* Stats in middle of ring */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-full m-3.5 border border-slate-100 shadow-xs">
                  <span className="text-2xl font-serif font-extrabold text-slate-900 tracking-tight">{stats.totalStaff}</span>
                  <span className="text-[8px] text-slate-450 font-mono uppercase tracking-widest">Workforce</span>
                </div>
              </div>
            )}

            {/* Legend indicators */}
            <div className="grid grid-cols-3 gap-2 mt-6 w-full text-center">
              <div 
                onClick={() => onNavigateToStaff('gender', 'Male')}
                className="p-2 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="text-[9px] text-slate-400 font-mono uppercase tracking-wider group-hover:text-slate-600">Male</div>
                <div className="text-lg font-serif font-bold text-emerald-700 mt-0.5">{stats.genderStats.male}</div>
              </div>
              <div 
                onClick={() => onNavigateToStaff('gender', 'Female')}
                className="p-2 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="text-[9px] text-slate-400 font-mono uppercase tracking-wider group-hover:text-slate-600">Female</div>
                <div className="text-lg font-serif font-bold text-teal-600 mt-0.5">{stats.genderStats.female}</div>
              </div>
              <div 
                onClick={() => onNavigateToStaff('gender', 'Others')}
                className="p-2 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="text-[9px] text-slate-400 font-mono uppercase tracking-wider group-hover:text-slate-600">Others</div>
                <div className="text-lg font-serif font-bold text-lime-600 mt-0.5">{stats.genderStats.others}</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Warnings & HR Notices Alerts banner */}
      <div className="bg-amber-500/5 border border-amber-500/15 p-6 rounded-3xl flex flex-col md:flex-row items-start gap-4">
        <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl shrink-0">
          <AlertTriangle className="w-5 h-5 stroke-2" />
        </div>
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 font-mono">Active HR Remarks & Penalties Compliance</h4>
          <p className="text-xs text-amber-700/90 leading-relaxed italic">
            {"Ensure warning tags and fine details are correctly linked to staff profiles. Staff with pending police verifications are highlighted under warning directories. For operations Assistant Managers and Heads, review respective branch codes and bank account numbers carefully before submitting rosters for payroll processing."}
          </p>
          <div className="flex gap-4 pt-1 text-xs font-mono">
            <span className="text-amber-800 font-bold text-[9px] uppercase tracking-wider bg-amber-500/10 px-2.5 py-0.5 rounded-full">
              Pending SS Registration: {employees.filter(e => e.ssCardStatus && (e.ssCardStatus.toLowerCase() === 'pending' || e.ssCardStatus.toLowerCase() === 'n/a')).length} Profiles Remaining
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
