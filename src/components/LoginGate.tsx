import { signInWithPopup } from 'firebase/auth';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { auth, googleProvider } from '../firebase';

export function LoginGate() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMessage('Jendela login Google ditutup sebelum selesai.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage('Popup diblokir oleh browser. Izinkan popup untuk situs ini lalu coba lagi.');
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMessage(
          `Domain (${window.location.hostname}) belum terdaftar di Firebase Authentication Authorized Domains.`
        );
      } else {
        setErrorMessage('Gagal masuk dengan akun Google. Silakan coba lagi.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Akses Terautentikasi</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">
            SiapSekolah NST
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Masuk menggunakan akun Google untuk mengelola data psikotes NST anak, menyimpan riwayat asesmen secara aman, dan mencetak laporan psikogram.
          </p>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-3 text-xs text-slate-500">
          <div className="flex justify-between">
            <span>Metode Instrumen</span>
            <span className="font-medium text-slate-700">Nijmeegse Schoolbekwaamheids Test</span>
          </div>
          <div className="flex justify-between">
            <span>Penyimpanan Data</span>
            <span className="font-medium text-slate-700">Privat per Akun Google</span>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 leading-relaxed">
            {errorMessage}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{isLoading ? 'Menghubungkan ke Google...' : 'Masuk dengan Google'}</span>
        </button>
      </div>
    </div>
  );
}
