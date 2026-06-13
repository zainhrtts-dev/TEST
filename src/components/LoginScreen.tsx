import React, { useState } from 'react';
import { 
  ShieldCheck, Eye, EyeOff, Lock, User, HelpCircle, 
  ArrowRight, Key, Sparkles, Building2, RefreshCw, CheckCircle2 
} from 'lucide-react';
import { UserRole, UserAccount } from '../types';
import { getUserAccounts, saveUserAccounts } from '../utils/auth';

interface LoginScreenProps {
  onLoginSuccess: (user: UserAccount) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  
  // Forgot Password flow states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotUserSearch, setForgotUserSearch] = useState('');
  const [foundAccount, setFoundAccount] = useState<UserAccount | null>(null);
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoverySuccessMsg, setRecoverySuccessMsg] = useState('');
  const [recoveryError, setRecoveryError] = useState('');

  const accounts = getUserAccounts();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const targetUser = username.trim().toLowerCase();
    const match = accounts.find(acc => 
      (acc.username.toLowerCase() === targetUser || acc.email.toLowerCase() === targetUser) &&
      acc.userType === selectedRole
    );

    if (!match) {
      setError(`No registered ${selectedRole.toUpperCase()} account matches that credential combination.`);
      return;
    }

    if (match.passkey !== password) {
      setError("Mismatched security passkey code. Verification failed.");
      return;
    }

    // Success
    onLoginSuccess(match);
  };

  // Step 1: Find Account for Password Reset / Reveal
  const handleFindForgotAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    setRecoverySuccessMsg('');
    setFoundAccount(null);

    const query = forgotUserSearch.trim().toLowerCase();
    const match = accounts.find(acc => 
      acc.username.toLowerCase() === query || acc.email.toLowerCase() === query
    );

    if (!match) {
      setRecoveryError("Registry lookup matching username or email yielded 0 files.");
      return;
    }

    setFoundAccount(match);
  };

  // Step 2: Validate Security Answer and Reset Passkey
  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    setRecoverySuccessMsg('');

    if (!foundAccount) return;

    if (foundAccount.securityAnswer.toLowerCase().trim() !== recoveryAnswer.toLowerCase().trim()) {
      setRecoveryError("Incorrect response to security matching question administrative file.");
      return;
    }

    if (!newPassword.trim()) {
      setRecoveryError("New passkey cannot be empty.");
      return;
    }

    // Update account list
    const updatedAccounts = accounts.map(acc => {
      if (acc.username === foundAccount.username) {
        return { ...acc, passkey: newPassword.trim() };
      }
      return acc;
    });

    saveUserAccounts(updatedAccounts);
    setRecoverySuccessMsg(`Succesfully cleared! The password for "${foundAccount.username}" has been updated.`);
    setNewPassword('');
    setRecoveryAnswer('');
    
    // Auto populate login field
    setUsername(foundAccount.username);
    setSelectedRole(foundAccount.userType);
  };

  // Convenience quick-login helper
  const handleQuickLogin = (demoAcc: UserAccount) => {
    setSelectedRole(demoAcc.userType);
    setUsername(demoAcc.username);
    setPassword(demoAcc.passkey);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex shadow-inner relative justify-center items-center overflow-hidden py-12 px-4 selection:bg-emerald-600 selection:text-white" id="swiss-login-portal">
      
      {/* Background Graphic Accents */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-600 rounded-full blur-3xl opacity-20" />
        <div className="absolute top-1/2 -right-32 w-128 h-128 bg-teal-600 rounded-full blur-3xl opacity-15" />
      </div>

      <div className="max-w-md w-full relative z-10 flex flex-col space-y-6">
        
        {/* Logo and Greeting */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-tr from-emerald-500 via-emerald-650 to-teal-500 rounded-2xl shadow-xl shadow-emerald-505/10 mx-auto">
            <Building2 className="w-7 h-7 text-white stroke-1.8" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black tracking-tight text-white italic">SwissLedger&trade;</h1>
            <p className="text-[10px] font-mono tracking-[0.2em] uppercase font-bold text-slate-400 mt-1">Saga Sentry Identity Ledger &amp; HR Hub</p>
          </div>
        </div>

        {/* Central Sign In Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          
          {/* Header */}
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-sm font-bold text-slate-200 font-mono uppercase tracking-wider">Access Ledger Authentication</h2>
            <p className="text-xs text-slate-450 mt-1 leading-relaxed">Choose your structural authority level and enter system identifiers.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* User Type Segment */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-450 font-mono uppercase tracking-wider">structural user type</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-850">
                {(['admin', 'hr', 'sentry'] as UserRole[]).map(role => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`py-2 text-[10px] font-extrabold font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                      selectedRole === role 
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-650/40' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {role === 'admin' ? 'Admin' : role === 'hr' ? 'HR Analyst' : 'Sentry'}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="bg-rose-950/40 border border-rose-900/50 rounded-xl p-3 flex gap-2 text-rose-300 text-xs">
                <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Credentials Fields */}
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Staff Code or Identifier</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. admin or admin@swissledger.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Secret Security Passkey</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[9.5px] font-bold font-mono uppercase text-emerald-400 hover:text-emerald-355 transition-colors"
                  >
                    Forget Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Auth CTA */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-extrabold text-[10px] uppercase font-mono tracking-widest rounded-xl hover:shadow-lg hover:shadow-emerald-505/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 border-none"
            >
              Sign In to Registry Ledger
              <ArrowRight className="w-4 h-4" />
            </button>

          </form>

        </div>

        {/* Quick Demo Accounts Guide (Highly polished, no-compromise help module) */}
        <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4.5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <h4 className="text-[10px] font-bold font-mono tracking-widest uppercase text-slate-300">Quick Testing Accounts Ledger</h4>
          </div>
          <p className="text-[10.5px] text-slate-450 leading-relaxed font-sans">
            Use these preloaded mock profiles matching active Saga Ledger directories:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 font-mono">
            {accounts.map(acc => (
              <button
                key={acc.username}
                onClick={() => handleQuickLogin(acc)}
                className="p-2.5 text-left bg-slate-950/70 hover:bg-slate-950 hover:border-emerald-500/50 border border-slate-850 rounded-xl transition text-slate-300 text-[10px] cursor-pointer flex flex-col justify-between h-[85px]"
              >
                <div>
                  <span className="font-extrabold uppercase tracking-wide block block text-white text-[8px]" style={{ color: acc.userType === 'admin' ? '#F43F5E' : acc.userType === 'hr' ? '#10B981' : '#0D9488' }}>
                    {acc.userType === 'admin' ? 'Admin' : acc.userType === 'hr' ? 'HR Manager' : 'Sentry'}
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-400 mt-1 truncate w-full">{acc.username}</span>
                </div>
                <div className="text-[9px] bg-slate-900 border border-slate-850 px-1 py-0.5 rounded leading-none text-slate-400 truncate w-full">
                  Key: {acc.passkey}
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* DETACHED FORGOT PASSWORD & RECOVERY FLOW MODAL */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full overflow-hidden p-6 text-white space-y-5">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <span className="flex items-center gap-2 text-emerald-400">
                <Key className="w-5 h-5" />
                <h3 className="font-serif italic font-bold text-base">Passkey Retrieval Engine</h3>
              </span>
              <button
                onClick={() => {
                  setShowForgotModal(false);
                  setFoundAccount(null);
                  setRecoveryError('');
                  setRecoverySuccessMsg('');
                  setForgotUserSearch('');
                }}
                className="text-slate-500 hover:text-slate-300 p-1 rounded-full hover:bg-slate-850 transition cursor-pointer"
              >
                &times; Close
              </button>
            </div>

            {/* Error alerts inside modal */}
            {recoveryError && (
              <div className="bg-rose-950/40 border border-rose-900/60 p-3 rounded-xl text-rose-300 text-xs">
                {recoveryError}
              </div>
            )}

            {/* Success alert inside modal */}
            {recoverySuccessMsg && (
              <div className="bg-emerald-950/40 border border-emerald-900/60 p-3 rounded-xl text-emerald-300 text-xs flex gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>{recoverySuccessMsg}</div>
              </div>
            )}

            {!foundAccount ? (
              /* Step 1 Form */
              <form onSubmit={handleFindForgotAccount} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Search username or registered email</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. admin or sentry@swissledger.com"
                    value={forgotUserSearch}
                    onChange={(e) => setForgotUserSearch(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                  <p className="text-[9px] text-slate-450 leading-relaxed font-mono">Search cached user records directory files to present your custom credential challenge.</p>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-650 font-bold font-mono text-[10px] uppercase tracking-wider text-white rounded-xl shadow-md transition hover:opacity-95 active:scale-95 cursor-pointer border-none"
                >
                  Locate Ledger File
                </button>
              </form>
            ) : (
              /* Step 2 Challenge Form */
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-slate-400 space-y-1">
                  <span className="text-[8px] font-mono text-emerald-450 uppercase tracking-wider block">MATCHED ACC:</span>
                  <span className="font-bold text-slate-200 block text-xs">{foundAccount.fullName} ({foundAccount.username})</span>
                </div>

                <div className="space-y-1">
                  <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">administrative challenge question</span>
                  <p className="text-xs bg-slate-950 border border-slate-800 p-3 rounded-xl font-medium text-emerald-355 font-serif italic">
                    {foundAccount.securityQuestion}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">verify response answer</label>
                  <input
                    type="text"
                    required
                    placeholder="Type correct answer match..."
                    value={recoveryAnswer}
                    onChange={(e) => setRecoveryAnswer(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1 border-t border-slate-800 pt-3">
                  <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">assign new recovery passkey</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter new passkey code..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFoundAccount(null);
                      setRecoveryError('');
                      setRecoveryAnswer('');
                    }}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold font-mono text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer border-none"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-650 text-white font-bold font-mono text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer hover:shadow-lg border-none"
                  >
                    Verify &amp; Reset
                  </button>
                </div>
              </form>
            )}

            <div className="bg-slate-950 rounded-2xl p-3 border border-slate-850 text-[9px] text-slate-500 tracking-wide leading-relaxed font-mono">
              Saga Sentry System matching registry security. Administrators can restore backup passkeys directly using verified question counters.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
