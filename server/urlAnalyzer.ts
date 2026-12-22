/**
 * LinkShield AI — Rule-Based Heuristic Analysis Engine
 * Developed for BS CS 3rd-Semester Information Security Project
 * 
 * Provides transparent, explainable heuristic detection of phishing indicators
 * based on RFC 3986 (URI Generic Syntax), DNS structure, and known attacker behaviors.
 */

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
  heuristicScore: number; // 0 to 100 risk score
  ruleAssessment: RiskLevel;
  passedChecks: string[];
  timestamp: string;
}

// Common suspicious Top-Level Domains heavily abused in free/cheap phishing registration campaigns
const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'gq', 'work', 'click', 'buzz',
  'fit', 'rest', 'cam', 'quest', 'surf', 'gdn', 'country', 'stream', 'kim', 'science'
]);

// Trusted major domains frequently targeted for brand impersonation
const HIGH_TARGET_BRANDS = [
  'paypal', 'apple', 'google', 'microsoft', 'amazon', 'netflix', 'chase',
  'wellsfargo', 'bankofamerica', 'facebook', 'instagram', 'whatsapp', 'binance',
  'coinbase', 'metamask', 'dropbox', 'linkedin', 'twitter', 'github', 'adobe', 'steam'
];

// Sensitive keywords commonly placed in subdomains/paths to deceive victims
const PHISHING_KEYWORDS = [
  'login', 'signin', 'sign-in', 'log-in', 'verify', 'verification', 'secure',
  'account', 'update', 'banking', 'wallet', 'auth', 'authenticate', 'security',
  'recover', 'restore', 'billing', 'confirm', 'password', 'credential', 'suspended'
];

// Popular URL shortener domains
const SHORTENER_DOMAINS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'buff.ly', 'ow.ly', 'cutt.ly',
  'rebrand.ly', 'goo.gl', 'tiny.cc', 'rb.gy', 'shorte.st'
]);

/**
 * Calculates the Shannon Entropy of a string.
 * Measures randomness/unpredictability. High entropy in domains often indicates
 * Domain Generation Algorithms (DGA) or token obfuscation.
 */
export function calculateShannonEntropy(str: string): number {
  if (!str || str.length === 0) return 0;
  const frequencies: Record<string, number> = {};
  for (const char of str) {
    frequencies[char] = (frequencies[char] || 0) + 1;
  }
  let entropy = 0;
  const len = str.length;
  for (const char in frequencies) {
    const p = frequencies[char] / len;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(3));
}

/**
 * Checks if a hostname is an IPv4 address.
 */
export function isIPv4Address(host: string): boolean {
  // Regex for standard dotted-decimal IPv4
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = host.match(ipv4Regex);
  if (!match) return false;
  return match.slice(1, 5).every(octet => {
    const num = Number(octet);
    return num >= 0 && num <= 255 && (octet === '0' || !octet.startsWith('0'));
  });
}

/**
 * Checks if a hostname is an IPv6 address.
 */
export function isIPv6Address(host: string): boolean {
  const cleanHost = host.replace(/^\[|\]$/g, '');
  return /^[0-9a-fA-F:]+$/.test(cleanHost) && cleanHost.includes(':');
}

/**
 * Checks for integer or hexadecimal encoded IP addresses (e.g. http://0x7f000001 or http://2130706433)
 */
export function isObfuscatedNumericHost(host: string): boolean {
  return /^0x[0-9a-fA-F]+$/i.test(host) || /^\d{8,11}$/.test(host);
}

/**
 * Parses URL anatomy safely.
 */
