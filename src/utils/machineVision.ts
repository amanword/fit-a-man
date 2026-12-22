import { GYM_MACHINES } from '../data/machines';
import { GymMachine, MachineScanResult, UserProfile } from '../types';
import { uid } from './storage';

const MACHINE_JSON_PROMPT = `You are a certified strength coach and gym equipment identifier.
Analyze this photo of a gym machine or fitness equipment.
Respond ONLY with valid JSON (no markdown fences) matching this exact structure:
{
  "machineName": "Exact name of the machine",
  "confidence": 0.92,
  "category": "Chest | Back | Legs | Shoulders | Arms | Core | Cardio",
  "targetMuscles": ["Primary muscle 1", "Primary muscle 2"],
  "overview": "1-2 sentence explanation of what the machine does.",
  "setupSteps": ["Step 1", "Step 2", "Step 3"],
  "howToSteps": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "breathingCue": "Short breathing tip.",
  "commonMistakes": ["Mistake 1", "Mistake 2"],
  "recommendedSetsReps": "3 sets × 10–12 reps",
  "safetyTip": "Short safety reminder."
}`;

function parseJsonResponse(text: string): Partial<MachineScanResult> {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Partial<MachineScanResult>;
}

function splitDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { mimeType: 'image/jpeg', base64: dataUrl };
  }
  return { mimeType: match[1], base64: match[2] };
}

export function matchMachineLocally(hint: string): GymMachine | null {
  const q = hint.toLowerCase().replace(/[_-]/g, ' ').trim();
  if (!q) return null;

  let best: { machine: GymMachine; score: number } | null = null;
  for (const machine of GYM_MACHINES) {
    let score = 0;
    if (machine.name.toLowerCase().includes(q)) score += 6;
    for (const kw of machine.keywords) {
      if (q.includes(kw)) score += 3;
    }
    for (const alias of machine.aliases) {
      if (q.includes(alias.toLowerCase())) score += 4;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { machine, score };
    }
  }
  return best?.machine ?? null;
}

export function machineToScanResult(
  machine: GymMachine,
  source: 'demo' | 'manual',
  imageDataUrl?: string,
  confidence = 0.94
): MachineScanResult {
  return {
    id: uid('scan'),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    machineId: machine.id,
    machineName: machine.name,
    confidence,
    source,
    imageDataUrl,
    category: machine.category,
    targetMuscles: machine.targetMuscles,
    overview: machine.overview,
    setupSteps: machine.setupSteps,
    howToSteps: machine.howToSteps,
    breathingCue: machine.breathingCue,
    commonMistakes: machine.commonMistakes,
    recommendedSetsReps: machine.recommendedSetsReps,
    safetyTip: machine.safetyTip,
  };
}

export async function identifyMachineFromImage(
  imageDataUrl: string,
  fileName: string,
  profile: UserProfile
): Promise<MachineScanResult> {
  const hasKey = profile.visionApiKey.trim().length > 8;

  if (profile.visionProvider === 'gemini' && hasKey) {
    const { mimeType, base64 } = splitDataUrl(imageDataUrl);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      profile.visionApiKey.trim()
    )}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: MACHINE_JSON_PROMPT },
              { inline_data: { mime_type: mimeType, data: base64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0.2 },
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini Vision request failed (${res.status}). Check your API key in Profile.`);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('No identification text returned from Gemini.');
    }
    const parsed = parseJsonResponse(rawText);
    return {
      id: uid('scan'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      machineName: parsed.machineName || 'Unknown Gym Machine',
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.88,
      source: 'ai',
      imageDataUrl,
      category: parsed.category || 'Strength',
      targetMuscles: parsed.targetMuscles || ['Multiple muscle groups'],
      overview: parsed.overview || '',
      setupSteps: parsed.setupSteps || [],
      howToSteps: parsed.howToSteps || [],
      breathingCue: parsed.breathingCue,
      commonMistakes: parsed.commonMistakes || [],
      recommendedSetsReps: parsed.recommendedSetsReps,
      safetyTip: parsed.safetyTip,
    };
  }

  if (profile.visionProvider === 'openai' && hasKey) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${profile.visionApiKey.trim()}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: MACHINE_JSON_PROMPT },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI Vision request failed (${res.status}). Check your API key in Profile.`);
    }
    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new Error('No identification text returned from OpenAI.');
    }
    const parsed = parseJsonResponse(rawText);
    return {
      id: uid('scan'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      machineName: parsed.machineName || 'Unknown Gym Machine',
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.88,
      source: 'ai',
      imageDataUrl,
      category: parsed.category || 'Strength',
      targetMuscles: parsed.targetMuscles || ['Multiple muscle groups'],
      overview: parsed.overview || '',
      setupSteps: parsed.setupSteps || [],
      howToSteps: parsed.howToSteps || [],
      breathingCue: parsed.breathingCue,
      commonMistakes: parsed.commonMistakes || [],
      recommendedSetsReps: parsed.recommendedSetsReps,
      safetyTip: parsed.safetyTip,
    };
  }

  // Demo / offline mode: match filename hints or pick a helpful default
  await new Promise((resolve) => setTimeout(resolve, 900));
  const matched = matchMachineLocally(fileName);
  if (matched) {
    return machineToScanResult(matched, 'demo', imageDataUrl, 0.91);
  }
  // Pick a deterministic fallback so the user immediately sees the full guide UI
  const index = Math.abs(fileName.length + imageDataUrl.length) % GYM_MACHINES.length;
  return machineToScanResult(GYM_MACHINES[index], 'demo', imageDataUrl, 0.72);
}
