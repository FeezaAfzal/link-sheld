import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Cpu, 
  Globe, 
  Sparkles, 
  ArrowLeft, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  QrCode, 
  FileCode2, 
  Layers, 
  HelpCircle,
  Clock,
  Terminal,
  Lock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ScanReport } from '../types/security.ts';

interface ResultsViewProps {
  report: ScanReport | null;
  onScanAnother: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  report,
  onScanAnother,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [showMlDetails, setShowMlDetails] = useState(false);
  const [showAnatomyDetails, setShowAnatomyDetails] = useState(true);

  if (!report) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 mx-auto flex items-center justify-center">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-white">No Analysis Report Active</h2>
        <p className="text-xs text-slate-400">
          Enter a URL in the URL Scanner or upload a QR code image to generate an explainable cybersecurity report.
        </p>
        <button
          onClick={onScanAnother}
          className="px-4 py-2 rounded-xl bg-teal-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-teal-400 transition-colors"
        >
          Go to URL Scanner
        </button>
      </div>
    );
  }

  const {
    url,
    source,
    overallAssessment,
    assessmentLabel,
    overallRiskScore,
    disclaimer,
    heuristics,
    mlClassifier,
    threatIntel,
    aiExplanation,
    timestamp,
    id,
  } = report;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleCopySummary = () => {
    const summary = `[LinkShield AI Security Report]
Target URL: ${url}
Assessment: ${overallAssessment} (${overallRiskScore}/100 Risk Score)
Source: ${source}
Date: ${new Date(timestamp).toLocaleString()}
Heuristic Flags: ${heuristics.warnings.map(w => w.title).join('; ') || 'None'}
AI Summary: ${aiExplanation.executiveSummary}
Safety Actions: ${aiExplanation.recommendedActions.join(' | ')}`;
    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `linkshield_report_${id}.json`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Top Action & Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <button
          onClick={onScanAnother}
          className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-teal-400 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Scan Another Destination</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopySummary}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-colors flex items-center space-x-1.5"
          >
            {copiedSummary ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSummary ? 'Copied Summary' : 'Copy Viva Summary'}</span>
          </button>

          <button
            onClick={handleDownloadJson}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-colors flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Target Destination Header Card */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 flex items-center space-x-1">
              {source === 'QR_CODE' ? <QrCode className="w-3 h-3 text-cyan-400" /> : <Globe className="w-3 h-3 text-teal-400" />}
              <span>Source: {source === 'QR_CODE' ? 'Decoded QR Code' : 'Direct URL Input'}</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400">ID: {id}</span>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>{new Date(timestamp).toLocaleString()}</span>
          </div>
        </div>

        {/* URL Display */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs sm:text-sm text-teal-300 break-all select-all">
          <span className="truncate pr-3">{url}</span>
          <button
            onClick={handleCopyUrl}
            title="Copy URL"
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors shrink-0"
          >
            {copiedUrl ? <Check className="w-4 h-4 text-teal-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Primary Assessment Banner */}
      <div className={`p-6 rounded-2xl border transition-all shadow-xl ${
        overallAssessment === 'HIGH_RISK'
          ? 'bg-gradient-to-r from-rose-950/60 via-slate-900 to-slate-900 border-rose-800/60'
          : overallAssessment === 'SUSPICIOUS'
          ? 'bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 border-amber-800/60'
          : overallAssessment === 'SAFE'
          ? 'bg-gradient-to-r from-teal-950/60 via-slate-900 to-slate-900 border-teal-800/60'
          : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
              overallAssessment === 'HIGH_RISK'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                : overallAssessment === 'SUSPICIOUS'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                : overallAssessment === 'SAFE'
                ? 'bg-teal-500/20 text-teal-400 border border-teal-500/40'
                : 'bg-slate-800 text-slate-400'
            }`}>
              {overallAssessment === 'HIGH_RISK' ? (
                <ShieldAlert className="w-8 h-8" />
              ) : overallAssessment === 'SUSPICIOUS' ? (
                <AlertTriangle className="w-8 h-8" />
              ) : overallAssessment === 'SAFE' ? (
                <ShieldCheck className="w-8 h-8" />
              ) : (
                <HelpCircle className="w-8 h-8" />
              )}
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                  overallAssessment === 'HIGH_RISK'
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : overallAssessment === 'SUSPICIOUS'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : overallAssessment === 'SAFE'
                    ? 'bg-teal-950 text-teal-300 border border-teal-800'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {overallAssessment.replace('_', ' ')}
                </span>
                <span className="text-xs text-slate-400">Heuristic Risk Index: {overallRiskScore}/100</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
                {assessmentLabel}
              </h2>
            </div>
          </div>

          {/* Risk Gauge Pill */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-right shrink-0">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Risk Score</span>
            <div className="flex items-baseline space-x-1 justify-end mt-0.5">
              <span className={`text-2xl font-black ${
                overallAssessment === 'HIGH_RISK'
                  ? 'text-rose-400'
                  : overallAssessment === 'SUSPICIOUS'
                  ? 'text-amber-400'
                  : overallAssessment === 'SAFE'
                  ? 'text-teal-400'
                  : 'text-slate-400'
              }`}>
                {overallRiskScore}
              </span>
              <span className="text-xs text-slate-400">/100</span>
            </div>
          </div>
        </div>

        {/* Mandatory Academic Disclaimer Banner */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-start space-x-2 text-xs text-slate-400">
          <Lock className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {disclaimer}
          </p>
        </div>
      </div>

      {/* AI Security Explanation (Gemini 3.8 Flash) */}
      <section className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-cyan-800/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Gemini AI Security Explanation</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/50">
                  {aiExplanation.isAiGenerated ? 'Gemini 3.8 Flash' : 'Rule-Based Fallback'}
                </span>
              </h3>
            </div>
          </div>
          <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
            Zero-Trust Prompt Hardened
          </span>
        </div>

        {/* Executive Summary */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-slate-200 leading-relaxed font-normal">
          <p className="font-semibold text-cyan-300 mb-1 text-xs uppercase tracking-wider">Executive Overview:</p>
          {aiExplanation.executiveSummary}
        </div>

        {/* Key Findings & Attack Vector Explanation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Key Indicators Identified:
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {aiExplanation.keyFindings.map((finding, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Attacker Strategy / Technical Vector:
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {aiExplanation.attackVectorExplanation}
            </p>
          </div>
        </div>

        {/* Recommended Safety Actions Checklist */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-teal-400" />
            <span>Recommended User Safety Protocol:</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {aiExplanation.recommendedActions.map((action, idx) => (
              <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start space-x-2">
                <span className="w-4 h-4 rounded-full bg-teal-500/20 text-teal-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{action}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Evidence-Based Heuristic Warnings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <FileCode2 className="w-4 h-4 text-teal-400" />
            <span>Evidence-Based Heuristic Findings ({heuristics.warnings.length})</span>
          </h3>
          <span className="text-xs text-slate-400">RFC 3986 &amp; APWG Standards</span>
        </div>

        {heuristics.warnings.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-2">
            <ShieldCheck className="w-10 h-10 text-teal-400 mx-auto" />
            <h4 className="text-sm font-bold text-white">No Heuristic Flags Triggered</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              The destination passed all 13 structural naming, protocol encryption, host structure, and obfuscation tests.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {heuristics.warnings.map((warn) => (
              <div
                key={warn.id}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      warn.severity === 'CRITICAL'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : warn.severity === 'HIGH'
                        ? 'bg-rose-950/70 text-rose-300 border border-rose-800/60'
                        : warn.severity === 'MEDIUM'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {warn.severity}
                    </span>
                    <h4 className="text-sm font-bold text-white">{warn.title}</h4>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{warn.rfcOrSecurityReference}</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {warn.description}
                </p>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-teal-300">
                  <span className="text-slate-400 font-sans font-semibold">Evidence: </span>
                  {warn.evidence}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Passed Heuristics List */}
        {heuristics.passedChecks.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 space-y-2">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Verified Benign Checks ({heuristics.passedChecks.length}):
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
              {heuristics.passedChecks.map((chk, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>{chk}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4-Engine System Status Matrix */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Multi-Engine Telemetry Matrix</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Engine 1: Threat Intel */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Threat Intelligence
              </span>
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-blue-400" />
                <h4 className="text-sm font-semibold text-white">{threatIntel.serviceName}</h4>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {threatIntel.details}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Status:</span>
              <span className={`font-semibold ${
                threatIntel.status === 'MALICIOUS' ? 'text-rose-400' : threatIntel.status === 'CLEAN' ? 'text-teal-400' : 'text-slate-400'
              }`}>
                {threatIntel.status}
              </span>
            </div>
          </div>

          {/* Engine 2: ML Interface */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Machine Learning Classifier
              </span>
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <h4 className="text-sm font-semibold text-white">{mlClassifier.modelType}</h4>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {mlClassifier.note}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <button
                onClick={() => setShowMlDetails(!showMlDetails)}
                className="text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center space-x-1"
              >
                <span>{showMlDetails ? 'Hide' : 'Inspect'} 16-D Features</span>
                {showMlDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              <span className="text-slate-400">Weights Unmounted</span>
            </div>
          </div>

          {/* Engine 3: Gemini Explainer */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Security Explainer
              </span>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h4 className="text-sm font-semibold text-white">
                  {aiExplanation.modelUsed || 'Rule-Based Engine'}
                </h4>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {aiExplanation.isAiGenerated
                  ? 'Real-time Gemini API reasoning with zero-trust prompt boundaries.'
                  : 'Synthesized via local rule heuristics.'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Pipeline:</span>
              <span className="text-teal-400 font-semibold">Active</span>
            </div>
          </div>
        </div>

        {/* Expandable 16-D Feature Vector Inspector for Viva */}
        {showMlDetails && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center space-x-1.5">
                <Terminal className="w-4 h-4" />
                <span>16-Dimensional Normalized Numerical Feature Vector</span>
              </h4>
              <span className="text-[11px] text-slate-400">UCI Phishing Dataset Schema</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
              {Object.entries(mlClassifier.featureVector).map(([key, value]) => (
                <div key={key} className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block truncate" title={key}>{key}</span>
                  <span className="text-sm font-bold text-cyan-300">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* URL Anatomy Breakdown */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Globe className="w-4 h-4 text-teal-400" />
            <span>URL Anatomy &amp; Parameter Breakdown</span>
          </h3>
          <button
            onClick={() => setShowAnatomyDetails(!showAnatomyDetails)}
            className="text-xs text-teal-400 hover:text-teal-300 font-medium inline-flex items-center space-x-1"
          >
            <span>{showAnatomyDetails ? 'Collapse' : 'Expand'} Anatomy</span>
            {showAnatomyDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showAnatomyDetails && (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400 w-44">Protocol Scheme</td>
                  <td className="py-2.5 px-4 font-mono text-teal-300">{heuristics.anatomy.protocol}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Host / Hostname</td>
                  <td className="py-2.5 px-4 font-mono">{heuristics.anatomy.hostname}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Registered Root Domain</td>
                  <td className="py-2.5 px-4 font-mono">{heuristics.anatomy.registeredDomain}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Subdomains List</td>
                  <td className="py-2.5 px-4 font-mono">
                    {heuristics.anatomy.subdomains.length > 0 
                      ? `[${heuristics.anatomy.subdomains.join(', ')}] (${heuristics.anatomy.subdomains.length} levels)`
                      : 'None (Root Domain)'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Host Classification</td>
                  <td className="py-2.5 px-4 font-mono">
                    {heuristics.anatomy.isIpAddress ? `Raw ${heuristics.anatomy.ipVersion || 'IP'} Literal` : 'Standard DNS Domain'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Shannon Entropy</td>
                  <td className="py-2.5 px-4 font-mono">{heuristics.anatomy.entropy} bits (Human typical: 2.5 - 4.2)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">URI Path Hierarchy</td>
                  <td className="py-2.5 px-4 font-mono">{heuristics.anatomy.pathname || '/'}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Total Character Count</td>
                  <td className="py-2.5 px-4 font-mono">{heuristics.anatomy.length} characters</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-400">Query Parameters</td>
                  <td className="py-2.5 px-4 font-mono">
                    {Object.keys(heuristics.anatomy.queryParams).length > 0
                      ? JSON.stringify(heuristics.anatomy.queryParams)
                      : 'None'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