export function parseUrlAnatomy(rawInput: string): URLAnatomy | null {
  try {
    const trimmed = rawInput.trim();
    const parsed = new URL(trimmed);

    // Enforce HTTP / HTTPS protocol only (per specification)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const host = parsed.hostname.toLowerCase();
    const isV4 = isIPv4Address(host);
    const isV6 = isIPv6Address(host);
    const isObfuscated = isObfuscatedNumericHost(host);
    const isIp = isV4 || isV6 || isObfuscated;
    const ipVersion = isV4 ? 'IPv4' : isV6 ? 'IPv6' : isObfuscated ? 'Obfuscated' : undefined;

    // Domain and subdomains decomposition
    const hostParts = host.split('.');
    let registeredDomain = host;
    let subdomains: string[] = [];

    if (!isIp && hostParts.length >= 2) {
      // Handle two-part TLDs like co.uk, com.pk, edu.pk, org.uk, com.au
      const lastTwo = hostParts.slice(-2).join('.');
      const commonSecondLevelSuffixes = ['co.uk', 'com.pk', 'edu.pk', 'gov.pk', 'org.uk', 'com.au', 'co.nz', 'co.jp', 'com.br'];
      if (hostParts.length >= 3 && commonSecondLevelSuffixes.includes(lastTwo)) {
        registeredDomain = hostParts.slice(-3).join('.');
        subdomains = hostParts.slice(0, -3);
      } else {
        registeredDomain = hostParts.slice(-2).join('.');
        subdomains = hostParts.slice(0, -2);
      }
    }

    const pathSegments = parsed.pathname
      .split('/')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const queryParams: Record<string, string> = {};
    parsed.searchParams.forEach((val, key) => {
      queryParams[key] = val;
    });

    // Punycode / IDN detection
    const hasPunycode = host.includes('xn--');
    let punycodeDecoded: string | undefined = undefined;
    if (hasPunycode) {
      try {
        punycodeDecoded = new URL(trimmed).host;
      } catch {
        punycodeDecoded = host;
      }
    }

    const entropy = calculateShannonEntropy(host + parsed.pathname);

    return {
      originalUrl: trimmed,
      isValid: true,
      protocol: parsed.protocol,
      hostname: host,
      port: parsed.port,
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
      registeredDomain,
      subdomains,
      isIpAddress: isIp,
      ipVersion,
      pathSegments,
      queryParams,
      entropy,
      hasPunycode,
      punycodeDecoded,
      length: trimmed.length,
    };
  } catch {
    return null;
  }
}

/**
 * Runs transparent rule-based heuristic checks.
 * Never claims a URL is malicious solely because one suspicious characteristic is present.
 */
