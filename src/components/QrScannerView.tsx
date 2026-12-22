import React, { useState, useRef, useEffect } from 'react';
import { 
  QrCode, 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  Image as ImageIcon,
  Copy,
  Check,
  RefreshCw
} from 'lucide-react';
import QRCode from 'qrcode';
import { decodeQrFromImageFile, QRDecodeResult } from '../services/qrScanner.ts';

interface QrScannerViewProps {
  onScanUrl: (url: string, source?: 'URL_INPUT' | 'QR_CODE') => Promise<void>;
  isScanning: boolean;
}

export const QrScannerView: React.FC<QrScannerViewProps> = ({
  onScanUrl,
  isScanning,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [decodeResult, setDecodeResult] = useState<QRDecodeResult | null>(null);
  const [isDecoding, setIsDecoding] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample QR codes data URLs generated for instant viva testing
  const [sampleQrs, setSampleQrs] = useState<Array<{
    title: string;
    payload: string;
    isUrl: boolean;
    dataUrl: string;
    note: string;
  }>>([]);

  useEffect(() => {
    // Generate sample QR code data URLs on mount
    const samples = [
      {
        title: 'Safe Academic Portal',
        payload: 'https://cs.stanford.edu/people/karpathy/',
        isUrl: true,
        note: 'Legitimate HTTPS institution site'
      },
      {
        title: 'Quishing Phishing Spoof',
        payload: 'https://paypal.com.verify-billing-update.attacker.xyz/login',
        isUrl: true,
        note: 'Brand spoofing disguised inside QR image'
      },
      {
        title: 'Raw IPv4 Gateway',
        payload: 'http://192.168.1.50/admin/login.php',
        isUrl: true,
        note: 'Direct numeric host bypassing DNS'
      },
      {
        title: 'Plain Text WiFi Matrix',
        payload: 'WIFI:S:CampusGuest;T:WPA;P:CyberSecurity2026;;',
        isUrl: false,
        note: 'Non-HTTP plain text payload test'
      }
    ];

    Promise.all(
      samples.map(async (s) => {
        try {
          const dataUrl = await QRCode.toDataURL(s.payload, {
            width: 200,
            margin: 2,
            color: {
              dark: '#0f172a',
              light: '#f8fafc',
            },
          });
          return { ...s, dataUrl };
        } catch {
          return { ...s, dataUrl: '' };
        }
      })
    ).then((res) => setSampleQrs(res));
  }, []);

  const handleProcessFile = async (file: File) => {
    setSelectedFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setIsDecoding(true);
    setDecodeResult(null);

    const result = await decodeQrFromImageFile(file);
    setDecodeResult(result);
    setIsDecoding(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleTestSample = async (sample: typeof sampleQrs[0]) => {
    if (!sample.dataUrl) return;
    try {
      setIsDecoding(true);
      setDecodeResult(null);
      setImagePreviewUrl(sample.dataUrl);

      // Convert dataUrl to blob/file
      const res = await fetch(sample.dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `${sample.title.toLowerCase().replace(/\s+/g, '_')}.png`, { type: 'image/png' });
      setSelectedFile(file);

      const result = await decodeQrFromImageFile(file);
      setDecodeResult(result);
    } finally {
      setIsDecoding(false);
    }
  };

  const handleCopyDecoded = () => {
    if (decodeResult?.rawText) {
      navigator.clipboard.writeText(decodeResult.rawText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleForwardToScan = () => {
    if (decodeResult?.rawText && decodeResult.isHttpUrl) {
      onScanUrl(decodeResult.rawText, 'QR_CODE');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-cyan-300 text-xs font-semibold mb-3">
          <QrCode className="w-3.5 h-3.5 text-cyan-400" />
          <span>Quishing (QR Phishing) Defense</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          QR Code Image Decoder &amp; Inspector
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-3xl leading-relaxed">
          Safely unpack and decode QR codes in client-side memory without auto-visiting the embedded target. 
          Web URLs are automatically verified and passed to the LinkShield security analysis pipeline.
        </p>
      </div>

      {/* Main Upload / Decoder Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Dropzone & Image Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center min-h-[280px] ${
              dragActive
                ? 'border-cyan-400 bg-cyan-950/30'
                : 'border-slate-700 hover:border-cyan-500/50 bg-slate-900/80 hover:bg-slate-900'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleFileInputChange}
              className="hidden"
            />

            {imagePreviewUrl ? (
              <div className="space-y-3">
                <div className="w-44 h-44 mx-auto rounded-xl overflow-hidden bg-white p-2 border border-slate-700 shadow-md flex items-center justify-center">
                  <img
                    src={imagePreviewUrl}
                    alt="Uploaded QR Code Preview"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  {selectedFile ? selectedFile.name : 'Sample QR Loaded'}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center space-x-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Choose Different Image</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-w-sm">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-950/80 border border-cyan-800/60 text-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/10">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Drop your QR code image here or <span className="text-cyan-400 underline">browse</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Supports PNG, JPG, JPEG, and WebP (up to 10MB)
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
            <Lock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Zero-execution sandbox: QR matrices are decoded in HTML5 Canvas memory without executing scripts.</span>
          </div>
        </div>

        {/* Right Column: Decoding Output & Actions */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>Decoded QR Payload</span>
                </h2>
                {decodeResult && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    decodeResult.success
                      ? 'bg-teal-950 text-teal-300 border border-teal-800/40'
                      : 'bg-rose-950 text-rose-300 border border-rose-800/40'
                  }`}>
                    {decodeResult.success ? 'Matrix Decoded' : 'Decode Failed'}
                  </span>
                )}
              </div>

              {isDecoding ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 font-mono">Extracting QR alignment patterns &amp; Reed-Solomon blocks...</p>
                </div>
              ) : decodeResult?.success ? (
                <div className="space-y-4">
                  {/* Status Banner */}
                  {decodeResult.isHttpUrl ? (
                    <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-800/50 flex items-start space-x-2.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-teal-200">Valid HTTP/HTTPS Web URL Discovered</p>
                        <p className="text-[11px] text-teal-300/80 mt-0.5">
                          Target can be routed into the LinkShield 13-rule heuristic engine.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800/50 flex items-start space-x-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-amber-200">Non-Web Text Payload</p>
                        <p className="text-[11px] text-amber-300/80 mt-0.5">
                          Payload is not an HTTP/HTTPS address (e.g. text/WiFi). Cannot run web phishing heuristics.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Raw Text Output Box */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Raw Decoded String:</span>
                      <button
                        onClick={handleCopyDecoded}
                        className="text-xs text-slate-300 hover:text-white flex items-center space-x-1"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-teal-300 break-all select-all max-h-36 overflow-y-auto">
                      {decodeResult.rawText}
                    </div>
                  </div>

                  {decodeResult.imageDimensions && (
                    <p className="text-[11px] text-slate-400 font-mono">
                      Image Resolution: {decodeResult.imageDimensions.width} × {decodeResult.imageDimensions.height} px
                    </p>
                  )}
                </div>
              ) : decodeResult?.error ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-800/50 text-rose-400 mx-auto flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">QR Decoding Unsuccessful</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      {decodeResult.error}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <ImageIcon className="w-10 h-10 mx-auto text-slate-600" />
                  <p className="text-xs">Upload an image or click a sample QR below to see decoded results.</p>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            {decodeResult?.success && decodeResult.isHttpUrl && (
              <div className="pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleForwardToScan}
                  disabled={isScanning}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-teal-500/20 disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {isScanning ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Scanning QR Target...</span>
                    </>
                  ) : (
                    <>
                      <span>Inspect Decoded URL with LinkShield</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preset Academic Sample QR Matrices */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <QrCode className="w-4 h-4 text-cyan-400" />
            <span>Evaluation Test Samples (No Camera or File Needed)</span>
          </h2>
          <span className="text-[11px] text-slate-400">Click to decode matrix live</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {sampleQrs.map((sample, idx) => (
            <div
              key={idx}
              onClick={() => handleTestSample(sample)}
              className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-cyan-500/50 hover:bg-slate-900 cursor-pointer transition-all flex items-center space-x-3 group"
            >
              {sample.dataUrl && (
                <div className="w-14 h-14 bg-white p-1 rounded-lg shrink-0 flex items-center justify-center border border-slate-700">
                  <img src={sample.dataUrl} alt={sample.title} className="w-full h-full object-contain" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors block truncate">
                  {sample.title}
                </span>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">
                  {sample.note}
                </span>
                <span className="text-[10px] text-cyan-400 font-medium inline-flex items-center space-x-1 mt-1">
                  <span>Decode Sample</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
