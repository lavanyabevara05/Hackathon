import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { forgotPasswordRequest } from '../services/authService';
import { BRAND } from '../utils/constants';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email or username and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(identifier.trim(), password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/volunteer/dashboard', { replace: true });
      }
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          'Unable to sign in. Please verify your credentials and ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) return;
    setForgotLoading(true);
    setForgotMsg('');
    try {
      const res = await forgotPasswordRequest(forgotIdentifier.trim());
      setForgotMsg(res.message);
    } catch {
      setForgotMsg('Could not submit request. Please contact your Admin coordinator directly.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="festival-pattern flex min-h-screen flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-deepteal-700 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Overview
          </Link>

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-saffron-200 bg-white shadow-sm">
            <img src={BRAND.logo} alt={BRAND.name} className="h-12 w-12" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-godavari-900 sm:text-3xl">
            {BRAND.name}
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-deepteal-700">
            {BRAND.subtitle}
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          {!forgotOpen ? (
            <>
              <div className="mb-5 space-y-1">
                <h2 className="text-lg font-extrabold text-stone-900">Staff &amp; Volunteer Login</h2>
                <p className="text-xs text-stone-500">
                  Authorized Admin &amp; Volunteer access. Accounts are provisioned by Administrators.
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-identifier" className="mb-1.5 block text-xs font-bold text-stone-700">
                    Email or Username
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                    <input
                      id="login-identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="admin or volunteer1"
                      autoComplete="username"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className="mb-1.5 block text-xs font-bold text-stone-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="input-field pl-10 pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-2 rounded-lg p-1.5 text-stone-500 hover:bg-sandstone-100"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotOpen(true);
                      setForgotMsg('');
                    }}
                    className="text-xs font-semibold text-deepteal-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-teal w-full py-3 text-sm"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-stone-900">Forgot Password</h2>
                <p className="mt-1 text-xs text-stone-500">
                  Enter your email or username. An administrator will receive your reset request and assist you.
                </p>
              </div>

              <input
                type="text"
                value={forgotIdentifier}
                onChange={(e) => setForgotIdentifier(e.target.value)}
                placeholder="Email or username"
                className="input-field"
              />

              {forgotMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{forgotMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="btn-outline px-4 py-2 text-xs"
                >
                  Back to Login
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading || !forgotIdentifier.trim()}
                  className="btn-saffron px-5 py-2 text-xs"
                >
                  {forgotLoading ? 'Sending...' : 'Request Reset'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
