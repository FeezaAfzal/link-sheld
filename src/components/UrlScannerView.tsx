import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Lock, 
  HelpCircle, 
  ArrowRight, 
  Check, 
  Layers, 
  Copy, 
  Terminal,
  FileCheck2,
  AlertCircle
} from 'lucide-react';

interface UrlScannerViewProps {
  onScanUrl: (url: string) => Promise<void>;
  isScanning: boolean;
  initialUrl?: string;
}

export const UrlScannerView: React.FC<UrlScannerViewProps> = ({
  onScanUrl,
  isScanning,
  initialUrl = '',
}) => {
  const [inputUrl, setInputUrl] = useState(initialUrl);
  const [validationError, setValidationError] = useState('');
  const [liveParsed, setLiveParsed] = useState<{
    protocol: string;
    hostname: string;
    pathname: string;
    paramsCount: number;
    isIp: boolean;
    length: number;
  } | null>(null);

  useEffect(() => {
    if (initialUrl) {
      setInputUrl(initialUrl);
    }
  }, [initialUrl]);

  // Real-time syntax validation as the user types
  useEffect(() => {
    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setValidationError('');
      setLiveParsed(null);
      return;
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setValidationError('Unsupported protocol: LinkShield exclusively evaluates HTTP and HTTPS web URLs.');
        setLiveParsed(null);
        return;
      }

      setValidationError('');
      const host = parsed.hostname;
      const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(':');

      let count = 0;
      parsed.searchParams.forEach(() => { count++; });

      setLiveParsed({
        protocol: parsed.protocol,
        hostname: host,
        pathname: parsed.pathname,
        paramsCount: count,
        isIp,
        length: trimmed.length,
      });
    } catch {
      if (trimmed.length > 5 && !trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
        setValidationError('URL must start with a valid protocol scheme: http:// or https://');
      } else {
        setValidationError('Invalid URL syntax (RFC 3986 violation).');
      }
      setLiveParsed(null);
    }
  }, [inputUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setValidationError('Please input a target URL.');
      return;
    }
    if (validationError) return;
    onScanUrl(trimmed);
  };

  const handleSelectPreset = (url: string) => {
    setInputUrl(url);
  };

  const presetExamples = [
    {
      category: 'Brand Spoofing',
      label: 'Fake PayPal Portal',
      url: 'https://paypal.com.verify-billing-update.attacker.xyz/login',
      hint: 'Embeds paypal.com in subdomain; actual registered domain is attacker.xyz'
    },
    {
      category: 'Infrastructure',
      label: 'Direct IPv4 Host',
      url: 'http://192.168.1.50/admin/login.php',
      hint: 'Raw numeric IP address bypassing DNS registration'
    },
    {
      category: 'Obfuscation',
      label: 'RFC 3986 Userinfo "@"',
      url: 'https://google.com@phishing-target.net/account',
      hint: 'Everything before "@" is treated as username, directing to phishing-target.net'
    },
    {
      category: 'IDN Homograph',
      label: 'Punycode Cyrillic Domain',
      url: 'https://xn--pple-43d.com/login',
      hint: 'Punycode homoglyph spoofing apple.com with Cyrillic characters'
    },
    {
      category: 'Subdomain Stack',
      label: 'Excessive Hierarchy',
      url: 'https://login.secure.support.auth.portal.badsite.com/verify',
      hint: '5 nested subdomains hiding badsite.com on narrow mobile viewports'
    },
    {
      category: 'Legitimate',
      label: 'Academic Stanford CS',
      url: 'https://cs.stanford.edu/people/karpathy/',
      hint: 'Clean legitimate institutional domain with standard HTTPS'
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800/60 text-teal-300 text-xs font-semibold mb-3">
          <Globe className="w-3.5 h-3.5 text-teal-400" />
          <span>RFC 3986 Heuristic Inspector</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          URL Phishing &amp; Deception Scanner
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-3xl leading-relaxed">
          Submit any suspicious link to perform deep structural decomposition, DNS authority verification, 
          RFC 3986 conformance analysis, and 16-dimensional feature extraction.
        </p>
      </div>

      {/* Main Scanner Box */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Target Web Address (HTTP or HTTPS only)
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="https://example.com/login?token=abc"
                className="w-full pl-11 pr-24 py-3.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
                disabled={isScanning}
              />
              <div className="absolute left-3.5 text-slate-500">
                {liveParsed ? (
                  <Check className="w-5 h-5 text-teal-400" />
                ) : validationError ? (
                  <AlertCircle className="w-5 h-5 text-rose-400" />
                ) : (
                  <Globe className="w-5 h-5" />
                )}
              </div>

              {inputUrl && (
                <button
                  type="button"
                  onClick={() => setInputUrl('')}
                  className="absolute right-3 text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Validation Feedback */}
            {validationError ? (
              <p className="mt-2 text-xs text-rose-400 flex items-center space-x-1.5 pl-1">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </p>
            ) : liveParsed ? (
              <p className="mt-2 text-xs text-teal-400 flex items-center space-x-1.5 pl-1">
                <FileCheck2 className="w-4 h-4 shrink-0" />
                <span>Valid {liveParsed.protocol.toUpperCase()} format detected. Ready for deep security scan.</span>
              </p>
            ) : null}
          </div>

          {/* Real-time Anatomy Mini-Card */}
          {liveParsed && (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400">Protocol</span>
                <p className="font-mono text-slate-200 mt-0.5 flex items-center space-x-1">
                  <span className={liveParsed.protocol === 'https:' ? 'text-teal-400' : 'text-amber-400'}>
                    {liveParsed.protocol}
                  </span>
                  {liveParsed.protocol === 'https:' && <Lock className="w-3 h-3 text-teal-400" />}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400">Host Target</span>
                <p className="font-mono text-slate-200 mt-0.5 truncate" title={liveParsed.hostname}>
                  {liveParsed.hostname}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400">Host Classification</span>
                <p className="font-mono text-slate-200 mt-0.5">
                  {liveParsed.isIp ? (
                    <span className="text-rose-400 font-semibold">Raw IP Address</span>
                  ) : (
                    <span className="text-teal-400">Domain Host</span>
                  )}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400">Length / Query</span>
                <p className="font-mono text-slate-200 mt-0.5">
                  {liveParsed.length} chars ({liveParsed.paramsCount} params)
                </p>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Lock className="w-4 h-4 text-teal-400 shrink-0" />
              <span>Isolated static inspection: Remote host is never visited or executed.</span>
            </div>

            <button
              type="submit"
              disabled={isScanning || !inputUrl.trim() || Boolean(validationError)}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-teal-500/20 disabled:opacity-40 flex items-center justify-center space-x-2"
            >
              {isScanning ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Executing Pipeline...</span>
                </>
              ) : (
                <>
                  <span>Run Security Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Pipeline Execution Animation */}
        {isScanning && (
          <div className="p-4 rounded-xl bg-slate-950/80 border border-teal-500/30 space-y-2 animate-pulse">
            <div className="flex items-center space-x-2 text-teal-400 text-xs font-semibold">
              <Terminal className="w-4 h-4" />
              <span>Active Security Pipeline Execution</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px] text-slate-300 font-mono">
              <div className="p-2 rounded bg-slate-900 border border-slate-800">1. RFC 3986 Parsing</div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">2. 13 Heuristic Rules</div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">3. 16-D ML Vector</div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">4. Gemini AI Reasoning</div>
            </div>
          </div>
        )}
      </div>

      {/* Preset Academic Test Vectors */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Curated Educational Attack Vectors (Viva Defense Presets)</span>
          </h2>
          <span className="text-[11px] text-slate-400">Click to autofill</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {presetExamples.map((item, idx) => (
            <div
              key={idx}
              onClick={() => handleSelectPreset(item.url)}
              className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-teal-500/50 hover:bg-slate-900 cursor-pointer transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-white">{item.label}</span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.category}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-teal-400 truncate mb-1">
                  {item.url}
                </p>
                <p className="text-[11px] text-slate-400">
                  {item.hint}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Viva Defense Guide Note */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex items-start space-x-3 text-xs text-slate-400 leading-relaxed">
        <HelpCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-300">Why Heuristic Evidence Matters in Security:</span>{' '}
          In accordance with the Anti-Phishing Working Group (APWG) guidelines, LinkShield never condemns a URL 
          solely due to a single indicator (such as URL length or TLD). A score is aggregated from cumulative 
          evidence (e.g. brand keywords in subdomains + non-standard TLD + lack of encryption), providing an 
          explainable audit trail for defense in your university viva.
        </div>
      </div>
    </div>
  );
};
