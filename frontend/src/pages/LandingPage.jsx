import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Activity, 
  Users, 
  Building, 
  Camera, 
  Zap, 
  BarChart3,
  Layers,
  ChevronRight
} from 'lucide-react';
import { issueApi } from '../services/api';
import CivicMap from '../components/CivicMap';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { loginAsResident, loginAsAdmin } = useAuth();
  const [mapIssues, setMapIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMapData = async () => {
      try {
        const data = await issueApi.getMapPoints();
        setMapIssues(data);
      } catch (e) {
        console.warn('Could not load map preview data:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchMapData();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      
      {/* HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
        {/* Ambient Gradient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-teal-500/20 via-indigo-500/20 to-purple-500/10 blur-[100px] pointer-events-none -z-10"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold uppercase tracking-wider mb-6 animate-fadeIn">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Powered Local Civic Platform</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-outfit max-w-4xl mx-auto leading-tight sm:leading-none">
            Report. Track. <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-teal-200 to-indigo-400">Resolve.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
            An AI-powered platform that connects residents with local civic administration to identify, categorize, and resolve community issues faster.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/report"
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-slate-950 font-bold text-sm sm:text-base shadow-xl shadow-teal-500/25 hover:shadow-teal-500/40 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <span>Report an Issue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/map"
              className="px-7 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-100 font-semibold text-sm sm:text-base border border-slate-700 hover:border-slate-600 shadow-lg transition-all flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-teal-400" />
              <span>Explore Civic Map</span>
            </Link>
          </div>

          {/* Quick Demo Shortcuts Banner */}
          <div className="mt-10 max-w-xl mx-auto bg-slate-900/80 p-3 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-400 font-medium pl-2">Instant Demo Experience:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  loginAsResident();
                  navigate('/resident');
                }}
                className="px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 hover:bg-teal-500/30 border border-teal-500/30 font-semibold transition-colors"
              >
                Continue as Resident
              </button>
              <button
                onClick={() => {
                  loginAsAdmin();
                  navigate('/admin/dashboard');
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/30 font-semibold transition-colors"
              >
                Continue as Admin
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* THREE CORE FEATURE PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-outfit">
            Next-Generation Civic Infrastructure
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            Streamlining communication between active citizens and municipal response teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <div className="bg-slate-900/70 p-7 rounded-2xl border border-slate-800 hover:border-teal-500/40 transition-all shadow-xl group">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-5 group-hover:scale-110 transition-transform">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 font-outfit">Report Easily</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Snap a photograph, pick your exact location with high-precision GPS, and submit civic issues in under 30 seconds.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/70 p-7 rounded-2xl border border-slate-800 hover:border-indigo-500/40 transition-all shadow-xl group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-bl-full pointer-events-none"></div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-5 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 font-outfit">AI-Powered Understanding</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Groq LLaMA models classify problems, evaluate public risk factors, draft summaries, and route directly to the right municipal department.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/70 p-7 rounded-2xl border border-slate-800 hover:border-teal-500/40 transition-all shadow-xl group">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-5 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 font-outfit">Track Resolution</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Transparent, real-time lifecycle tracking. Receive instant notifications as municipal crews review, assign, and complete field work.
            </p>
          </div>

        </div>
      </section>

      {/* INTERACTIVE MAP PREVIEW SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900/80 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-teal-400 text-xs font-semibold uppercase tracking-wider mb-1">
                <MapPin className="w-4 h-4" />
                <span>Live Municipal Coverage</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-outfit">
                Interactive Civic Issue Map
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Explore real-time community grievances categorized and color-coded by severity across the city.
              </p>
            </div>

            <Link
              to="/map"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-teal-400 hover:text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 px-4 py-2 rounded-xl border border-teal-500/30 transition-colors self-start md:self-auto"
            >
              <span>Open Fullscreen Map</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="h-96 w-full rounded-2xl overflow-hidden">
            <CivicMap issues={mapIssues} height="100%" showFilters={false} />
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
