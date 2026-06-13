import React, { useState, useEffect } from 'react';
import { Employee, Announcement, UserAccount } from '../types';
import { 
  Gift, Plus, Calendar, Megaphone, Trash2, CheckCircle2, 
  Send, Sparkles, Smile, MessageCircle, AlertCircle, Volume2, Globe, ShieldAlert,
  Cake, ChevronRight, X, Heart
} from 'lucide-react';

interface AnnouncementsBoardProps {
  employees: Employee[];
  currentUser: UserAccount;
}

// Initial default announcements
const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'SwissLedger V2 Security Protocols Live',
    content: 'All terminal access points have been upgraded with multi-role permissions (Admin, HR Analyst, and Sentry Gate views). Please verify your security question answer inside your profile directory parameters for account recovery.',
    category: 'important',
    date: '2026-06-12',
    author: 'Compliance Office'
  },
  {
    id: 'ann-2',
    title: 'Annual Performance Appraisal Cycle 2026',
    content: 'Departmental managers are advised to complete and sign staff dossiers and submit wage appraisal reviews before the closing week. Ensure correct basic salaries are registered.',
    category: 'info',
    date: '2026-06-10',
    author: 'Ayesha Mahmood (HR)'
  },
  {
    id: 'ann-3',
    title: 'Eid Holidays Schedule Compliance Notice',
    content: 'Gate access systems will be routed to Sentry Clear mode for the upcoming holidays. Standard shifts will resume immediately afterwards. Please coordinate with Sentry officers for gate clears.',
    category: 'celebration',
    date: '2026-06-08',
    author: 'Sentry Logistics'
  }
];

