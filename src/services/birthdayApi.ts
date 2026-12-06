import { BirthdayConfig, CreateBirthdayPayload } from '../types/birthday';

export interface CelestialStarNode {
  id: number;
  x: number;
  y: number;
  z: number;
  size: number;
  orbitSpeed: number;
  colorHex: string;
  wishTag: string;
}

export interface Chapter1Telemetry {
  sealCode: string;
  recipientName: string;
  resonanceHz: number;
  sparkCount: number;
  starsCaughtCount: number;
  unlockedAt: string | null;
  blessingTier: string;
}

export interface Chapter1Manifest {
  telemetry: Chapter1Telemetry;
  palette: {
    primaryHex: string;
    secondaryHex: string;
    accentHex: string;
  };
  constellationNodes: CelestialStarNode[];
  cosmicWishPrompts: string[];
  generatedBy: string;
}

export class BirthdayApiService {
  private baseUrl: string = '/api';

  public async getBirthday(id: string): Promise<BirthdayConfig> {
    const res = await fetch(`${this.baseUrl}/birthdays/${encodeURIComponent(id)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Failed to fetch birthday with ID ${id}`);
    }
    const data = await res.json();
    return data.config;
  }

  public async createBirthday(
    payload: CreateBirthdayPayload
  ): Promise<{ success: boolean; id: string; url: string; config: BirthdayConfig }> {
    const res = await fetch(`${this.baseUrl}/birthdays`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to save birthday configuration');
    }

    return data;
  }

  public async uploadMedia(
    birthdayId: string,
    file: File
  ): Promise<{ filename: string; url: string; mimeType: string; size: number }> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${this.baseUrl}/birthdays/${encodeURIComponent(birthdayId)}/media`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to upload media file');
    }

    return data.media;
  }

  public async getChapter1Manifest(
    recipientName: string,
    birthdayId?: string
  ): Promise<Chapter1Manifest> {
    const res = await fetch(`${this.baseUrl}/chapter1/celestial-manifest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipientName, birthdayId }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to load Chapter 1 celestial manifest');
    }
    return data.manifest;
  }

  public async recordChapter1Spark(params: {
    birthdayId?: string;
    recipientName: string;
    eventType: 'star_catch' | 'unlock_seal' | 'firework_burst';
  }): Promise<Chapter1Telemetry> {
    const res = await fetch(`${this.baseUrl}/chapter1/wish-spark`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to record Chapter 1 spark');
    }
    return data.telemetry;
  }
}

export const birthdayApi = new BirthdayApiService();

