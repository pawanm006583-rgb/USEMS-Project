import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const expired = searchParams.get('expired') === 'true';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      addToast(`Welcome back, ${user.name}`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'coordinator') navigate('/coordinator');
      else navigate('/student');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-[#111114] border border-zinc-800 p-7 sm:p-9 relative">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#A3E635]" />
          <div className="mb-7">
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A3E635]">
              USEMS Athletics Portal
            </span>
            <h1 className="font-display text-3xl font-extrabold uppercase text-[#FAFAFA] mt-1">
              Portal Sign In
            </h1>
            <p className="text-xs text-zinc-400 mt-1.5">
              Sign in with your university email to access your athlete, coordinator, or admin dashboard.
            </p>
          </div>

          {expired && (
            <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Your session expired. Please sign in again.</span>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                University Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@usems.edu"
                className="w-full px-3.5 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-[#FAFAFA] placeholder-zinc-600 focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-[#FAFAFA] placeholder-zinc-600 focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 bg-[#A3E635] hover:bg-[#BEF264] disabled:opacity-50 text-[#09090B] text-xs font-extrabold uppercase tracking-[0.16em] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="text-xs text-zinc-400 text-center mt-6 pt-5 border-t border-zinc-800">
            New student athlete?{' '}
            <Link to="/register" className="text-[#A3E635] hover:underline font-semibold">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
