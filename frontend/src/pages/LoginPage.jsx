import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Shield, 
  User, 
  Lock, 
  ArrowRight, 
  Sparkles, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loginAsResident, loginAsAdmin, loading } = useAuth();
  const { showToast } = useNotification();

  const [email, setEmail] = useState('resident@civicfix.demo');
  const [password, setPassword] = useState('resident123');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/resident');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  const handleQuickResident = () => {
    loginAsResident();
    showToast('Logged in as Resident (Demo)', 'success');
    navigate('/resident');
  };

  const handleQuickAdmin = () => {
    loginAsAdmin();
    showToast('Logged in as Civic Administrator (Demo)', 'success');
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-indigo-600 items-center justify-center shadow-lg shadow-teal-500/20 mb-2">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white font-outfit">Sign in to CivicFix</h2>
          <p className="text-xs text-slate-400">
            Access the municipal issue reporting and administrative triage portal.
          </p>
        </div>

        {/* 1-Click Fast Demo Logins Card */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-5 rounded-2xl border border-teal-500/30 shadow-xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hackathon 1-Click Demo Login</span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleQuickResident}
              className="py-2.5 px-3 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/40 text-teal-200 text-xs font-bold transition-all text-left flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full">
                <span>Resident</span>
                <User className="w-3.5 h-3.5 text-teal-400" />
              </div>
              <span className="text-[10px] text-slate-400 font-normal mt-1">resident@civicfix.demo</span>
            </button>

            <button
              type="button"
              onClick={handleQuickAdmin}
              className="py-2.5 px-3 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-200 text-xs font-bold transition-all text-left flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full">
                <span>Administrator</span>
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <span className="text-[10px] text-slate-400 font-normal mt-1">admin@civicfix.demo</span>
            </button>
          </div>
        </div>

        {/* Standard Login Form */}
        <div className="bg-slate-900/80 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-800 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 pl-9"
                  placeholder="name@example.com"
                />
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-800 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 pl-9"
                  placeholder="••••••••"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
