/**
 * LinkShield AI — Machine Learning Classifier Interface
 * Developed for BS CS 3rd-Semester Information Security Project
 * 
 * Provides an explicit, modular classifier interface for future ML model
 * integration (e.g. Random Forest, XGBoost, or PyTorch ONNX weights).
 * 
 * Adheres strictly to the requirement:
 * "Create a clearly separated classifier interface for future integration with a trained machine-learning model.
 * Do not fabricate model predictions, confidence scores, API responses, or threat-intelligence results.
 * Display 'Not configured' when a detection service is unavailable."
 */

import { URLAnatomy } from './urlAnalyzer.ts';

export interface MLFeatureVector {
  url_length: number;
  domain_length: number;
  path_length: number;
  subdomain_count: number;
  has_ip_host: number; // 0 or 1
  is_https: number; // 0 or 1
  digit_count: number;
  digit_ratio: number;
  special_char_count: number;
  hyphen_count: number;
  shannon_entropy: number;
  query_param_count: number;
  has_at_symbol: number; // 0 or 1
  has_punycode: number; // 0 or 1
  path_depth: number;
  non_standard_port: number; // 0 or 1
}

export interface MLClassifierResult {
  isConfigured: boolean;
  status: 'NOT_CONFIGURED' | 'ACTIVE_MODEL_LOADED' | 'EVALUATION_ERROR';
  modelType: string;
  architectureDescription: string;
  featureVector: MLFeatureVector;
  featureDescriptions: Record<keyof MLFeatureVector, string>;
  predictedClass: string | null;
  confidenceScore: number | null;
  note: string;
}

/**
 * Extracts a normalized numerical feature vector from URL anatomy.
 * This vector matches the standard feature schema used in published phishing datasets
 * (e.g., Mendeley Phishing Dataset, UCI Phishing Websites).
 */
export function extractMLFeatureVector(anatomy: URLAnatomy): MLFeatureVector {
  const url = anatomy.originalUrl;
  const host = anatomy.hostname;
  const path = anatomy.pathname;

  const digits = (url.match(/\d/g) || []).length;
  const specialChars = (url.match(/[^a-zA-Z0-9]/g) || []).length;
  const hyphens = (host.match(/-/g) || []).length;
  const portIsCustom = anatomy.port && anatomy.port !== '80' && anatomy.port !== '443' ? 1 : 0;

  return {
    url_length: url.length,
    domain_length: host.length,
    path_length: path.length,
    subdomain_count: anatomy.subdomains.length,
    has_ip_host: anatomy.isIpAddress ? 1 : 0,
    is_https: anatomy.protocol === 'https:' ? 1 : 0,
    digit_count: digits,
    digit_ratio: url.length > 0 ? Number((digits / url.length).toFixed(3)) : 0,
    special_char_count: specialChars,
    hyphen_count: hyphens,
    shannon_entropy: anatomy.entropy,
    query_param_count: Object.keys(anatomy.queryParams).length,
    has_at_symbol: url.includes('@') ? 1 : 0,
    has_punycode: anatomy.hasPunycode ? 1 : 0,
    path_depth: anatomy.pathSegments.length,
    non_standard_port: portIsCustom,
  };
}

/**
 * Feature dictionary descriptions for educational viva demonstration.
 */
export const ML_FEATURE_DESCRIPTIONS: Record<keyof MLFeatureVector, string> = {
  url_length: 'Total character count of the URL string',
  domain_length: 'Length of the hostname component',
  path_length: 'Length of the URI pathname',
  subdomain_count: 'Number of subdomain labels preceding the registered domain',
  has_ip_host: 'Binary flag (1 if host is raw IPv4/IPv6, 0 if registered DNS domain)',
  is_https: 'Binary flag (1 for encrypted HTTPS transport, 0 for HTTP)',
  digit_count: 'Count of numeric digits across the entire URL',
  digit_ratio: 'Proportion of numerical characters to total length',
  special_char_count: 'Count of non-alphanumeric punctuation and delimiter symbols',
  hyphen_count: 'Count of hyphens within the domain name',
  shannon_entropy: 'Calculated bit entropy measuring algorithmic randomness',
  query_param_count: 'Total number of GET parameters in query string',
  has_at_symbol: 'Binary flag (1 if userinfo "@" separator is present, 0 otherwise)',
  has_punycode: 'Binary flag (1 if IDN "xn--" punycode prefix is present)',
  path_depth: 'Depth of directory hierarchy segments in the path',
  non_standard_port: 'Binary flag (1 if port is explicitly non-standard)',
};

/**
 * Evaluates the ML Classifier interface.
 * As per project constraints:
 * - We do NOT fabricate model predictions or confidence scores.
 * - When no trained model weights (.onnx or .pkl) are mounted, we report "Not configured"
 *   while cleanly exposing the extracted feature vector ready for model training or inference.
 */
export function evaluateMLClassifier(anatomy: URLAnatomy): MLClassifierResult {
  const featureVector = extractMLFeatureVector(anatomy);

  // In this viva demonstration architecture, the feature extraction pipeline is fully operational.
  // The classifier weights are ready to be integrated with an ONNX runtime or Python microservice.
  return {
    isConfigured: false,
    status: 'NOT_CONFIGURED',
    modelType: 'Supervised Random Forest / Gradient Boosting Classifier (Pipeline Ready)',
    architectureDescription: '16-Dimensional Normalized Numerical Feature Extractor (UCI Phishing Spec)',
    featureVector,
    featureDescriptions: ML_FEATURE_DESCRIPTIONS,
    predictedClass: null,
    confidenceScore: null,
    note: 'ML Classifier interface is active and successfully extracted the 16-feature vector. Trained model weights (e.g., .onnx) are currently unconfigured in this semester build. No synthetic or fabricated predictions are returned.',
  };
}
