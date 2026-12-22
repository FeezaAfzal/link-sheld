import React, { useState } from 'react';
import { 
  Info, 
  Shield, 
  CheckCircle2, 
  Play, 
  Terminal, 
  Layers, 
  Cpu, 
  Globe, 
  Sparkles, 
  Lock, 
  AlertTriangle,
  FileCode2,
  BookOpen,
  Check,
  X
} from 'lucide-react';
import { TestSuiteSummary } from '../types/security.ts';

export const AboutView: React.FC = () => {
  const [testSuite, setTestSuite] = useState<TestSuiteSummary | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const handleRunTests = async () => {
    setIsRunningTests(true);
    try {
      const res = await fetch('/api/test-rules');
      if (res.ok) {
        const data = await res.json() as TestSuiteSummary;
        setTestSuite(data);
      }
    } catch (err) {
      console.error('Failed to run test suite:', err);
    } finally {
      setIsRunningTests(false);
    }
  };

  const vivaQuestions = [
    {
      q: 'Why can a phishing website still use HTTPS?',
      a: 'HTTPS only guarantees that the connection between the victim and server is encrypted using TLS (preventing eavesdropping). It does NOT authenticate the intent or legitimacy of the website owner. Free automated certificate authorities (such as Let\'s Encrypt) grant certificates to any registered domain, which attackers exploit to display the false security "padlock".'
    },
    {
      q: 'What is Quishing and why is it dangerous?',
      a: 'Quishing is QR Code Phishing. Because the malicious URL is encoded inside a graphical 2D matrix, traditional email security gateways and static text scanners cannot inspect the URL without optical character recognition (OCR) or decoding. Furthermore, users scan QR codes on mobile devices where browser address bars are compressed, obscuring deceptive domain names.'
    },
    {
      q: 'What is the RFC 3986 Userinfo "@" exploit?',
      a: 'According to RFC 3986 §3.2.1, the "@" character separates user credentials from the actual host. In a URL like "https://google.com@evil-site.com", standard web browsers treat "google.com" merely as an ignored username and resolve DNS exclusively to "evil-site.com". LinkShield flags any "@" inside the authority component with Critical severity.'
    },
    {
      q: 'Why does LinkShield display "No Known Threat Detected" instead of "Safe"?',
      a: 'In defensive cybersecurity, proving an absolute negative (that a site is 100% benign) is mathematically impossible. Newly registered zero-day phishing sites may not yet appear on blacklists or exhibit aggressive heuristic anomalies. Calling it "No Known Threat Detected" maintains scientific integrity and reminds users to stay vigilant.'
    },
    {
      q: 'Why do we decouple the Machine Learning feature pipeline from model inference?',
      a: 'In real-world cybersecurity engineering, feature engineering (parsing 16-dimensional numerical representations of domain entropy, path depth, digit ratios) must remain modular and reproducible. If model weights are unmounted, LinkShield reports "Not Configured" rather than inventing fake probability scores, adhering to ethical AI principles.'
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800/60 text-teal-300 text-xs font-semibold mb-3">
          <BookOpen className="w-3.5 h-3.5 text-teal-400" />
          <span>BS CS 3rd-Semester Information Security Project</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          LinkShield AI Architecture &amp; Viva Defense Guide
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-3xl leading-relaxed">
          Technical documentation, heuristic rule specifications, ethical AI boundaries, 
          and an interactive unit-test verification runner designed for university evaluation.
        </p>
      </div>

      {/* Project Meta Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Course</span>
          <p className="text-white font-bold text-sm mt-0.5">Information Security</p>
          <p className="text-slate-400 text-[11px]">3rd-Semester BS CS</p>
        </div>
        <div>
          <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Standards</span>
          <p className="text-white font-bold text-sm mt-0.5">RFC 3986 &amp; APWG</p>
          <p className="text-slate-400 text-[11px]">URI Syntax &amp; Phishing Taxonomy</p>
        </div>
        <div>
          <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">AI Reasoning</span>
          <p className="text-white font-bold text-sm mt-0.5">Gemini 3.8 Flash</p>
          <p className="text-slate-400 text-[11px]">Zero-Trust Prompt Hardened</p>
        </div>
        <div>
          <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Ethics Guarantee</span>
          <p className="text-white font-bold text-sm mt-0.5">No Fake Results</p>
          <p className="text-slate-400 text-[11px]">Transparent "Not Configured" Fallbacks</p>
        </div>
      </div>

      {/* Interactive Viva Unit Test Suite Runner */}
      <section className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-teal-800/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Terminal className="w-5 h-5 text-teal-400" />
              <span>Interactive Rule Unit-Test Verification Runner</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Execute 12 automated unit tests validating all heuristic edge cases against RFC standards in real time.
            </p>
          </div>

          <button
            onClick={handleRunTests}
            disabled={isRunningTests}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-teal-500/20 disabled:opacity-50 flex items-center justify-center space-x-2 shrink-0"
          >
            {isRunningTests ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Running Tests...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run 12 Heuristic Unit Tests</span>
              </>
            )}
          </button>
        </div>

        {testSuite ? (
          <div className="space-y-4">
            {/* Test Summary Banner */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center space-x-3 text-xs">
                <span className="font-semibold text-white">Results:</span>
                <span className="text-teal-400 font-bold">{testSuite.passed} Passed</span>
                {testSuite.failed > 0 && <span className="text-rose-400 font-bold">{testSuite.failed} Failed</span>}
                <span className="text-slate-400">Total: {testSuite.total} Tests</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                100% Deterministic Assertion
              </span>
            </div>

            {/* Test Case Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Test ID</th>
                    <th className="py-2.5 px-3">Test Case</th>
                    <th className="py-2.5 px-3">Input Target</th>
                    <th className="py-2.5 px-3">Expected</th>
                    <th className="py-2.5 px-3">Actual</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {testSuite.results.map((tc) => (
                    <tr key={tc.id} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-2 px-3 font-mono text-[11px] text-teal-400">{tc.id}</td>
                      <td className="py-2 px-3 font-semibold text-white">{tc.name}</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-400 max-w-xs truncate" title={tc.inputUrl}>
                        {tc.inputUrl}
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-400">{tc.expectedRisk}</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-200">{tc.actualRisk}</td>
                      <td className="py-2 px-3 text-right">
                        <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                          tc.passed ? 'bg-teal-950 text-teal-300 border border-teal-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {tc.passed ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                          <span>{tc.passed ? 'PASS' : 'FAIL'}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center space-y-2">
            <Terminal className="w-8 h-8 text-teal-500 mx-auto" />
            <p className="text-xs text-slate-300">
              Click the button above to execute the automated unit-test suite on the backend server.
            </p>
          </div>
        )}
      </section>

      {/* Viva Defense Cheatsheet & Theoretical Concepts */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Shield className="w-5 h-5 text-teal-400" />
            <span>Viva Defense Q&amp;A Cheatsheet</span>
          </h2>
          <p className="text-xs text-slate-400">
            Key cybersecurity concepts frequently queried by external examination committees.
          </p>
        </div>

        <div className="space-y-3">
          {vivaQuestions.map((item, idx) => (
            <div key={idx} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h3 className="text-sm font-bold text-teal-300 flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-teal-950 border border-teal-800 text-teal-400 text-xs flex items-center justify-center shrink-0 mt-0.5">
                  Q{idx + 1}
                </span>
                <span>{item.q}</span>
              </h3>
              <p className="text-xs text-slate-300 pl-7 leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Architecture Breakdown */}
      <section className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center space-x-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>System Pipeline Flow</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-teal-400 font-bold block text-[10px] uppercase">1. Ingestion Layer</span>
            <p className="font-semibold text-white">Client Sanitization</p>
            <p className="text-slate-400 text-[11px]">
              Validates HTTP/HTTPS schemes. Client-side Canvas decodes QR matrices without executing or fetching untrusted content.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-cyan-400 font-bold block text-[10px] uppercase">2. Heuristic Layer</span>
            <p className="font-semibold text-white">13 RFC 3986 Rules</p>
            <p className="text-slate-400 text-[11px]">
              Computes Shannon entropy, inspects Punycode IDNs, audits subdomain hierarchy, and checks brand impersonation keywords.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-blue-400 font-bold block text-[10px] uppercase">3. Feature Vector Layer</span>
            <p className="font-semibold text-white">16-D ML Extractor</p>
            <p className="text-slate-400 text-[11px]">
              Generates normalized numerical vector (path depth, digit ratio, token length) structured for Scikit-Learn or ONNX classifiers.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-purple-400 font-bold block text-[10px] uppercase">4. Reasoning Layer</span>
            <p className="font-semibold text-white">Gemini 3.8 Flash</p>
            <p className="text-slate-400 text-[11px]">
              Accepts only sanitized structural telemetry. Produces plain-language psychological lure breakdowns and user checklists.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
