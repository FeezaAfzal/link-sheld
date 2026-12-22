import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  QrCode, 
  Globe, 
  ArrowRight, 
  Cpu, 
  Sparkles, 
  Search, 
  Layers, 
  FileCode2, 
  ExternalLink,
  Lock,
  ChevronRight
} from 'lucide-react';
import { ScanReport } from '../types/security.ts';
import { HistoryItem } from '../services/historyStorage.ts';

interface DashboardViewProps {
  onScanUrl: (url: string) => Promise<void>;
  isScanning: boolean;
  history: HistoryItem[];
  onSelectReport: (report: ScanReport) => void;
  onNavigateTab: (tab: 'url_scanner' | 'qr_scanner' | 'about' | 'history') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onScanUrl,
  isScanning,
  history,
  onSelectReport,
  onNavigateTab,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [inputError, setInputError] = useState('');

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) {
      setInputError('Please enter a valid URL to scan.');
      return;
    }
    const trimmed = quickInput.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setInputError('Only HTTP and HTTPS URLs are supported (e.g., https://example.com).');
      return;
    }
    setInputError('');
    onScanUrl(trimmed);
  };

  // Compute statistics from local history
  const totalScanned = history.length;
  const highRiskCount = history.filter(h => h.overallAssessment === 'HIGH_RISK').length;
  const suspiciousCount = history.filter(h => h.overallAssessment === 'SUSPICIOUS').length;
  const safeCount = history.filter(h => h.overallAssessment === 'SAFE').length;

  const sampleTestVectors = [
    {
      title: 'Legitimate Portal',
      url: 'https://cs.stanford.edu/people/karpathy/',
      type: 'SAFE',
      badge: 'Legitimate HTTPS',
      note: 'Clean registered domain, standard hierarchy'
    },
    {
      title: 'Brand Impersonation',
      url: 'https://paypal.com.verify-billing-update.attacker.xyz/login',
      type: 'HIGH_RISK',
      badge: 'Brand Spoofing',
      note: 'Subdomain stacking + deceptive keyword on .xyz'
    },
    {
      title: 'Direct IP Host',
      url: 'http://192.168.1.50/admin/login.php',
      type: 'HIGH_RISK',
      badge: 'Raw IPv4 Host',
      note: 'Bypasses DNS domain name registry'
    },
    {
      title: 'Userinfo "@" Exploit',
      url: 'https://google.com@phishing-target.net/account',
      type: 'HIGH_RISK',
      badge: 'RFC 3986 "@" Trick',
      note: 'Deceptive userinfo prefix ignored by DNS'
    },
    {
      title: 'URL Shortener',
      url: 'https://bit.ly/3xY7zLp',
      type: 'SUSPICIOUS',
      badge: 'Concealed Target',
      note: 'Obscures destination landing address'
    },
    {
      title: 'Excessive Subdomains',
      url: 'https://login.secure.support.auth.portal.badsite.com/verify',
      type: 'HIGH_RISK',
      badge: 'Mobile Subdomain Stack',
      note: 'Trunctates visible URL in mobile browsers'
    }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800/60 text-teal-300 text-xs font-semibold mb-4">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span>Academic Cybersecurity Defense System</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Smart Phishing &amp; <br />
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              QR Code Detector
            </span>
          </h1>

          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            A comprehensive, explainable information security platform. Inspects deceptive host structures, 
            extracts a 16-dimensional machine-learning feature vector, and translates technical threat telemetry into 
            accessible Gemini-powered security explanations.
          </p>

          {/* Quick Scanner Bar */}
          <form onSubmit={handleQuickSubmit} className="mt-6">
            <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-xl bg-slate-950 border border-slate-700/80 shadow-inner focus-within:border-teal-500 transition-colors">
              <div className="flex items-center flex-1 pl-3 pr-2">
                <Search className="w-5 h-5 text-slate-500 shrink-0 mr-2" />
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => {
                    setQuickInput(e.target.value);
                    if (inputError) setInputError('');
                  }}
                  placeholder="Paste any suspicious URL (e.g. https://... or http://...)"
                  className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
                  disabled={isScanning}
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('qr_scanner')}
                  title="Upload QR Code Image"
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center space-x-1.5 transition-colors shrink-0"
                >
                  <QrCode className="w-4 h-4 text-cyan-400" />
                  <span className="hidden sm:inline">Scan QR</span>
                </button>

                <button
                  type="submit"
                  disabled={isScanning}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-semibold text-xs tracking-wide uppercase transition-all shadow-md shadow-teal-500/20 disabled:opacity-50 flex items-center justify-center space-x-1.5 shrink-0"
                >
                  {isScanning ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span>Inspect URL</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {inputError && (
              <p className="mt-2 text-xs text-rose-400 flex items-center space-x-1 pl-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{inputError}</span>
              </p>
            )}

            <p className="mt-2 text-[11px] text-slate-400 flex items-center space-x-1 pl-1">
              <Lock className="w-3 h-3 text-slate-500 shrink-0" />
              <span>Safe inspection sandbox: LinkShield never automatically fetches, navigates to, or executes untrusted targets.</span>
            </p>
          </form>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-lg bg-blue-950/60 border border-blue-800/40 flex items-center justify-center text-blue-400 shrink-0">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Total Scanned</p>
            <p className="text-2xl font-bold text-white mt-0.5">{totalScanned}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-lg bg-rose-950/60 border border-rose-800/40 flex items-center justify-center text-rose-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">High Risk Threats</p>
            <p className="text-2xl font-bold text-rose-400 mt-0.5">{highRiskCount}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-lg bg-amber-950/60 border border-amber-800/40 flex items-center justify-center text-amber-400 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Suspicious Warnings</p>
            <p className="text-2xl font-bold text-amber-400 mt-0.5">{suspiciousCount}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-lg bg-teal-950/60 border border-teal-800/40 flex items-center justify-center text-teal-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">No Known Threat</p>
            <p className="text-2xl font-bold text-teal-400 mt-0.5">{safeCount}</p>
          </div>
        </div>
      </section>

      {/* The 4-Tier Detection Pipeline (Academic Focus) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Layers className="w-5 h-5 text-teal-400" />
              <span>Multi-Tier Defense Architecture</span>
            </h2>
            <p className="text-xs text-slate-400">
              Clear separation between rule-based heuristics, machine learning feature pipelines, live threat feeds, and AI reasoning.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('about')}
            className="text-xs text-teal-400 hover:text-teal-300 font-medium inline-flex items-center space-x-1"
          >
            <span>Read Viva Architecture Spec</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Tier 1 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center mb-3">
                <FileCode2 className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-teal-400 tracking-wider uppercase">Tier 1 • Heuristics</span>
              <h3 className="text-sm font-semibold text-white mt-1">RFC 3986 Rule Engine</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                13 transparent deterministic rules evaluating IPv4 hosts, brand keyword stacking, @ exploits, Punycode IDN homoglyphs, and Shannon entropy.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-teal-300">
              <span>Status: Fully Operational</span>
              <span className="w-2 h-2 rounded-full bg-teal-400" />
            </div>
          </div>

          {/* Tier 2 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-cyan-400 tracking-wider uppercase">Tier 2 • Machine Learning</span>
              <h3 className="text-sm font-semibold text-white mt-1">16-Feature ML Pipeline</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Extracts standardized numerical vectors (digit ratios, path depth, character entropy, delimiter frequencies) ready for ONNX or Scikit-Learn classifiers.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-cyan-300">
              <span>Interface Ready (No fake weights)</span>
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
            </div>
          </div>

          {/* Tier 3 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center mb-3">
                <Globe className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase">Tier 3 • Threat Feeds</span>
              <h3 className="text-sm font-semibold text-white mt-1">External Reputation APIs</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Server-side integration point for Google Safe Browsing v4. Securely reads keys from server secrets; defaults to transparent "Not Configured" if unset.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Honest Status (No fake hits)</span>
              <span className="w-2 h-2 rounded-full bg-slate-500" />
            </div>
          </div>

          {/* Tier 4 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-purple-400 tracking-wider uppercase">Tier 4 • Reasoning AI</span>
              <h3 className="text-sm font-semibold text-white mt-1">Gemini 3.8 Flash Explainer</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Synthesizes low-level RFC violations into beginner-friendly explanations, detailing the attacker's psychological lure and recommended safety steps.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-purple-300">
              <span>Gemini 3.8 + Rule Fallback</span>
              <span className="w-2 h-2 rounded-full bg-purple-400" />
            </div>
          </div>
        </div>
      </section>

      {/* Curated Test Vectors for Academic Viva */}
      <section className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Shield className="w-4 h-4 text-teal-400" />
              <span>Interactive Evaluation Test Vectors</span>
            </h2>
            <p className="text-xs text-slate-400">
              Click any realistic test case to load into the pipeline and inspect live heuristic detection in action.
            </p>
          </div>
          <span className="text-[11px] text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md self-start sm:self-auto">
            1-Click Viva Demo
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sampleTestVectors.map((sample, idx) => (
            <div
              key={idx}
              onClick={() => onScanUrl(sample.url)}
              className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-teal-500/50 hover:bg-slate-900/80 cursor-pointer transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-white group-hover:text-teal-300 transition-colors">
                    {sample.title}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    sample.type === 'HIGH_RISK'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800/50'
                      : sample.type === 'SUSPICIOUS'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800/50'
                      : 'bg-teal-950 text-teal-300 border border-teal-800/50'
                  }`}>
                    {sample.badge}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-400 truncate mb-1" title={sample.url}>
                  {sample.url}
                </p>
                <p className="text-[11px] text-slate-400">
                  {sample.note}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-teal-400 opacity-80 group-hover:opacity-100">
                <span>Evaluate Vector</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quishing (QR Phishing) Security Awareness */}
      <section className="p-5 rounded-xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-900 border border-cyan-800/40 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Quishing (QR Code Phishing) Defense</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              QR codes bypass traditional email link parsers because the payload is encoded as an image matrix. 
              Attackers paste fake QR codes on restaurant tables, parking meters, and 2FA reset emails. 
              LinkShield decodes the raw matrix safely in browser memory without opening the link.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigateTab('qr_scanner')}
          className="px-4 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-700/50 text-xs font-semibold shrink-0 transition-colors flex items-center space-x-1.5"
        >
          <span>Open QR Scanner</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Recent Scans Mini Table */}
      {history.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <Globe className="w-4 h-4 text-teal-400" />
              <span>Recent Scans in This Session</span>
            </h2>
            <button
              onClick={() => onNavigateTab('history')}
              className="text-xs text-teal-400 hover:text-teal-300 font-medium"
            >
              View Full History ({history.length})
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Target Destination</th>
                  <th className="py-2.5 px-4">Source</th>
                  <th className="py-2.5 px-4">Risk Assessment</th>
                  <th className="py-2.5 px-4">Warnings</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {history.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-[11px] max-w-xs truncate" title={item.url}>
                      {item.url}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {item.source === 'QR_CODE' ? 'QR Code' : 'URL Bar'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        item.overallAssessment === 'HIGH_RISK'
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-800/40'
                          : item.overallAssessment === 'SUSPICIOUS'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-800/40'
                          : item.overallAssessment === 'SAFE'
                          ? 'bg-teal-950/80 text-teal-300 border border-teal-800/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.overallAssessment === 'SAFE' ? 'No Known Threat' : item.overallAssessment.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      {item.warningsCount} {item.warningsCount === 1 ? 'flag' : 'flags'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => onSelectReport(item.reportSnapshot)}
                        className="text-xs text-teal-400 hover:text-teal-300 font-medium inline-flex items-center space-x-1"
                      >
                        <span>Inspect</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
