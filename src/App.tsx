import React, { useState, useEffect } from 'react';
import { Navbar, ActiveTab } from './components/Navbar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { UrlScannerView } from './components/UrlScannerView.tsx';
import { QrScannerView } from './components/QrScannerView.tsx';
import { ResultsView } from './components/ResultsView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { AboutView } from './components/AboutView.tsx';
import { ScanReport, SystemStatus } from './types/security.ts';
import { getScanHistory, saveScanToHistory, HistoryItem } from './services/historyStorage.ts';
import { AlertTriangle, Shield, CheckCircle2, Lock } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [currentReport, setCurrentReport] = useState<ScanReport | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [prefilledUrl, setPrefilledUrl] = useState<string>('');

  // Initial data loading
  useEffect(() => {
    // Load local history
    setHistory(getScanHistory());

    // Fetch system status
    fetch('/api/status')
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Status endpoint unavailable');
      })
      .then((data: SystemStatus) => setSystemStatus(data))
      .catch((err) => console.warn('Could not fetch server status:', err));
  }, []);

  const refreshHistory = () => {
    setHistory(getScanHistory());
  };

  const handleScanUrl = async (url: string, source: 'URL_INPUT' | 'QR_CODE' = 'URL_INPUT') => {
    setIsScanning(true);
    setScanError(null);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, source }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const report = (await response.json()) as ScanReport;
      setCurrentReport(report);
      saveScanToHistory(report);
      refreshHistory();
      setActiveTab('results');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown scanning failure';
      setScanError(`Scan failed: ${message}`);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectReport = (report: ScanReport) => {
    setCurrentReport(report);
    setActiveTab('results');
  };

  const handleNavigateTab = (tab: 'url_scanner' | 'qr_scanner' | 'about' | 'history') => {
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500/30 selection:text-teal-200">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasActiveReport={Boolean(currentReport)}
        historyCount={history.length}
        systemStatus={systemStatus}
      />

      {/* Global Error Banner if Scan Fails */}
      {scanError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 w-full">
          <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 flex items-center justify-between text-xs animate-in fade-in">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{scanError}</span>
            </div>
            <button
              onClick={() => setScanError(null)}
              className="text-xs text-rose-300 hover:text-white px-2 py-0.5 rounded bg-rose-900/60"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            onScanUrl={handleScanUrl}
            isScanning={isScanning}
            history={history}
            onSelectReport={handleSelectReport}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'url_scanner' && (
          <UrlScannerView
            onScanUrl={handleScanUrl}
            isScanning={isScanning}
            initialUrl={prefilledUrl}
          />
        )}

        {activeTab === 'qr_scanner' && (
          <QrScannerView
            onScanUrl={handleScanUrl}
            isScanning={isScanning}
          />
        )}

        {activeTab === 'results' && (
          <ResultsView
            report={currentReport}
            onScanAnother={() => setActiveTab('url_scanner')}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            onRefreshHistory={refreshHistory}
            onSelectReport={handleSelectReport}
            onNavigateTab={() => setActiveTab('url_scanner')}
          />
        )}

        {activeTab === 'about' && (
          <AboutView />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/80 text-xs text-slate-500 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-teal-500" />
            <span className="font-semibold text-slate-400">LinkShield AI</span>
            <span>— Smart Phishing &amp; QR Code Detector</span>
          </div>

          <div className="flex items-center space-x-3 text-[11px] text-slate-400">
            <span>BS Computer Science (3rd Sem InfoSec)</span>
            <span>•</span>
            <span>RFC 3986 Standard</span>
            <span>•</span>
            <span className="text-teal-400 font-medium">Gemini 3.8 Flash</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