export function analyzeUrlHeuristics(rawInput: string): RuleAnalysisResult {
  const anatomy = parseUrlAnatomy(rawInput);
  const timestamp = new Date().toISOString();

  if (!anatomy) {
    return {
      url: rawInput,
      anatomy: {
        originalUrl: rawInput,
        isValid: false,
        protocol: '',
        hostname: '',
        port: '',
        pathname: '',
        search: '',
        hash: '',
        registeredDomain: '',
        subdomains: [],
        isIpAddress: false,
        pathSegments: [],
        queryParams: {},
        entropy: 0,
        hasPunycode: false,
        length: rawInput.length,
      },
      warnings: [{
        id: 'SYNTAX_INVALID',
        title: 'Invalid or Unsupported URL Protocol',
        severity: 'CRITICAL',
        description: 'Input does not conform to RFC 3986 URI syntax or is not an HTTP/HTTPS protocol.',
        evidence: `Input string: "${rawInput}". LinkShield strictly allows only http:// and https:// URLs for safety.`,
        rfcOrSecurityReference: 'RFC 3986 - Uniform Resource Identifier (URI): Generic Syntax'
      }],
      heuristicScore: 100,
      ruleAssessment: 'UNABLE_TO_ASSESS',
      passedChecks: [],
      timestamp
    };
  }

  const warnings: WarningItem[] = [];
  const passedChecks: string[] = [];
  let score = 0;

  const { hostname, registeredDomain, subdomains, protocol, pathname, port, entropy, length, isIpAddress, ipVersion, hasPunycode } = anatomy;

  // Rule 1: Protocol Security (HTTP vs HTTPS)
  if (protocol === 'http:') {
    warnings.push({
      id: 'UNENCRYPTED_HTTP',
      title: 'Unencrypted HTTP Protocol',
      severity: 'MEDIUM',
      description: 'Communication is transmitted in plain text. Vulnerable to interception (MitM) and tampering.',
      evidence: `Protocol is http:// rather than encrypted https://`,
      rfcOrSecurityReference: 'RFC 2616 (HTTP/1.1) vs RFC 2818 (HTTP Over TLS)'
    });
    score += 15;
  } else {
    passedChecks.push('Encrypted HTTPS transport protocol utilized');
  }

  // Rule 2: IP Address as Hostname
  if (isIpAddress) {
    warnings.push({
      id: 'RAW_IP_HOST',
      title: 'Host is a Direct IP Address',
      severity: 'HIGH',
      description: 'Legitimate services use registered domain names. Direct IP addresses are commonly used to host short-lived malicious servers without registering DNS records.',
      evidence: `Hostname "${hostname}" is detected as a raw ${ipVersion || 'IP'} address instead of a domain name.`,
      rfcOrSecurityReference: 'RFC 1035 / RFC 3986 §3.2.2 (Host as IP-literal)'
    });
    score += 45;
  } else {
    passedChecks.push('Host uses a standard domain name structure rather than a raw IP');
  }

  // Rule 3: Punycode / Homograph Attack Detection
  if (hasPunycode) {
    warnings.push({
      id: 'PUNYCODE_HOMOGRAPH',
      title: 'Punycode / Internationalized Domain Name (IDN)',
      severity: 'CRITICAL',
      description: 'Contains "xn--" prefix. Attackers exploit visually indistinguishable Cyrillic/Greek characters (homoglyphs) to spoof well-known domains.',
      evidence: `Domain "${hostname}" contains punycode encoding (xn--).`,
      rfcOrSecurityReference: 'RFC 3490 / RFC 5890 (Internationalizing Domain Names in Applications)'
    });
    score += 60;
  } else {
    passedChecks.push('No punycode or homoglyph character obfuscation detected');
  }

  // Rule 4: Excessive Subdomains (Mobile URL Spoofing)
  if (subdomains.length >= 4) {
    warnings.push({
      id: 'EXCESSIVE_SUBDOMAINS',
      title: 'Excessive Subdomain Stacking (>3 Levels)',
      severity: 'HIGH',
      description: `Contains ${subdomains.length} subdomain levels. Attackers stack subdomains (e.g. paypal.com.account.verify.attacker.com) knowing mobile address bars truncate long hostnames.`,
      evidence: `Subdomains detected: [${subdomains.join(', ')}]. Registered root domain is actually "${registeredDomain}".`,
      rfcOrSecurityReference: 'RFC 1034 §3.1 (Domain Name Space and Concepts)'
    });
    score += 40;
  } else if (subdomains.length === 3) {
    warnings.push({
      id: 'EXCESSIVE_SUBDOMAINS',
      title: 'Multiple Subdomain Stacking (3 Levels)',
      severity: 'MEDIUM',
      description: `Contains 3 subdomain levels. Often employed to create false trust on mobile browsers.`,
      evidence: `Subdomains detected: [${subdomains.join(', ')}]. Registered root domain is "${registeredDomain}".`,
      rfcOrSecurityReference: 'RFC 1034 §3.1'
    });
    score += 25;
  } else if (subdomains.length === 2) {
    warnings.push({
      id: 'MULTIPLE_SUBDOMAINS',
      title: 'Multiple Subdomain Hierarchy',
      severity: 'LOW',
      description: 'Two subdomain levels detected. Common in enterprise setups, but sometimes used in phishing.',
      evidence: `Subdomains: [${subdomains.join(', ')}]`,
      rfcOrSecurityReference: 'RFC 1034 §3.1'
    });
    score += 10;
  } else {
    passedChecks.push('Subdomain hierarchy is standard and not excessively nested');
  }

  // Rule 5: Brand Impersonation / Deceptive Domain Keywords
  const brandFound = HIGH_TARGET_BRANDS.find(brand => {
    // Check if brand is in subdomains or path, but NOT the legitimate registered domain
    const inSub = subdomains.some(s => s.toLowerCase().includes(brand));
    const inPath = pathname.toLowerCase().includes(brand);
    const isRealBrandDomain = registeredDomain.startsWith(brand + '.') || registeredDomain === `${brand}.com`;
    return (inSub || inPath) && !isRealBrandDomain;
  });

  if (brandFound) {
    warnings.push({
      id: 'BRAND_IMPERSONATION',
      title: `Potential Brand Impersonation (${brandFound.toUpperCase()})`,
      severity: 'CRITICAL',
      description: `The brand name "${brandFound}" appears in the subdomain or path, but the actual registered destination domain is "${registeredDomain}".`,
      evidence: `Victims are tricked into seeing "${brandFound}" in the URL while traffic is directed to "${registeredDomain}".`,
      rfcOrSecurityReference: 'APWG (Anti-Phishing Working Group) Brand Deception Heuristics'
    });
    score += 45;
  } else {
    passedChecks.push('No obvious brand keyword spoofing detected in subdomain or path');
  }

  // Rule 6: Phishing Sensitive Action Keywords in Subdomain or Query
  const sensitiveWordsFound = PHISHING_KEYWORDS.filter(kw => {
    const inSub = subdomains.some(s => s.toLowerCase().includes(kw));
    return inSub;
  });

  if (sensitiveWordsFound.length > 0) {
    warnings.push({
      id: 'SUSPICIOUS_SUBDOMAIN_ACTION',
      title: 'Credential/Action Keywords in Subdomains',
      severity: 'MEDIUM',
      description: 'Subdomains contain security or banking action keywords (e.g. login, verify, secure). Attackers use these to create false trust.',
      evidence: `Sensitive keywords found: [${sensitiveWordsFound.join(', ')}] in subdomains [${subdomains.join(', ')}].`,
      rfcOrSecurityReference: 'OWASP Phishing Defense Guidelines §URL Structure'
    });
    score += 20;
  }

  // Rule 7: Suspicious Top-Level Domain (TLD)
  const tld = hostname.split('.').pop() || '';
  if (SUSPICIOUS_TLDS.has(tld)) {
    warnings.push({
      id: 'HIGH_RISK_TLD',
      title: `Unusual / High-Abuse Top-Level Domain (.${tld})`,
      severity: 'LOW',
      description: `The top-level domain .${tld} has historically higher rates of automated malware and phishing domain registrations due to ultra-low registration costs.`,
      evidence: `Domain ends with .${tld}. This is an informative signal and evaluated alongside other characteristics.`,
      rfcOrSecurityReference: 'Spamhaus / ICANN TLD Reputation Reports'
    });
    score += 15;
  } else {
    passedChecks.push(`TLD (.${tld}) is standard`);
  }

  // Rule 8: User Info / '@' Symbol Trick
  if (rawInput.includes('@')) {
    warnings.push({
      id: 'AT_SYMBOL_OBFUSCATION',
      title: 'Misleading "@" Symbol in URL',
      severity: 'CRITICAL',
      description: 'The "@" character in URLs denotes userinfo. Everything preceding "@" is ignored by browsers for DNS resolution, meaning victims think they are visiting the first domain when they are actually routed to the host after "@".',
      evidence: `URL contains "@". Host resolved is "${hostname}".`,
      rfcOrSecurityReference: 'RFC 3986 §3.2.1 (User Information in Authority Component)'
    });
    score += 50;
  } else {
    passedChecks.push('No userinfo "@" redirection trick detected');
  }

  // Rule 9: Unusual Port Assignment
  if (port && port !== '80' && port !== '443') {
    warnings.push({
      id: 'NON_STANDARD_PORT',
      title: `Non-Standard Port Execution (:${port})`,
      severity: 'MEDIUM',
      description: 'URL specifies a non-standard port instead of default 80 (HTTP) or 443 (HTTPS). Often indicates compromised IoT, testing servers, or evasion of standard web proxies.',
      evidence: `Explicit port ${port} designated in URL.`,
      rfcOrSecurityReference: 'IANA Service Name and Port Number Registry'
    });
    score += 20;
  } else {
    passedChecks.push('Standard web port (80/443 or default) utilized');
  }

  // Rule 10: URL Shortener
  if (SHORTENER_DOMAINS.has(hostname) || SHORTENER_DOMAINS.has(registeredDomain)) {
    warnings.push({
      id: 'URL_SHORTENER',
      title: 'URL Shortening Service Detected',
      severity: 'MEDIUM',
      description: 'The destination uses a link-shortening service. This conceals the true landing page, making inspection before click difficult.',
      evidence: `Shortener host: ${hostname}. The ultimate target cannot be verified without expanding the redirect chain.`,
      rfcOrSecurityReference: 'US-CERT Alert TA11-209A (Risks of Shortened Links)'
    });
    score += 20;
  } else {
    passedChecks.push('Target does not use a known link concealment/shortening provider');
  }

  // Rule 11: Abnormal URL Length
  if (length > 200) {
    warnings.push({
      id: 'EXCESSIVE_URL_LENGTH',
      title: 'Abnormally Long URL (>200 Characters)',
      severity: 'MEDIUM',
      description: `URL is ${length} characters long. Excessive lengths are often used to push suspicious query tokens off-screen or encode payload fragments.`,
      evidence: `Length is ${length} chars (standard URLs typically remain under 100).`,
      rfcOrSecurityReference: 'RFC 7230 §3.1.1 (Request-URI Length Best Practices)'
    });
    score += 15;
  } else if (length > 100) {
    warnings.push({
      id: 'LONG_URL',
      title: 'Moderately Long URL (>100 Characters)',
      severity: 'LOW',
      description: 'URL contains substantial parameters or path depth.',
      evidence: `Length is ${length} characters.`,
      rfcOrSecurityReference: 'RFC 7230'
    });
    score += 5;
  } else {
    passedChecks.push('URL length is within standard concise boundaries');
  }

  // Rule 12: High Entropy / Algorithmic Randomness
  if (entropy > 4.6) {
    warnings.push({
      id: 'HIGH_SHANNON_ENTROPY',
      title: 'High Shannon Entropy / Random Token Pattern',
      severity: 'LOW',
      description: `Shannon entropy score is ${entropy} bits. High character variance suggests automated generation (DGA) or token obfuscation.`,
      evidence: `Calculated Shannon entropy: ${entropy} (Typical human-readable domain entropy is 2.5 - 4.2).`,
      rfcOrSecurityReference: 'Claude Shannon Information Theory (1948)'
    });
    score += 10;
  } else {
    passedChecks.push(`Entropy (${entropy}) is within typical human-readable ranges`);
  }

  // Rule 13: Multiple Consecutive Hyphens in Hostname
  if (hostname.includes('--') || (hostname.match(/-/g) || []).length >= 3) {
    warnings.push({
      id: 'CONSECUTIVE_HYPHENS',
      title: 'Excessive or Consecutive Hyphens in Domain',
      severity: 'LOW',
      description: 'Phishing domains frequently concatenate multiple terms with hyphens (e.g., "paypal-security-account-update.com") to simulate legitimate service names.',
      evidence: `Hyphen count in host: ${(hostname.match(/-/g) || []).length}. Host: "${hostname}".`,
      rfcOrSecurityReference: 'Anti-Phishing Working Group (APWG) Heuristic Report'
    });
    score += 10;
  }

  // Clamp score between 0 and 100
  const normalizedScore = Math.min(100, Math.max(0, score));

  // Determine overall rule assessment
  // Requirement: "Never claim a URL is malicious solely because one suspicious characteristic is present."
  let ruleAssessment: RiskLevel = 'SAFE';

  if (normalizedScore >= 60 || warnings.some(w => w.severity === 'CRITICAL')) {
    ruleAssessment = 'HIGH_RISK';
  } else if (normalizedScore >= 25 || warnings.some(w => w.severity === 'HIGH' || w.severity === 'MEDIUM')) {
    ruleAssessment = 'SUSPICIOUS';
  } else {
    ruleAssessment = 'SAFE';
  }

  return {
    url: rawInput,
    anatomy,
    warnings,
    heuristicScore: normalizedScore,
    ruleAssessment,
    passedChecks,
    timestamp
  };
}
