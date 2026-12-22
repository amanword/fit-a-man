import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Dumbbell,
  History,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  Wind,
} from 'lucide-react';
import { GYM_MACHINES } from '../data/machines';
import { GymMachine, MachineScanResult, TabId, UserProfile } from '../types';
import {
  identifyMachineFromImage,
  machineToScanResult,
} from '../utils/machineVision';

interface ScannerViewProps {
  profile: UserProfile;
  scanHistory: MachineScanResult[];
  onSaveScan: (result: MachineScanResult) => void;
  onNavigate: (tab: TabId) => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  profile,
  scanHistory,
  onSaveScan,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MachineScanResult | null>(
    scanHistory[0] ?? null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const liveAiReady =
    (profile.visionProvider === 'gemini' || profile.visionProvider === 'openai') &&
    profile.visionApiKey.trim().length > 8;

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setPreviewUrl(dataUrl);
      setIsScanning(true);
      try {
        const identified = await identifyMachineFromImage(
          dataUrl,
          file.name,
          profile
        );
        setResult(identified);
        onSaveScan(identified);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not identify the image. Please try again.'
        );
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const handleSelectMachine = (machine: GymMachine, source: 'demo' | 'manual') => {
    setError(null);
    setPreviewUrl(null);
    const res = machineToScanResult(machine, source, undefined, source === 'manual' ? 1 : 0.95);
    setResult(res);
    onSaveScan(res);
  };

  const filteredMachines = GYM_MACHINES.filter((m) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.keywords.some((k) => k.includes(q))
    );
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900">
            Gym Machine Identifier
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Snap or upload a photo of any gym machine to identify its name and learn exactly how to exercise on it.
          </p>
        </div>
        <button
          onClick={() => onNavigate('profile')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer self-start sm:self-auto ${
            liveAiReady
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {liveAiReady
            ? `Live AI Vision (${profile.visionProvider === 'gemini' ? 'Gemini' : 'OpenAI'})`
            : 'Demo Mode • Connect AI Key in Profile'}
        </button>
      </div>

      {/* Upload / Camera Dropzone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative rounded-3xl border-2 border-dashed p-6 transition-all text-center overflow-hidden ${
              isDragging
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-stone-300 bg-white hover:border-stone-400'
            }`}
          >
            {/* Hidden Inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden bg-stone-900 aspect-4/3 mb-4">
                <img
                  src={previewUrl}
                  alt="Uploaded gym machine"
                  className="w-full h-full object-cover"
                />
                {isScanning && (
                  <div className="absolute inset-0 bg-stone-950/45 flex flex-col items-center justify-center text-white">
                    <div className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.9)] animate-scan-line" />
                    <Sparkles className="w-7 h-7 text-emerald-300 mb-2 animate-pulse" />
                    <span className="text-sm font-semibold">Identifying machine…</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-6">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-8 h-8" />
                </div>
                <h2 className="font-display font-bold text-lg text-stone-900">
                  Post a Gym Machine Photo
                </h2>
                <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                  Take a picture with your camera or drag and drop an image here.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isScanning}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" /> Take Photo
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Upload Image
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-left">
                {error}
              </div>
            )}

            {!liveAiReady && (
              <div className="mt-4 p-3 rounded-xl bg-stone-50 border border-stone-200 text-left flex items-start gap-2 text-[11px] text-stone-600">
                <Info className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span>
                  Running in <strong>Demo Mode</strong>. Add a free Gemini or OpenAI Vision API key in{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('profile')}
                    className="underline font-semibold text-emerald-700 cursor-pointer"
                  >
                    Profile Settings
                  </button>{' '}
                  for live AI identification of any real gym photo.
                </span>
              </div>
            )}
          </div>

          {/* Quick Demo Buttons */}
          <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
              Try a Sample Machine
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {GYM_MACHINES.slice(0, 6).map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleSelectMachine(m, 'demo')}
                  className={`p-3 rounded-xl bg-gradient-to-br ${m.sampleBg} text-white text-left hover:opacity-95 transition-opacity cursor-pointer`}
                >
                  <div className="text-[10px] uppercase tracking-wider text-white/70">
                    {m.category}
                  </div>
                  <div className="text-xs font-bold mt-0.5">{m.sampleLabel}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Scan History */}
          {scanHistory.length > 0 && (
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" /> Recent Scans
              </h3>
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {scanHistory.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setResult(item)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      result?.id === item.id
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700'
                    }`}
                  >
                    <span className="font-semibold truncate">{item.machineName}</span>
                    <span className="text-[10px] text-stone-400 shrink-0">
                      {item.timestamp}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Identification Result & How-to Guide */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-xs">
              <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-emerald-950 text-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/20 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {result.source === 'ai'
                      ? 'Identified by AI Vision'
                      : result.source === 'manual'
                      ? 'Machine Guide'
                      : 'Demo Match'}
                  </div>
                  <span className="text-xs text-stone-300">
                    {Math.round(result.confidence * 100)}% confidence
                  </span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl">
                  {result.machineName}
                </h2>
                <div className="flex flex-wrap gap-2 mt-3">
                  {result.category && (
                    <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold">
                      {result.category}
                    </span>
                  )}
                  {result.targetMuscles?.map((muscle) => (
                    <span
                      key={muscle}
                      className="px-2.5 py-1 rounded-full bg-emerald-500/25 text-emerald-100 text-xs font-medium"
                    >
                      {muscle}
                    </span>
                  ))}
                </div>
                {result.overview && (
                  <p className="text-sm text-stone-300 mt-4 leading-relaxed">
                    {result.overview}
                  </p>
                )}
              </div>

              <div className="p-6 space-y-6">
                {/* Recommended Sets & Reps */}
                {result.recommendedSetsReps && (
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                    <Dumbbell className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                        Recommended Starting Volume
                      </div>
                      <div className="text-sm font-bold text-emerald-950">
                        {result.recommendedSetsReps}
                      </div>
                    </div>
                  </div>
                )}

                {/* Setup Steps */}
                {result.setupSteps && result.setupSteps.length > 0 && (
                  <div>
                    <h3 className="font-display font-bold text-base text-stone-900 mb-3">
                      1. Machine Setup
                    </h3>
                    <ol className="space-y-2">
                      {result.setupSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
                          <span className="w-6 h-6 rounded-full bg-stone-100 text-stone-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* How to Exercise Steps */}
                {result.howToSteps && result.howToSteps.length > 0 && (
                  <div>
                    <h3 className="font-display font-bold text-base text-stone-900 mb-3">
                      2. How to Exercise on This Machine
                    </h3>
                    <ol className="space-y-2.5">
                      {result.howToSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
                          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Breathing & Safety */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.breathingCue && (
                    <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200/80 text-xs text-sky-900">
                      <div className="font-semibold text-sky-800 flex items-center gap-1.5 mb-1">
                        <Wind className="w-4 h-4" /> Breathing Cue
                      </div>
                      <p className="leading-relaxed">{result.breathingCue}</p>
                    </div>
                  )}
                  {result.safetyTip && (
                    <div className="p-4 rounded-2xl bg-stone-100 border border-stone-200 text-xs text-stone-800">
                      <div className="font-semibold text-stone-900 flex items-center gap-1.5 mb-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" /> Safety Tip
                      </div>
                      <p className="leading-relaxed">{result.safetyTip}</p>
                    </div>
                  )}
                </div>

                {/* Common Mistakes */}
                {result.commonMistakes && result.commonMistakes.length > 0 && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80">
                    <h4 className="text-xs font-semibold text-amber-800 flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="w-4 h-4" /> Common Mistakes to Avoid
                    </h4>
                    <ul className="space-y-1 text-xs text-amber-900 list-disc list-inside">
                      {result.commonMistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-stone-200/80 p-10 text-center flex flex-col items-center justify-center h-full min-h-80">
              <Camera className="w-12 h-12 text-stone-300 mb-3" />
              <h2 className="font-display font-bold text-xl text-stone-900">
                Upload a photo or tap a sample machine
              </h2>
              <p className="text-sm text-stone-500 mt-1 max-w-md">
                You&apos;ll get the exact machine name, target muscles, setup checklist, proper form steps, and safety cues.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Browse All Gym Machines Library */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl text-stone-900">
              Gym Machine Library ({GYM_MACHINES.length})
            </h2>
            <p className="text-xs text-stone-500">
              Search manually anytime if you already know the machine name.
            </p>
          </div>
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search machine name…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {filteredMachines.map((machine) => (
            <button
              key={machine.id}
              onClick={() => handleSelectMachine(machine, 'manual')}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                result?.machineId === machine.id
                  ? 'bg-emerald-50 border-emerald-300 shadow-xs'
                  : 'bg-white border-stone-200/80 hover:border-stone-300'
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                {machine.category}
              </span>
              <div className="font-display font-bold text-sm text-stone-900 mt-1">
                {machine.name}
              </div>
              <div className="text-[11px] text-stone-500 mt-1">
                {machine.targetMuscles.slice(0, 2).join(', ')}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
