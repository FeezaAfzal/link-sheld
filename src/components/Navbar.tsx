import React from 'react';
import { Shield, QrCode, Globe, Clock, Info, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { SystemStatus } from '../types/security.ts';

export type ActiveTab = 'dashboard' | 'url_scanner' | 'qr_scanner' | 'results' | 'history' | 'about';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  hasActiveReport: boolean;
  historyCount: number;
  systemStatus: SystemStatus | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  hasActiveReport,
  historyCount,
  systemStatus,
}) => {
  const isAiActive = systemStatus?.engines?.geminiAiExplainer?.keyConfigured;
  const isThreatConfigured = systemStatus?.engines?.threatIntelligence?.keyConfigured;

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Project Branding */}
          <div 
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-600 p-[1.5px] shadow-lg shadow-teal-500/20 group-hover:shadow-teal-500/40 transition-all">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-teal-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-white tracking-tight">LinkShield<span className="text-teal-400">.AI</span></span>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-teal-950/80 text-teal-300 border border-teal-800/50">
                  BS CS InfoSec
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Smart Phishing &amp; QR Code Detector</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-slate-800 text-teal-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('url_scanner')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'url_scanner'
                  ? 'bg-slate-800 text-teal-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>URL Scanner</span>
            </button>

            <button
              onClick={() => setActiveTab('qr_scanner')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'qr_scanner'
                  ? 'bg-slate-800 text-teal-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>QR Scanner</span>
            </button>

            <button
              onClick={() => setActiveTab('results')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 relative ${
                activeTab === 'results'
                  ? 'bg-slate-800 text-teal-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Analysis Results</span>
              {hasActiveReport && (
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'history'
                  ? 'bg-slate-800 text-teal-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>History</span>
              {historyCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {historyCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('about')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1.5 ${
                activeTab === 'about'
                  ? 'bg-slate-800 text-teal-400 border border-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>About &amp; Viva Guide</span>
            </button>
          </nav>

          {/* Engine Status Indicators */}
          <div className="flex items-center space-x-2">
            {/* Gemini Status */}
            <div 
              title={isAiActive ? "Gemini 3.8 Flash AI explanations active" : "Gemini API key not configured; using heuristic fallback"}
              className={`hidden sm:flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-full border ${
                isAiActive 
                  ? 'bg-cyan-950/60 border-cyan-700/50 text-cyan-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span className="text-[11px] font-medium">Gemini 3.8</span>
              <span className={`w-1.5 h-1.5 rounded-full ${isAiActive ? 'bg-cyan-400' : 'bg-slate-500'}`} />
            </div>

            {/* Heuristics Status */}
            <div 
              title="13 Rule Heuristics Engine (RFC 3986) Active"
              className="flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-full bg-teal-950/60 border border-teal-800/60 text-teal-300"
            >
              <CheckCircle2 className="w-3 h-3 text-teal-400" />
              <span className="text-[11px] font-medium">13 Rules</span>
            </div>

            {/* Threat Intel Status */}
            <div 
              title={isThreatConfigured ? "Threat Intel: Live API Connected" : "Threat Intel: External API Not Configured"}
              className="hidden lg:flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400"
            >
              <span className="text-[11px]">Threat Intel:</span>
              <span className={`text-[11px] font-medium ${isThreatConfigured ? 'text-emerald-400' : 'text-slate-500'}`}>
                {isThreatConfigured ? 'Live' : 'Optional'}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden overflow-x-auto py-2 space-x-1 border-t border-slate-800/60 text-xs no-scrollbar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1 rounded-md shrink-0 ${activeTab === 'dashboard' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('url_scanner')}
            className={`px-3 py-1 rounded-md shrink-0 ${activeTab === 'url_scanner' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'}`}
          >
            URL Scanner
          </button>
          <button
            onClick={() => setActiveTab('qr_scanner')}
            className={`px-3 py-1 rounded-md shrink-0 ${activeTab === 'qr_scanner' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'}`}
          >
            QR Scanner
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`px-3 py-1 rounded-md shrink-0 ${activeTab === 'results' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'}`}
          >
            Results {hasActiveReport && '•'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1 rounded-md shrink-0 ${activeTab === 'history' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'}`}
          >
            History ({historyCount})
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`px-3 py-1 rounded-md shrink-0 ${activeTab === 'about' ? 'bg-teal-500/20 text-teal-300' : 'text-slate-400'}`}
          >
            About &amp; Viva
          </button>
        </div>
      </div>
    </header>
  );
};
