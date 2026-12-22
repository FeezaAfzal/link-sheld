/**
 * LinkShield AI — Rule Analysis Unit Test Suite
 * BS Computer Science 3rd-Semester Information Security
 * 
 * Verifies all heuristic rules, boundary conditions, edge cases,
 * and RFC 3986 compliance.
 */

import { analyzeUrlHeuristics, parseUrlAnatomy } from './urlAnalyzer.ts';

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

export function runRuleUnitTests(): TestSuiteSummary {
  const tests: Array<{
    id: string;
    name: string;
    url: string;
    expectedRisk: 'SAFE' | 'SUSPICIOUS' | 'HIGH_RISK' | 'UNABLE_TO_ASSESS';
    expectedRuleId?: string;
    description: string;
  }> = [
    {
      id: 'TC-01',
      name: 'Legitimate Secure Service',
      url: 'https://www.google.com/search?q=cybersecurity',
      expectedRisk: 'SAFE',
      description: 'Standard HTTPS connection on registered domain should pass heuristic checks cleanly.',
    },
    {
      id: 'TC-02',
      name: 'Direct Raw IPv4 Host',
      url: 'http://192.168.1.50/admin/login.php',
      expectedRisk: 'HIGH_RISK',
      expectedRuleId: 'RAW_IP_HOST',
      description: 'Direct numeric IP hostname indicates bypass of legitimate DNS registration.',
    },
    {
      id: 'TC-03',
      name: 'Brand Impersonation in Subdomain',
      url: 'https://paypal.com.verify-billing-update.attacker.xyz/login',
      expectedRisk: 'HIGH_RISK',
      expectedRuleId: 'BRAND_IMPERSONATION',
      description: 'Attacker placing "paypal" in subdomain on unrelated registered root domain.',
    },
    {
      id: 'TC-04',
      name: 'Misleading "@" Symbol Userinfo Trick',
      url: 'https://google.com@phishing-target.net/account',
      expectedRisk: 'HIGH_RISK',
      expectedRuleId: 'AT_SYMBOL_OBFUSCATION',
      description: 'RFC 3986 treats everything before "@" as credentials, routing to the host after "@".',
    },
    {
      id: 'TC-05',
      name: 'Excessive Subdomain Stacking (>3 levels)',
      url: 'https://login.secure.support.auth.portal.badsite.com/verify',
      expectedRisk: 'HIGH_RISK',
      expectedRuleId: 'EXCESSIVE_SUBDOMAINS',
      description: 'Multiple nested subdomains designed to conceal true domain on mobile browsers.',
    },
    {
      id: 'TC-06',
      name: 'URL Shortener Concealment',
      url: 'https://bit.ly/3xY7zLp',
      expectedRisk: 'SUSPICIOUS',
      expectedRuleId: 'URL_SHORTENER',
      description: 'Shortener obscures final destination; flagged as suspicious requiring caution.',
    },
    {
      id: 'TC-07',
      name: 'Non-Standard Port Execution',
      url: 'http://my-banking-system.com:8443/auth',
      expectedRisk: 'SUSPICIOUS',
      expectedRuleId: 'NON_STANDARD_PORT',
      description: 'Service running on non-standard port 8443 without default web port structure.',
    },
    {
      id: 'TC-08',
      name: 'Punycode / Homograph Cyrillic Domain',
      url: 'https://xn--pple-43d.com/login',
      expectedRisk: 'HIGH_RISK',
      expectedRuleId: 'PUNYCODE_HOMOGRAPH',
      description: 'IDN punycode prefix (xn--) used for visual spoofing of character glyphs.',
    },
    {
      id: 'TC-09',
      name: 'Unencrypted HTTP Protocol',
      url: 'http://login.secure-service.net/credentials',
      expectedRisk: 'SUSPICIOUS',
      expectedRuleId: 'UNENCRYPTED_HTTP',
      description: 'Plaintext HTTP transmission flagged for potential credential interception.',
    },
    {
      id: 'TC-10',
      name: 'Unsupported Protocol / Invalid Syntax',
      url: 'javascript:alert(document.cookie)',
      expectedRisk: 'UNABLE_TO_ASSESS',
      expectedRuleId: 'SYNTAX_INVALID',
      description: 'Non-HTTP protocol rejected immediately per LinkShield safety boundary.',
    },
    {
      id: 'TC-11',
      name: 'High Abuse Top-Level Domain',
      url: 'http://free-crypto-giveaway.top/claim',
      expectedRisk: 'SUSPICIOUS',
      expectedRuleId: 'HIGH_RISK_TLD',
      description: 'Combination of HTTP and high-abuse TLD (.top) elevates overall risk to suspicious.',
    },
    {
      id: 'TC-12',
      name: 'Academic / Educational Domain',
      url: 'https://cs.stanford.edu/people/karpathy/',
      expectedRisk: 'SAFE',
      description: 'Educational institution URL complies with proper domain hierarchy and SSL.',
    },
  ];

  const results: TestCaseResult[] = tests.map(tc => {
    const scan = analyzeUrlHeuristics(tc.url);
    const ruleFound = tc.expectedRuleId
      ? scan.warnings.some(w => w.id === tc.expectedRuleId)
      : true;

    const riskMatches = scan.ruleAssessment === tc.expectedRisk;
    const passed = riskMatches && ruleFound;

    return {
      id: tc.id,
      name: tc.name,
      inputUrl: tc.url,
      expectedRisk: tc.expectedRisk,
      actualRisk: scan.ruleAssessment,
      expectedRuleId: tc.expectedRuleId,
      ruleFound,
      passed,
      explanation: tc.description,
    };
  });

  const passedCount = results.filter(r => r.passed).length;

  return {
    total: tests.length,
    passed: passedCount,
    failed: tests.length - passedCount,
    results,
    executedAt: new Date().toISOString(),
  };
}
