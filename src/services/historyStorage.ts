/**
 * LinkShield AI — Local Security History Storage Service
 * Stores past scan summaries in browser storage without authentication or database.
 * Never stores API keys or confidential credentials.
 */

import { ScanReport } from '../types/security.ts';

const STORAGE_KEY = 'linkshield_scan_history_v1';
const MAX_ENTRIES = 50;

export interface HistoryItem {
  id: string;
  url: string;
  source: 'URL_INPUT' | 'QR_CODE';
  overallAssessment: 'SAFE' | 'SUSPICIOUS' | 'HIGH_RISK' | 'UNABLE_TO_ASSESS';
  overallRiskScore: number;
  warningsCount: number;
  criticalWarningsCount: number;
  timestamp: string;
  reportSnapshot: ScanReport;
}

export function getScanHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err) {
    console.error('Failed to read scan history from storage:', err);
    return [];
  }
}

export function saveScanToHistory(report: ScanReport): void {
  try {
    const existing = getScanHistory();
    // Avoid exact duplicate on top if scanned seconds ago
    const filtered = existing.filter(item => item.url !== report.url || item.timestamp !== report.timestamp);

    const historyItem: HistoryItem = {
      id: report.id,
      url: report.url,
      source: report.source,
      overallAssessment: report.overallAssessment,
      overallRiskScore: report.overallRiskScore,
      warningsCount: report.heuristics.warnings.length,
      criticalWarningsCount: report.heuristics.warnings.filter(w => w.severity === 'CRITICAL' || w.severity === 'HIGH').length,
      timestamp: report.timestamp,
      reportSnapshot: report,
    };

    const updated = [historyItem, ...filtered].slice(0, MAX_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to write scan history to storage:', err);
  }
}

export function deleteHistoryItem(id: string): HistoryItem[] {
  try {
    const existing = getScanHistory();
    const updated = existing.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to delete history item:', err);
    return getScanHistory();
  }
}

export function clearAllHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear history:', err);
  }
}
