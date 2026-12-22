/**
 * LinkShield AI — External Threat Intelligence Service
 * Developed for BS CS 3rd-Semester Information Security Project
 * 
 * Provides an optional server-side integration point for recognized URL threat-intelligence
 * feeds (e.g. Google Safe Browsing Lookup API v4).
 * 
 * Adheres strictly to security and project requirements:
 * - Reads credentials strictly from server environment secrets (SAFE_BROWSING_API_KEY).
 * - Never exposes keys to frontend code.
 * - Never fabricates fake scan results or hardcodes mock successful responses.
 * - When credentials are unavailable, accurately returns "Not Configured".
 * - Handles timeouts, network failures, and invalid payloads gracefully.
 */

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

export async function checkThreatIntelligence(targetUrl: string): Promise<ThreatIntelligenceResult> {
  const apiKey = process.env.SAFE_BROWSING_API_KEY;
  const checkedAt = new Date().toISOString();

  // If no API key is supplied, return truthful unconfigured status
  if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_KEY_HERE') {
    return {
      isConfigured: false,
      serviceName: 'Google Safe Browsing API v4',
      status: 'NOT_CONFIGURED',
      details: 'External threat verification is not configured on this server. Set SAFE_BROWSING_API_KEY in server secrets to enable live feed lookups.',
      threatTypesDetected: [],
      matchedThreatsCount: 0,
      providerNote: 'To connect a live global blacklist, supply a valid Google Safe Browsing API key in the server environment.',
      checkedAt,
    };
  }

  // Real Google Safe Browsing Lookup API v4 call
  try {
    const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`;
    const requestBody = {
      client: {
        clientId: 'linkshield-ai-detector',
        clientVersion: '1.0.0',
      },
      threatInfo: {
        threatTypes: [
          'MALWARE',
          'SOCIAL_ENGINEERING',
          'UNWANTED_SOFTWARE',
          'POTENTIALLY_HARMFUL_APPLICATION',
        ],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url: targetUrl }],
      },
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 second timeout

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.status === 429) {
      return {
        isConfigured: true,
        serviceName: 'Google Safe Browsing API v4',
        status: 'RATE_LIMITED',
        details: 'Threat intelligence API rate limit reached (HTTP 429). Unable to query feed currently.',
        threatTypesDetected: [],
        matchedThreatsCount: 0,
        providerNote: 'Rate limit encountered on live threat intelligence provider.',
        checkedAt,
      };
    }

    if (!res.ok) {
      const errText = await res.text();
      return {
        isConfigured: true,
        serviceName: 'Google Safe Browsing API v4',
        status: 'ERROR',
        details: `External feed responded with HTTP ${res.status}: ${errText.substring(0, 150)}`,
        threatTypesDetected: [],
        matchedThreatsCount: 0,
        providerNote: 'Threat intelligence query could not be completed by external server.',
        checkedAt,
      };
    }

    const data = await res.json() as { matches?: Array<{ threatType: string; platformType: string }> };

    if (data.matches && data.matches.length > 0) {
      const detected = Array.from(new Set(data.matches.map(m => m.threatType)));
      return {
        isConfigured: true,
        serviceName: 'Google Safe Browsing API v4',
        status: 'MALICIOUS',
        details: `CONFIRMED THREAT: Listed on Google Safe Browsing blacklists as [${detected.join(', ')}].`,
        threatTypesDetected: detected,
        matchedThreatsCount: data.matches.length,
        providerNote: 'Direct match confirmed in global threat intelligence database.',
        checkedAt,
      };
    }

    return {
      isConfigured: true,
      serviceName: 'Google Safe Browsing API v4',
      status: 'CLEAN',
      details: 'No known match found in Google Safe Browsing threat lists.',
      threatTypesDetected: [],
      matchedThreatsCount: 0,
      providerNote: 'Absence of an entry does not guarantee the URL is safe (newly registered phishing sites often lag blacklist ingestion by 24-48 hours).',
      checkedAt,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown network failure';
    return {
      isConfigured: true,
      serviceName: 'Google Safe Browsing API v4',
      status: 'ERROR',
      details: `Network communication error with threat feed: ${message}`,
      threatTypesDetected: [],
      matchedThreatsCount: 0,
      providerNote: 'Graceful degradation: Heuristic analysis remains operational.',
      checkedAt,
    };
  }
}
