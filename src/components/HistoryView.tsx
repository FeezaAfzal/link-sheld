import React, { useState } from 'react';
import { 
  Clock, 
  Trash2, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  HelpCircle, 
  Download, 
  QrCode, 
  Globe, 
  ChevronRight, 
  Lock,
  ArrowRight,
  Filter
} from 'lucide-react';
import { HistoryItem, clearAllHistory, deleteHistoryItem } from '../services/historyStorage.ts';
import { ScanReport } from '../types/security.ts';

interface HistoryViewProps {
  history: HistoryItem[];
  onRefreshHistory: () => void;
  onSelectReport: (report: ScanReport) => void;
  onNavigateTab: (tab: 'url_scanner') => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onRefreshHistory,
  onSelectReport,
  onNavigateTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<string>('ALL');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRisk = filterRisk === 'ALL' || item.overallAssessment === filterRisk;
    return matchesSearch && matchesRisk;
  });

  const handleClearAll = () => {
    clearAllHistory();
    onRefreshHistory();
    setShowClearConfirm(false);
  };

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteHistoryItem(id);
    onRefreshHistory();
  };

  const handleExportHistory = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `linkshield_scan_history_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800/60 text-teal-300 text-xs font-semibold mb-3">
            <Clock className="w-3.5 h-3.5 text-teal-400" />
            <span>Local Browser Session Storage</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Security Audit History
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Records of analyzed URLs and decoded QR destinations during this session.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportHistory}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-colors flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export All</span>
            </button>

            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-950/60 border border-rose-800/60 hover:bg-rose-900/60 text-rose-300 text-xs font-medium transition-colors flex items-center space-x-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showClearConfirm && (
        <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
          <div>
            <p className="text-sm font-bold">Clear all scan audit records?</p>
            <p className="text-xs text-rose-300/80 mt-0.5">
              This will remove all {history.length} stored scan entries from this browser's local storage.
            </p>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setShowClearConfirm(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-slate-300 text-xs hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-500 shadow-md"
            >
              Confirm Clear
            </button>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by URL domain or keyword..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto text-xs no-scrollbar">
            {['ALL', 'HIGH_RISK', 'SUSPICIOUS', 'SAFE'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilterRisk(lvl)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  filterRisk === lvl
                    ? 'bg-slate-800 text-teal-400 border border-slate-700'
                    : 'text-slate-400 hover:text-white hover:bg-slate-950'
                }`}
              >
                {lvl === 'ALL' ? 'All Records' : lvl === 'SAFE' ? 'No Known Threat' : lvl.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History Items List */}
      {filteredHistory.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
          <Clock className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Scan Records Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {searchQuery || filterRisk !== 'ALL'
              ? 'No history items match your search or filter parameters.'
              : 'You have not performed any scans in this browser session yet.'}
          </p>
          <button
            onClick={() => onNavigateTab('url_scanner')}
            className="px-4 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-teal-400 transition-colors mt-2"
          >
            Start First Scan
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectReport(item.reportSnapshot)}
              className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-teal-500/50 hover:bg-slate-900 transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                    item.overallAssessment === 'HIGH_RISK'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                      : item.overallAssessment === 'SUSPICIOUS'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : item.overallAssessment === 'SAFE'
                      ? 'bg-teal-950 text-teal-300 border border-teal-800'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {item.overallAssessment === 'SAFE' ? 'No Known Threat' : item.overallAssessment.replace('_', ' ')}
                  </span>

                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 flex items-center space-x-1">
                    {item.source === 'QR_CODE' ? <QrCode className="w-3 h-3 text-cyan-400" /> : <Globe className="w-3 h-3 text-teal-400" />}
                    <span>{item.source === 'QR_CODE' ? 'QR Code' : 'URL Bar'}</span>
                  </span>

                  <span className="text-[11px] text-slate-400 font-mono">
                    Score: {item.overallRiskScore}/100
                  </span>

                  <span className="text-[11px] text-slate-400">
                    • {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>

                <p className="text-xs font-mono text-teal-300 truncate group-hover:text-teal-200 transition-colors" title={item.url}>
                  {item.url}
                </p>

                <p className="text-[11px] text-slate-400">
                  {item.warningsCount === 0
                    ? 'Clean: Passed all structural naming and heuristic checks.'
                    : `Detected ${item.warningsCount} warning flags (${item.criticalWarningsCount} critical/high).`}
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={(e) => handleDeleteItem(item.id, e)}
                  title="Delete from history"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="text-xs text-teal-400 font-medium inline-flex items-center space-x-1 pl-2 border-l border-slate-800">
                  <span>Inspect</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Privacy Guarantee Note */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex items-start space-x-3 text-xs text-slate-400 leading-relaxed">
        <Lock className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-300">Client-Side Privacy Guarantee:</span>{' '}
          In accordance with project constraints, audit logs are saved strictly in your local browser session storage.
          No database, tracking telemetry, or authentication is required, and no API credentials or private keys are ever stored client-side.
        </div>
      </div>
    </div>
  );
};
