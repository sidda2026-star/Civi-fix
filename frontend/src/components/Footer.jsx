import React from 'react';
import { Shield, Sparkles, Heart, Terminal, RefreshCw } from 'lucide-react';
import { adminApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';

export const Footer = () => {
  const { showToast } = useNotification();

  const handleResetData = async () => {
    try {
      await adminApi.seedData(true);
      showToast('Sample demo dataset reloaded successfully!', 'success');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (e) {
      showToast('Failed to reset demo data: ' + e.message, 'error');
    }
  };

  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 py-10 mt-auto text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white tracking-wide text-sm font-outfit">
                CIVIC<span className="text-teal-400">FIX</span>
              </div>
              <p className="text-xs text-slate-500">AI-Powered Local Civic Issue Reporting & Resolution</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Groq LLaMA 3.3 + Deterministic Fallback</span>
            </div>
            
            <button
              onClick={handleResetData}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/30 transition-colors cursor-pointer"
              title="Reset and reload 10+ synthetic civic grievance reports"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Demo Data</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1">
            <span>Built for Hackathon Demo</span>
            <span className="text-teal-500">•</span>
            <span>Zero-Fail Resilience</span>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
