import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  BookOpen,
  Calculator,
  ClipboardList,
  Eye,
  FileText,
  LogOut,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AssessmentWorkspace } from './components/AssessmentWorkspace';
import { DashboardView } from './components/DashboardView';
import { InteractiveVisualTest } from './components/InteractiveVisualTest';
import { LoginGate } from './components/LoginGate';
import { NormsGuideView } from './components/NormsGuideView';
import { ReportView } from './components/ReportView';
import { createEmptyScores, DEFAULT_INSTITUTION } from './data/nstData';
import { auth } from './firebase';
import {
  deleteUserAssessment,
  loadInstitutionSettings,
  loadUserAssessments,
  restoreSampleAssessments,
  saveInstitutionSettings,
  saveUserAssessment,
} from './services/nstFirestore';
import { InstitutionProfile, StudentAssessment, SubtestId } from './types/nst';

type ActiveView = 'dashboard' | 'assessment' | 'visual-test' | 'report' | 'norms';

function createBlankAssessment(): StudentAssessment {
  const today = new Date().toISOString().slice(0, 10);
  const sixYearsAgo = new Date();
  sixYearsAgo.setFullYear(sixYearsAgo.getFullYear() - 6);
  sixYearsAgo.setMonth(sixYearsAgo.getMonth() - 2);

  return {
    id: `nst-${Date.now()}`,
    studentName: '',
    gender: 'L',
    birthDate: sixYearsAgo.toISOString().slice(0, 10),
    testDate: today,
    schoolOrigin: '',
    targetSchool: '',
    parentName: '',
    scores: createEmptyScores(6),
    observations: {
      emosi: 3,
      sosial: 3,
      kemandirian: 3,
      instruksi: 3,
      tempo: 3,
    },
    examinerNotes: '',
    updatedAt: new Date().toISOString(),
  };
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [assessments, setAssessments] = useState<StudentAssessment[]>([]);
  const [institution, setInstitution] = useState<InstitutionProfile>(DEFAULT_INSTITUTION);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [draft, setDraft] = useState<StudentAssessment>(() => createBlankAssessment());
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const institutionSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setAssessments([]);
      return;
    }

    let cancelled = false;
    setIsDataLoading(true);
    setDataError(null);

    Promise.all([loadUserAssessments(user.uid), loadInstitutionSettings(user.uid)])
      .then(([loadedAssessments, loadedInstitution]) => {
        if (cancelled) return;
        setAssessments(loadedAssessments);
        setInstitution(loadedInstitution);
        if (loadedAssessments.length > 0) {
          setDraft(loadedAssessments[0]);
        } else {
          setDraft(createBlankAssessment());
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setDataError(err instanceof Error ? err.message : 'Gagal memuat data dari Firestore.');
      })
      .finally(() => {
        if (!cancelled) setIsDataLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Memeriksa sesi autentikasi...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginGate />;
  }

  if (dataError) {
    throw new Error(dataError);
  }

  const handleCreateNew = () => {
    setDraft(createBlankAssessment());
    setIsSavedSuccess(false);
    setActiveView('assessment');
    setMobileNavOpen(false);
  };

  const handleEditAssessment = (id: string) => {
    const found = assessments.find((a) => a.id === id);
    if (found) {
      setDraft(found);
      setIsSavedSuccess(false);
      setActiveView('assessment');
      setMobileNavOpen(false);
    }
  };

  const handleViewReport = (id: string) => {
    const found = assessments.find((a) => a.id === id);
    if (found) {
      setDraft(found);
      setActiveView('report');
      setMobileNavOpen(false);
    }
  };

  const handleDeleteAssessment = async (id: string) => {
    await deleteUserAssessment(user.uid, id);
    setAssessments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSaveDraft = async () => {
    const exists = assessments.some((a) => a.id === draft.id);
    const saved = await saveUserAssessment(user.uid, draft, exists);
    setDraft(saved);
    setAssessments((prev) => {
      if (exists) {
        return prev.map((a) => (a.id === saved.id ? saved : a));
      }
      return [saved, ...prev];
    });
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 2400);
  };

  const handleRestoreSamples = async () => {
    setIsDataLoading(true);
    try {
      const created = await restoreSampleAssessments(user.uid);
      setAssessments(created);
      if (created.length > 0) setDraft(created[0]);
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleUpdateInstitution = (updated: InstitutionProfile) => {
    setInstitution(updated);
    if (institutionSaveTimerRef.current) {
      window.clearTimeout(institutionSaveTimerRef.current);
    }
    institutionSaveTimerRef.current = window.setTimeout(() => {
      saveInstitutionSettings(user.uid, updated).catch((err) => {
        setDataError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
      });
    }, 1200);
  };

  const handleApplyVisualScore = (subtestId: SubtestId, score: number) => {
    const checklist = Array.from({ length: 8 }, (_, idx) => idx < score);
    setDraft((prev) => ({
      ...prev,
      scores: { ...prev.scores, [subtestId]: score },
      itemChecklists: { ...(prev.itemChecklists || {}), [subtestId]: checklist },
    }));
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const navItems: { id: ActiveView; label: string; icon: typeof ClipboardList }[] = [
    { id: 'dashboard', label: 'Daftar & Ringkasan', icon: ClipboardList },
    { id: 'assessment', label: 'Kalkulator & Input NST', icon: Calculator },
    { id: 'visual-test', label: 'Simulasi Tes Visual', icon: Eye },
    { id: 'report', label: 'Laporan Psikogram', icon: FileText },
    { id: 'norms', label: 'Norma & Panduan', icon: BookOpen },
  ];

  const viewTitles: Record<ActiveView, string> = {
    dashboard: 'Ringkasan Kelayakan & Daftar Peserta',
    assessment: 'Asesmen & Kalkulator Skor NST',
    'visual-test': 'Simulasi Tes Visual Interaktif',
    report: 'Laporan Hasil Pemeriksaan Psikologi',
    norms: 'Norma Usia & Panduan 10 Subtes NST',
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap"
          >
            SiapSekolah NST
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="text-xs space-y-0.5">
            <div className="font-medium text-slate-900 truncate">
              {user.displayName || 'Pengguna Terdaftar'}
            </div>
            <div className="text-slate-500 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold text-slate-900 font-display">
                SiapSekolah NST
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveView(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 space-y-2.5">
              <div className="text-xs text-slate-600 truncate">{user.email}</div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar Akun
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
              {viewTitles[activeView]}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Asesmen Baru
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isDataLoading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              Memuat data asesmen dari cloud...
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && (
                <DashboardView
                  assessments={assessments}
                  onCreateNew={handleCreateNew}
                  onEditAssessment={handleEditAssessment}
                  onViewReport={handleViewReport}
                  onDeleteAssessment={handleDeleteAssessment}
                  onRestoreSamples={handleRestoreSamples}
                />
              )}

              {activeView === 'assessment' && (
                <AssessmentWorkspace
                  draft={draft}
                  onChangeDraft={(updated) => {
                    setDraft(updated);
                    setIsSavedSuccess(false);
                  }}
                  onSaveDraft={handleSaveDraft}
                  onOpenReport={async () => {
                    await handleSaveDraft();
                    setActiveView('report');
                  }}
                  onOpenVisualTest={() => setActiveView('visual-test')}
                  isSavedSuccess={isSavedSuccess}
                />
              )}

              {activeView === 'visual-test' && (
                <InteractiveVisualTest
                  studentName={draft.studentName}
                  onApplyScore={handleApplyVisualScore}
                  onSwitchToAssessment={() => setActiveView('assessment')}
                />
              )}

              {activeView === 'report' && (
                <ReportView
                  assessment={draft}
                  institution={institution}
                  onUpdateInstitution={handleUpdateInstitution}
                  onBackToEdit={() => setActiveView('assessment')}
                />
              )}

              {activeView === 'norms' && <NormsGuideView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