export default function AnnouncementsBoard({ employees, currentUser }: AnnouncementsBoardProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Custom Announcement Input State
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<'info' | 'important' | 'celebration' | 'critical'>('info');

  // Birthday Greeting Modal State
  const [selectedBirthdayEmp, setSelectedBirthdayEmp] = useState<Employee | null>(null);
  const [greetingText, setGreetingText] = useState('');
  const [cardTheme, setCardTheme] = useState<'gold' | 'neon' | 'sunset'>('gold');

  // Load announcements from localStorage
  useEffect(() => {
    const cached = localStorage.getItem('swissledger_announcements');
    if (cached) {
      try {
        setAnnouncements(JSON.parse(cached));
      } catch (e) {
        setAnnouncements(DEFAULT_ANNOUNCEMENTS);
      }
    } else {
      setAnnouncements(DEFAULT_ANNOUNCEMENTS);
      localStorage.setItem('swissledger_announcements', JSON.stringify(DEFAULT_ANNOUNCEMENTS));
    }
  }, []);

  const saveAnnouncementsToCache = (updated: Announcement[]) => {
    setAnnouncements(updated);
    localStorage.setItem('swissledger_announcements', JSON.stringify(updated));
  };

  // Birthdays parser
  const getBirthMonthAndDay = (dobStr?: string): { month: number; day: number } | null => {
    if (!dobStr) return null;
    const clean = dobStr.trim();
    const parts = clean.split(/[-/]/);
    if (parts.length === 3) {
      const p0 = parseInt(parts[0], 10);
      const p1 = parseInt(parts[1], 10);
      const p2 = parseInt(parts[2], 10);
      
      if (p0 > 1900) {
        // YYYY-MM-DD
        return { month: p1, day: p2 };
      } else if (p2 > 1900) {
        // DD-MM-YYYY or DD/MM/YYYY
        return { month: p1, day: p0 };
      }
    }
    
    const d = new Date(dobStr);
    if (!isNaN(d.getTime())) {
      return { month: d.getMonth() + 1, day: d.getDate() };
    }
    return null;
  };

  const today = new Date();
  const currentMonth = today.getMonth() + 1; // 1-12
  const currentDay = today.getDate(); // 1-31

  // Extract birthdays
  const { birthdaysToday, upcomingBirthdays } = React.useMemo(() => {
    const bToday: Employee[] = [];
    const bUpcoming: { emp: Employee; daysUntil: number; birthDay: number }[] = [];

    employees.forEach(emp => {
      const parsed = getBirthMonthAndDay(emp.dateOfBirth);
      if (!parsed) return;

      if (parsed.month === currentMonth) {
        if (parsed.day === currentDay) {
          bToday.push(emp);
        } else if (parsed.day > currentDay) {
          bUpcoming.push({
            emp,
            daysUntil: parsed.day - currentDay,
            birthDay: parsed.day
          });
        }
      } else if (parsed.month === (currentMonth % 12 + 1)) {
        // upcoming in next month
        bUpcoming.push({
          emp,
          daysUntil: parsed.day + (30 - currentDay), // approximate
          birthDay: parsed.day
        });
      }
    });

    return {
      birthdaysToday: bToday,
      upcomingBirthdays: bUpcoming.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 5)
    };
  }, [employees, currentMonth, currentDay]);

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    if (currentUser.userType !== 'admin' && currentUser.userType !== 'hr') {
      alert("Permission Repressed: Only Administrators and HR Officers are allowed to post bulletins.");
      return;
    }

    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      title: annTitle.trim(),
      content: annContent.trim(),
      category: annCategory,
      date: new Date().toISOString().split('T')[0],
      author: currentUser.fullName
    };

    const updated = [newAnn, ...announcements];
    saveAnnouncementsToCache(updated);
    
    setAnnTitle('');
    setAnnContent('');
    setSelectedBirthdayEmp(null);
    setShowAddModal(false);
    triggerToast("System broadcast initiated successfully!");
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (currentUser.userType !== 'admin' && currentUser.userType !== 'hr') {
      alert("Unauthorized: Only Admins can clean the announcement bulletin listing.");
      return;
    }
    const updated = announcements.filter(a => a.id !== id);
    saveAnnouncementsToCache(updated);
    triggerToast("Bulletin removed from public listing.");
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleOpenBirthdayModal = (emp: Employee) => {
    setSelectedBirthdayEmp(emp);
    setGreetingText(`Dear ${emp.firstName},\n\nWishing you a brilliant and happy birthday from the entire SwissLedger team! We sincerely appreciate your dedication to standard operations.`);
    setCardTheme('gold');
  };

  const handleSendWish = () => {
    if (!selectedBirthdayEmp) return;
    triggerToast(`Birthday greeting card successfully dispatched to ${selectedBirthdayEmp.firstName}!`);
    setSelectedBirthdayEmp(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="swiss-announcements-and-birthdays-board">
      
      {/* Toast Alert Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/20 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold animate-bounce">
          <div className="p-1 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>{toastMessage}</div>
        </div>
      )}

      {/* CORE BULLETIN ANNOUNCEMENTS COLUMN */}
      <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 md:p-8 space-y-6 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h3 className="font-serif italic font-bold text-lg text-slate-950 flex items-center gap-2.5">
              <Megaphone className="w-5 h-5 text-emerald-600" /> Administrative Announcements
            </h3>
            <p className="text-xs text-slate-500">Corporate notifications, policy revisions and compliance briefs.</p>
          </div>
          {(currentUser.userType === 'admin' || currentUser.userType === 'hr') && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-mono text-[9px] uppercase tracking-wider font-extrabold rounded-xl hover:opacity-95 flex items-center gap-1.5 transition active:scale-95 cursor-pointer border-none shadow-sm shadow-emerald-600/20"
            >
              <Plus className="w-3.5 h-3.5" /> Post Bulletin
            </button>
          )}
        </div>

        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {announcements.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-slate-100 rounded-2xl text-slate-400 flex flex-col items-center justify-center space-y-2">
              <Volume2 className="w-8 h-8 text-slate-300 animate-pulse" />
              <p className="text-xs font-mono">No announcements posted on the public ledger.</p>
            </div>
          ) : (
            announcements.map((ann) => {
              const catColor = 
                ann.category === 'critical' ? 'bg-rose-50 border-rose-100 text-rose-700' :
                ann.category === 'important' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                ann.category === 'celebration' ? 'bg-pink-50 border-pink-100 text-pink-700' :
                'bg-slate-50 border-slate-100 text-slate-650';

              return (
                <div key={ann.id} className="relative group p-5 bg-slate-50/50 hover:bg-[#FDFCFB]/50 transition-all rounded-2xl border border-slate-100/80">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[8.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${catColor}`}>
                          {ann.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {ann.date} • by {ann.author}
                        </span>
                      </div>
                      <h4 className="font-serif italic font-bold text-slate-950 text-sm group-hover:text-emerald-650 transition-colors">
                        {ann.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                        {ann.content}
                      </p>
                    </div>

                    {/* Admin delete option */}
                    {(currentUser.userType === 'admin' || currentUser.userType === 'hr') && (
                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer border-none shrink-0"
                        title="Delete announcement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* BIRTHDAYS CARD REMINDER COLUMN */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 space-y-6 shadow-[0_8px_30px_rgb(0,0,0,0.01)] flex flex-col justify-between">
        <div className="space-y-5">
          {/* Header */}
          <div className="space-y-1.5 border-b border-slate-100 pb-4">
            <h3 className="font-serif italic font-bold text-lg text-slate-950 flex items-center gap-2.5">
              <Gift className="w-5 h-5 text-pink-500" /> Birthday Reminders
            </h3>
            <p className="text-xs text-slate-500">Celebrate and send wishes to your active staff members.</p>
          </div>

          {/* Birthdays celebrating TODAY */}
          <div className="space-y-3">
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 font-mono block">Celebrating Today</span>
            
            {birthdaysToday.length === 0 ? (
              <div className="p-4 bg-amber-50/20 border border-amber-100/30 rounded-2xl text-center space-y-2">
                <Cake className="w-6 h-6 text-slate-350 mx-auto" />
                <p className="text-[11px] text-slate-500 font-medium">No system birthdays scheduled for today.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {birthdaysToday.map(emp => (
                  <div key={emp.id} className="bg-gradient-to-br from-pink-500/5 to-amber-500/5 rounded-2xl border border-pink-100 p-4 relative overflow-hidden group">
                    <div className="absolute right-3 top-3 text-pink-200 pointer-events-none">
                      <Sparkles className="w-12 h-12 stroke-[1.2] animate-pulse" />
                    </div>
                    <div className="relative z-10 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-xs ring-4 ring-pink-50">
                        {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] font-mono font-bold text-pink-600 uppercase tracking-widest bg-pink-50 px-2 py-0.5 rounded-full">
                          🍰 Happy Birthday!
                        </span>
                        <h4 className="font-serif italic font-bold text-sm text-slate-900 mt-1">
                          {emp.firstName} {emp.lastName}
                        </h4>
                        <p className="text-[10px] font-mono text-slate-500 uppercase">
                          {emp.position || 'Staff'} • {emp.department || 'Division'}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleOpenBirthdayModal(emp)}
                      className="w-full mt-4 py-2 bg-gradient-to-r from-pink-500 to-amber-550 hover:opacity-95 text-white text-[9.5px] uppercase font-mono font-extrabold tracking-widest rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 border-none shadow-xs shadow-pink-500/10 active:scale-95"
                    >
                      <Send className="w-3.5 h-3.5" /> Dispatch Wishes
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Birthdays This Month */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 font-mono block">Upcoming Birthdays</span>
            {upcomingBirthdays.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No remaining birthdays on this month's register.</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {upcomingBirthdays.map(({ emp, daysUntil, birthDay }) => (
                  <div key={emp.id} className="py-2.5 flex items-center justify-between text-xs group hover:bg-slate-50/50 px-2 rounded-xl transition duration-150">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-[10px] font-bold font-mono">
                        {emp.firstName[0]}
                      </div>
                      <div>
                        <h5 className="font-bold text-slate-800">{emp.firstName} {emp.lastName}</h5>
                        <p className="text-[9px] text-slate-400 font-mono">Day {birthDay} • {emp.position || 'Staff'}</p>
                      </div>
                    </div>
                    <span className="text-[9.5px] font-mono bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">
                      in {daysUntil} {daysUntil === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Fun Quote Footer */}
        <div className="bg-[#FAF9F6] p-4 rounded-2xl border border-slate-150 text-[10px] text-slate-450 leading-relaxed font-sans italic text-center font-semibold mt-4">
          "A business’s greatest asset isn’t ledger values, it’s the individuals on the files." — Happy operations tracking!
        </div>
      </div>

      {/* DETACHED BULLET POST MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden p-6 text-white space-y-5">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-850">
              <span className="flex items-center gap-2 text-emerald-400">
                <Megaphone className="w-5 h-5" />
                <h3 className="font-serif italic font-bold text-base">Issue Global Ledger Bulletin</h3>
              </span>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-500 hover:text-slate-305 p-1 rounded-full hover:bg-slate-850 transition cursor-pointer border-none bg-transparent text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddAnnouncement} className="space-y-4">
              
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">bulletin header title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mandatory Compliance Audit 2026"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">bulletin category flag</label>
                <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-850 font-mono text-[9px] font-extrabold uppercase tracking-wide">
                  {(['info', 'important', 'celebration', 'critical'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAnnCategory(cat)}
                      className={`py-2 rounded-lg transition-all cursor-pointer ${
                        annCategory === cat 
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md' 
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">bulletin message content</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Draft system operational updates or seasonal reminders for all ledger users..."
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none resize-none font-sans"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 bg-slate-805 hover:bg-slate-750 text-slate-300 font-bold font-mono text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer border-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-650 text-white font-bold font-mono text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer hover:shadow-lg border-none"
                >
                  Broadcast Bulletin
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DETACHED BIRTHDAY CARD COMPOSER MODAL */}
      {selectedBirthdayEmp && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full overflow-hidden text-white space-y-5">
            
            {/* Card Header Illustration styled beautifully */}
            <div className={`p-6 text-center space-y-2 relative overflow-hidden ${
              cardTheme === 'gold' ? 'bg-gradient-to-br from-amber-500 via-amber-605 to-yellow-650' :
              cardTheme === 'neon' ? 'bg-gradient-to-br from-fuchsia-600 via-pink-600 to-purple-700' :
              'bg-gradient-to-br from-rose-500 via-pink-500 to-orange-500'
            }`}>
              <div className="absolute inset-0 bg-black/10 mix-blend-overlay pointer-events-none" />
              <button
                onClick={() => setSelectedBirthdayEmp(null)}
                className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition border-none bg-transparent text-lg"
              >
                &times;
              </button>
              
              <div className="w-12 h-12 bg-white/15 backdrop-blur-md text-white rounded-full flex items-center justify-center mx-auto text-xl shadow-lg animate-bounce">
                🍰
              </div>
              
              <h3 className="font-serif italic font-bold text-lg text-white">
                Dispatch Birthday wishing card
              </h3>
              <p className="text-[10px] text-white/80 font-mono uppercase tracking-widest font-black">
                FOR {selectedBirthdayEmp.firstName} {selectedBirthdayEmp.lastName}
              </p>
            </div>

            <div className="p-6 pt-1 space-y-4">
              
              {/* Select Theme */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">select card visual flavor</label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-850 font-mono text-[9px] font-bold uppercase tracking-wide">
                  <button
                    type="button"
                    onClick={() => setCardTheme('gold')}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer ${cardTheme === 'gold' ? 'bg-amber-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-white'}`}
                  >
                    Lux Gold
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardTheme('neon')}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer ${cardTheme === 'neon' ? 'bg-fuchsia-600 text-white font-black shadow-md' : 'text-slate-400 hover:text-white'}`}
                  >
                    Neon Pulse
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardTheme('sunset')}
                    className={`py-1.5 rounded-lg transition-all cursor-pointer ${cardTheme === 'sunset' ? 'bg-rose-500 text-white font-black shadow-md' : 'text-slate-400 hover:text-white'}`}
                  >
                    Sunset Warmth
                  </button>
                </div>
              </div>

              {/* Message text */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider font-semibold">custom personal greeting</label>
                <textarea
                  rows={4}
                  value={greetingText}
                  onChange={(e) => setGreetingText(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-emerald-500 focus:outline-none resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Live Preview Card mockup inside composer */}
              <div className="bg-slate-950/70 p-4.5 rounded-2xl border border-slate-850 space-y-2">
                <div className="flex justify-between items-center text-[8px] font-mono text-slate-450 uppercase tracking-widest mb-1.5">
                  <span>Dossier Card live preview</span>
                  <Heart className="w-3 h-3 text-pink-500 fill-pink-500" />
                </div>
                <div className={`p-4 rounded-xl border border-white/5 space-y-2 relative overflow-hidden shadow-md text-xs font-serif ${
                  cardTheme === 'gold' ? 'bg-gradient-to-br from-amber-950/40 to-yellow-950/10 border-amber-900/40 text-amber-100' :
                  cardTheme === 'neon' ? 'bg-gradient-to-br from-fuchsia-950/40 to-pink-950/10 border-fuchsia-900/40 text-fuchsia-100' :
                  'bg-gradient-to-br from-rose-950/40 to-orange-950/10 border-rose-900/40 text-rose-100'
                }`}>
                  <div className="font-bold italic text-sm">Dear {selectedBirthdayEmp.firstName},</div>
                  <p className="font-sans text-[11px] leading-relaxed opacity-90 italic">
                    {greetingText}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-right text-white/50 pt-2 border-t border-white/5">
                    — From SwissLedger Systems &amp; {currentUser.fullName}
                  </p>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedBirthdayEmp(null)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold font-mono text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer border-none"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendWish}
                  className={`flex-1 py-2.5 text-white font-bold font-mono text-[10px] uppercase tracking-wider rounded-xl transition cursor-pointer hover:shadow-lg border-none flex items-center justify-center gap-1.5 ${
                    cardTheme === 'gold' ? 'bg-amber-600 shadow-amber-600/10' :
                    cardTheme === 'neon' ? 'bg-fuchsia-600 shadow-fuchsia-600/10' :
                    'bg-rose-500 shadow-rose-500/10'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" /> Dispatch Wishes
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
