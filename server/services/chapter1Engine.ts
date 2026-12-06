import crypto from 'crypto';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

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

const WISH_TAGS = [
  'Endless Joy',
  'Bold Adventures',
  'Golden Dreams',
  'Pure Magic',
  'Unstoppable Light',
  'Timeless Memories',
  'Boundless Love',
  'Radiant Health',
  'Sweet Surprises',
  'Fearless Spirit',
  'Cosmic Luck',
  'Warm Laughter',
];

const PALETTES = [
  { primaryHex: '#fbbf24', secondaryHex: '#ec4899', accentHex: '#a855f7' },
  { primaryHex: '#f59e0b', secondaryHex: '#f43f5e', accentHex: '#8b5cf6' },
  { primaryHex: '#fde047', secondaryHex: '#38bdf8', accentHex: '#c084fc' },
  { primaryHex: '#fb923c', secondaryHex: '#e879f9', accentHex: '#34d399' },
];

export class Chapter1NodeEngine {
  private baseBirthdaysDir: string;
  private previewStore: Map<string, Chapter1Telemetry> = new Map();

  constructor() {
    this.baseBirthdaysDir = path.resolve(process.cwd(), 'server', 'storage', 'birthdays');
  }

  private sanitizeId(id?: string): string | null {
    if (!id || typeof id !== 'string') return null;
    const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '').trim();
    return cleaned.length > 0 ? cleaned : null;
  }

  private computeHashBytes(seed: string): Buffer {
    return crypto.createHash('sha256').update(seed).digest();
  }

  private computeBlessingTier(sparkCount: number, unlocked: boolean): string {
    if (!unlocked && sparkCount === 0) return 'Sealed Starlight';
    if (!unlocked) return 'Awakening Aura';
    if (sparkCount >= 12) return 'Supernova Sovereign';
    if (sparkCount >= 6) return 'Celestial Radiance';
    return 'Golden Wish Unsealed';
  }

  private getTelemetryFilePath(birthdayId: string): string | null {
    const safeId = this.sanitizeId(birthdayId);
    if (!safeId) return null;
    const dir = path.join(this.baseBirthdaysDir, safeId);
    if (!existsSync(dir)) return null;
    return path.join(dir, 'chapter1-telemetry.json');
  }

  private buildDefaultTelemetry(recipientName: string, hash: Buffer): Chapter1Telemetry {
    const cleanTag =
      recipientName
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6) || 'STAR';
    const hexCode = hash.subarray(0, 2).toString('hex').toUpperCase();
    const resonanceHz = 432 + (hash[2] % 97); // 432 Hz – 528 Hz celebratory spectrum

    return {
      sealCode: `HBD-${cleanTag}-${hexCode}`,
      recipientName: recipientName.trim() || 'Birthday Legend',
      resonanceHz,
      sparkCount: 0,
      starsCaughtCount: 0,
      unlockedAt: null,
      blessingTier: 'Sealed Starlight',
    };
  }

  private async loadTelemetry(
    birthdayId: string | undefined,
    recipientName: string,
    hash: Buffer
  ): Promise<Chapter1Telemetry> {
    const filePath = birthdayId ? this.getTelemetryFilePath(birthdayId) : null;
    if (filePath && existsSync(filePath)) {
      try {
        const raw = await fs.readFile(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Chapter1Telemetry;
        return {
          ...this.buildDefaultTelemetry(recipientName, hash),
          ...parsed,
          recipientName: recipientName.trim() || parsed.recipientName,
        };
      } catch {
        // Fallback to fresh telemetry if corrupted
      }
    }

    const memKey = this.sanitizeId(birthdayId) || `preview:${recipientName.toLowerCase()}`;
    const cached = this.previewStore.get(memKey);
    if (cached) {
      return cached;
    }

    return this.buildDefaultTelemetry(recipientName, hash);
  }

  private async saveTelemetry(
    birthdayId: string | undefined,
    telemetry: Chapter1Telemetry
  ): Promise<void> {
    const filePath = birthdayId ? this.getTelemetryFilePath(birthdayId) : null;
    if (filePath) {
      await fs.writeFile(filePath, JSON.stringify(telemetry, null, 2), 'utf-8');
      return;
    }

    const memKey = this.sanitizeId(birthdayId) || `preview:${telemetry.recipientName.toLowerCase()}`;
    this.previewStore.set(memKey, telemetry);
  }

  public async getManifest(
    recipientName: string,
    birthdayId?: string
  ): Promise<Chapter1Manifest> {
    const safeName = recipientName?.trim() || 'Birthday Legend';
    const seed = `${safeName.toLowerCase()}::${this.sanitizeId(birthdayId) || 'cosmic-birthday'}`;
    const hash = this.computeHashBytes(seed);

    const palette = PALETTES[hash[3] % PALETTES.length];
    const telemetry = await this.loadTelemetry(birthdayId, safeName, hash);

    // Deterministically generate 12 3D constellation coordinates around the 3D Gift Vault
    const constellationNodes: CelestialStarNode[] = [];
    const paletteHexes = [palette.primaryHex, palette.secondaryHex, palette.accentHex];

    for (let i = 0; i < 12; i++) {
      const b1 = hash[(i * 2) % hash.length];
      const b2 = hash[(i * 2 + 1) % hash.length];
      const b3 = hash[(i * 3 + 5) % hash.length];

      const theta = ((i / 12) * Math.PI * 2) + ((b1 / 255) - 0.5) * 0.35;
      const phi = Math.PI * 0.25 + (b2 / 255) * (Math.PI * 0.5);
      const radius = 3.1 + (b3 / 255) * 1.45;

      const x = Number((radius * Math.sin(phi) * Math.cos(theta)).toFixed(3));
      const y = Number((radius * Math.cos(phi) * 0.78).toFixed(3));
      const z = Number((radius * Math.sin(phi) * Math.sin(theta)).toFixed(3));

      constellationNodes.push({
        id: i,
        x,
        y,
        z,
        size: Number((0.12 + (b1 % 5) * 0.03).toFixed(2)),
        orbitSpeed: Number((0.25 + (b2 % 7) * 0.06).toFixed(2)),
        colorHex: paletteHexes[i % paletteHexes.length],
        wishTag: WISH_TAGS[(i + hash[4]) % WISH_TAGS.length],
      });
    }

    const cosmicWishPrompts = [
      `Aligning ${safeName}'s birthday starfield at ${telemetry.resonanceHz} Hz`,
      'Tap glowing 3D Wish Stars or hold the Gift Vault to break the cosmic seal',
      'Drag anywhere in space to orbit your 3D birthday gift',
    ];

    return {
      telemetry,
      palette,
      constellationNodes,
      cosmicWishPrompts,
      generatedBy: `Node.js ${process.version} Celestial Engine`,
    };
  }

  public async recordSpark(params: {
    birthdayId?: string;
    recipientName: string;
    eventType: 'star_catch' | 'unlock_seal' | 'firework_burst';
  }): Promise<Chapter1Telemetry> {
    const safeName = params.recipientName?.trim() || 'Birthday Legend';
    const seed = `${safeName.toLowerCase()}::${this.sanitizeId(params.birthdayId) || 'cosmic-birthday'}`;
    const hash = this.computeHashBytes(seed);

    const current = await this.loadTelemetry(params.birthdayId, safeName, hash);
    const updated: Chapter1Telemetry = {
      ...current,
      sparkCount: current.sparkCount + 1,
      starsCaughtCount:
        params.eventType === 'star_catch'
          ? current.starsCaughtCount + 1
          : current.starsCaughtCount,
      unlockedAt:
        params.eventType === 'unlock_seal' && !current.unlockedAt
          ? new Date().toISOString()
          : current.unlockedAt,
      blessingTier: current.blessingTier,
    };

    updated.blessingTier = this.computeBlessingTier(
      updated.sparkCount,
      Boolean(updated.unlockedAt || params.eventType === 'unlock_seal')
    );

    await this.saveTelemetry(params.birthdayId, updated);
    return updated;
  }
}

export const chapter1NodeEngine = new Chapter1NodeEngine();
