export type RiskLevel = 'SAFE' | 'SUSPICIOUS' | 'HIGH_RISK' | 'UNABLE_TO_ASSESS';

export interface WarningItem {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  description: string;
  evidence: string;
  rfcOrSecurityReference: string;
}

export interface URLAnatomy {
  originalUrl: string;
  isValid: boolean;
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  registeredDomain: string;
  subdomains: string[];
  isIpAddress: boolean;
  ipVersion?: 'IPv4' | 'IPv6' | 'Obfuscated';
  pathSegments: string[];
  queryParams: Record<string, string>;
  entropy: number;
  hasPunycode: boolean;
  punycodeDecoded?: string;
  length: number;
}

export interface RuleAnalysisResult {
  url: string;
  anatomy: URLAnatomy;
  warnings: WarningItem[];
  heuristicScore: number;
  ruleAssessment: RiskLevel;
  passedChecks: string[];
  timestamp: string;
}

export interface MLFeatureVector {
  url_length: number;
  domain_length: number;
  path_length: number;
  subdomain_count: number;
  has_ip_host: number;
  is_https: number;
  digit_count: number;
  digit_ratio: number;
  special_char_count: number;
  hyphen_count: number;
  shannon_entropy: number;
  query_param_count: number;
  has_at_symbol: number;
  has_punycode: number;
  path_depth: number;
  non_standard_port: number;
}

export interface MLClassifierResult {
  isConfigured: boolean;
  status: 'NOT_CONFIGURED' | 'ACTIVE_MODEL_LOADED' | 'EVALUATION_ERROR';
  modelType: string;
  architectureDescription: string;
  featureVector: MLFeatureVector;
  featureDescriptions: Record<string, string>;
  predictedClass: string | null;
  confidenceScore: number | null;
  note: string;
}

export interface ThreatIntelligenceResult {
  isConfigured: boolean;
  serviceName: string;
  status: 'CLEAN' | 'MALICIOUS' | 'SUSPICIOUS' | 'NOT_CONFIGURED' | 'ERROR' | 'RATE_LIMITED';
  details: string;
  threatTypesDetected: string[];
  matchedThreatsCount: number;
  providerNote: string;
  checkedAt: string;
}

export interface AIExplanationResult {
  executiveSummary: string;
  keyFindings: string[];
  attackVectorExplanation: string;
  recommendedActions: string[];
  isAiGenerated: boolean;
  modelUsed?: string;
  generatedAt: string;
  errorNote?: string;
}

export interface ScanReport {
  id: string;
  url: string;
  source: 'URL_INPUT' | 'QR_CODE';
  overallAssessment: RiskLevel;
  assessmentLabel: string;
  overallRiskScore: number;
  disclaimer: string;
  heuristics: RuleAnalysisResult;
  mlClassifier: MLClassifierResult;
  threatIntel: ThreatIntelligenceResult;
  aiExplanation: AIExplanationResult;
  timestamp: string;
}

export interface SystemStatus {
  appName: string;
  version: string;
  environment: string;
  engines: {
    heuristicEngine: {
      status: string;
      rulesCount: number;
      rfcStandard: string;
    };
    geminiAiExplainer: {
      status: string;
      model: string;
      keyConfigured: boolean;
      note: string;
    };
    machineLearningClassifier: {
      status: string;
      pipeline: string;
      isConfigured: boolean;
      note: string;
    };
    threatIntelligence: {
      status: string;
      provider: string;
      keyConfigured: boolean;
      note: string;
    };
  };
  timestamp: string;
}

export interface TestCaseResult {
  id: string;
  name: string;
  inputUrl: string;
  expectedRisk: string;
  actualRisk: string;
  expectedRuleId?: string;
  ruleFound: boolean;
  passed: boolean;
  explanation: string;
}

export interface TestSuiteSummary {
  total: number;
  passed: number;
  failed: number;
  results: TestCaseResult[];
  executedAt: string;
}
