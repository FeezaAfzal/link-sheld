/**
 * LinkShield AI — Server Entry Point
 * Full-stack Express server integrating Heuristic Engine, Threat Intel,
 * ML Classifier Interface, and Gemini 3.8 Flash security explanations.
 */

import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeUrlHeuristics, RiskLevel } from './server/urlAnalyzer.ts';
import { evaluateMLClassifier } from './server/mlClassifier.ts';
import { checkThreatIntelligence } from './server/threatIntel.ts';
import { generateAISecurityExplanation } from './server/geminiExplainer.ts';
import { runRuleUnitTests } from './server/unitTests.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Health / Status endpoint
app.get('/api/status', (_req: Request, res: Response) => {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
  const hasThreatKey = Boolean(process.env.SAFE_BROWSING_API_KEY && process.env.SAFE_BROWSING_API_KEY !== 'YOUR_KEY_HERE');

  res.json({
    appName: 'LinkShield AI — Smart Phishing & QR Code Detector',
    version: '1.0.0 (BS CS 3rd-Semester InfoSec Edition)',
    environment: isProduction ? 'production' : 'development',
    engines: {
      heuristicEngine: {
        status: 'ONLINE',
        rulesCount: 13,
        rfcStandard: 'RFC 3986',
      },
      geminiAiExplainer: {
        status: hasGeminiKey ? 'ONLINE' : 'FALLBACK_MODE',
        model: 'gemini-3.8-flash',
        keyConfigured: hasGeminiKey,
        note: hasGeminiKey ? 'Live AI explanations active' : 'Rule-based explanation fallback active (GEMINI_API_KEY not set)',
      },
      machineLearningClassifier: {
        status: 'READY_AWAITING_WEIGHTS',
        pipeline: '16-Feature Extraction Active',
        isConfigured: false,
        note: 'Classifier interface active. Ready for ONNX / Scikit-Learn weights.',
      },
      threatIntelligence: {
        status: hasThreatKey ? 'ONLINE' : 'NOT_CONFIGURED',
        provider: 'Google Safe Browsing v4',
        keyConfigured: hasThreatKey,
        note: hasThreatKey ? 'Live blacklist feed connected' : 'External feed optional. Not configured.',
      },
    },
    timestamp: new Date().toISOString(),
  });
});

// Full URL security scan endpoint
app.post('/api/scan', async (req: Request, res: Response) => {
  try {
    const { url, source = 'URL_INPUT' } = req.body as { url?: string; source?: 'URL_INPUT' | 'QR_CODE' };

    if (!url || typeof url !== 'string' || url.trim() === '') {
      res.status(400).json({ error: 'URL parameter is required and must be a non-empty string.' });
      return;
    }

    const trimmedUrl = url.trim();

    // 1. Run rule-based heuristic analysis
    const heuristicResult = analyzeUrlHeuristics(trimmedUrl);

    // If invalid syntax or protocol
    if (!heuristicResult.anatomy.isValid) {
      res.json({
        id: `scan_${Date.now()}`,
        url: trimmedUrl,
        source,
        overallAssessment: 'UNABLE_TO_ASSESS' as RiskLevel,
        assessmentLabel: 'Unable to Assess',
        overallRiskScore: 100,
        disclaimer: 'Input rejected: Only HTTP and HTTPS URLs can be evaluated for cybersecurity threats.',
        heuristics: heuristicResult,
        mlClassifier: evaluateMLClassifier(heuristicResult.anatomy),
        threatIntel: {
          isConfigured: false,
          serviceName: 'Google Safe Browsing API v4',
          status: 'NOT_CONFIGURED',
          details: 'Syntax invalid; external lookup bypassed.',
          threatTypesDetected: [],
          matchedThreatsCount: 0,
          providerNote: 'Cannot query threat intelligence for malformed URLs.',
          checkedAt: new Date().toISOString(),
        },
        aiExplanation: {
          executiveSummary: 'This input cannot be analyzed because it is not a valid HTTP or HTTPS web address.',
          keyFindings: ['Rejected due to invalid URI syntax or non-web protocol.'],
          attackVectorExplanation: 'Phishing defenses only process standard web URLs to avoid executing unverified non-HTTP schemes.',
          recommendedActions: ['Provide a valid URL starting with http:// or https://.'],
          isAiGenerated: false,
          generatedAt: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // 2. Machine Learning feature vector extraction
    const mlResult = evaluateMLClassifier(heuristicResult.anatomy);

    // 3. Threat Intelligence lookup (optional server integration)
    const threatIntelResult = await checkThreatIntelligence(trimmedUrl);

    // 4. Gemini AI security explanation
    const aiExplanation = await generateAISecurityExplanation(heuristicResult);

    // 5. Synthesize overall risk assessment
    // Explicit rule: "Never claim a URL is malicious solely because one suspicious characteristic is present."
    // Explicit rule: "Do not describe 'No Known Threat Detected' as proof that a URL is safe."
    let overallAssessment: RiskLevel = heuristicResult.ruleAssessment;
    let overallRiskScore = heuristicResult.heuristicScore;
    let assessmentLabel = 'No Known Threat Detected';

    if (threatIntelResult.status === 'MALICIOUS') {
      overallAssessment = 'HIGH_RISK';
      overallRiskScore = Math.max(overallRiskScore, 95);
      assessmentLabel = 'High Risk (Confirmed Threat Blacklist Match)';
    } else if (overallAssessment === 'HIGH_RISK') {
      assessmentLabel = 'High Risk (Multiple Critical Phishing Indicators)';
    } else if (overallAssessment === 'SUSPICIOUS') {
      assessmentLabel = 'Suspicious (Anomalies Present — Proceed with Caution)';
    } else if (overallAssessment === 'SAFE') {
      assessmentLabel = 'No Known Threat Detected';
    } else {
      assessmentLabel = 'Unable to Assess';
    }

    res.json({
      id: `scan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      url: trimmedUrl,
      source,
      overallAssessment,
      assessmentLabel,
      overallRiskScore,
      disclaimer: 'NOTICE: "No Known Threat Detected" indicates that known heuristic indicators were not triggered; it does NOT constitute mathematical proof that a destination is 100% benign.',
      heuristics: heuristicResult,
      mlClassifier: mlResult,
      threatIntel: threatIntelResult,
      aiExplanation,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    res.status(500).json({ error: `Analysis pipeline failed: ${message}` });
  }
});

// Run unit test suite
app.get('/api/test-rules', (_req: Request, res: Response) => {
  const suiteResults = runRuleUnitTests();
  res.json(suiteResults);
});

// Setup Vite or Static File Serving
async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LinkShield AI] Full-stack cybersecurity server running on port ${PORT}`);
  });
}

startServer();
