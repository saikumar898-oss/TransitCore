import { env } from '../config/env';

export interface GeminiResult {
  text: string | null;
  status: 'ok' | 'unconfigured' | 'rate_limited' | 'quota_exceeded' | 'unavailable';
  cached: boolean;
}

type FetchLike = typeof fetch;

interface CacheEntry {
  text: string;
  expiresAt: number;
}

export class GeminiService {
  private readonly cache = new Map<string, CacheEntry>();
  private readonly userWindow = new Map<string, number[]>();
  private dailyCount = 0;
  private dailyResetKey = new Date().toISOString().slice(0, 10);

  constructor(
    private readonly apiKey: string = env.geminiApiKey,
    private readonly model: string = env.geminiModel,
    private readonly fetchImpl: FetchLike = fetch,
    private readonly maxRequestsPerMinutePerUser = 12,
    private readonly maxDailyRequests = 250,
    private readonly cacheTtlMs = 5 * 60 * 1000
  ) {}

  private checkRateLimit(actorUid: string): 'ok' | 'rate_limited' | 'quota_exceeded' {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== this.dailyResetKey) {
      this.dailyResetKey = today;
      this.dailyCount = 0;
    }
    if (this.dailyCount >= this.maxDailyRequests) {
      return 'quota_exceeded';
    }

    const now = Date.now();
    const recent = (this.userWindow.get(actorUid) ?? []).filter((ts) => now - ts < 60_000);
    if (recent.length >= this.maxRequestsPerMinutePerUser) {
      this.userWindow.set(actorUid, recent);
      return 'rate_limited';
    }
    recent.push(now);
    this.userWindow.set(actorUid, recent);
    return 'ok';
  }

  async generateInsight(
    actorUid: string,
    cacheKey: string,
    systemInstruction: string,
    promptPayload: Record<string, unknown>
  ): Promise<GeminiResult> {
    const now = Date.now();
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return { text: cached.text, status: 'ok', cached: true };
    }

    if (!this.apiKey) {
      return { text: null, status: 'unconfigured', cached: false };
    }

    const limitStatus = this.checkRateLimit(actorUid);
    if (limitStatus !== 'ok') {
      return { text: null, status: limitStatus, cached: false };
    }

    try {
      this.dailyCount += 1;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        this.model
      )}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

      const response = await this.fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            {
              role: 'user',
              parts: [{ text: JSON.stringify(promptPayload) }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 450,
          },
        }),
      });

      if (response.status === 429) {
        return { text: null, status: 'quota_exceeded', cached: false };
      }
      if (!response.ok) {
        return { text: null, status: 'unavailable', cached: false };
      }

      const json = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
      if (!text) {
        return { text: null, status: 'unavailable', cached: false };
      }

      this.cache.set(cacheKey, { text, expiresAt: now + this.cacheTtlMs });
      return { text, status: 'ok', cached: false };
    } catch {
      return { text: null, status: 'unavailable', cached: false };
    }
  }
}
