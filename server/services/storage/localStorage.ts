import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { IBirthdayStorage, StorageMediaResult } from './storageInterface';
import { BirthdayConfig } from '../../types';

export class LocalDiskStorage implements IBirthdayStorage {
  private baseDir: string;

  constructor(customBaseDir?: string) {
    this.baseDir = customBaseDir || path.resolve(process.cwd(), 'server', 'storage', 'birthdays');
  }

  private getBirthdayDir(birthdayId: string): string {
    const sanitizedId = birthdayId.replace(/[^a-zA-Z0-9_-]/g, '');
    return path.join(this.baseDir, sanitizedId);
  }

  private getMediaDir(birthdayId: string): string {
    return path.join(this.getBirthdayDir(birthdayId), 'media');
  }

  private getConfigFile(birthdayId: string): string {
    return path.join(this.getBirthdayDir(birthdayId), 'config.json');
  }

  public async saveBirthday(config: BirthdayConfig): Promise<void> {
    const dir = this.getBirthdayDir(config.id);
    await fs.mkdir(dir, { recursive: true });
    const filePath = this.getConfigFile(config.id);
    await fs.writeFile(filePath, JSON.stringify(config, null, 2), 'utf-8');
  }

  public async getBirthday(id: string): Promise<BirthdayConfig | null> {
    const filePath = this.getConfigFile(id);
    if (!existsSync(filePath)) {
      return null;
    }
    try {
      const data = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(data) as BirthdayConfig;
    } catch {
      return null;
    }
  }

  public async listBirthdays(): Promise<BirthdayConfig[]> {
    if (!existsSync(this.baseDir)) {
      return [];
    }
    const entries = await fs.readdir(this.baseDir, { withFileTypes: true });
    const configs: BirthdayConfig[] = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const conf = await this.getBirthday(entry.name);
        if (conf) configs.push(conf);
      }
    }

    return configs;
  }

  public async saveMedia(
    birthdayId: string,
    file: {
      originalname: string;
      buffer: Buffer;
      mimetype: string;
      size: number;
    }
  ): Promise<StorageMediaResult> {
    const mediaDir = this.getMediaDir(birthdayId);
    await fs.mkdir(mediaDir, { recursive: true });

    // Clean original filename
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const finalFilename = `${baseName}-${uniqueSuffix}${ext}`;
    const destination = path.join(mediaDir, finalFilename);

    await fs.writeFile(destination, file.buffer);

    return {
      filename: finalFilename,
      url: `/api/birthdays/${encodeURIComponent(birthdayId)}/media/${encodeURIComponent(finalFilename)}`,
      mimeType: file.mimetype,
      size: file.size,
    };
  }

  public async getMediaFilePath(birthdayId: string, filename: string): Promise<string | null> {
    const mediaDir = this.getMediaDir(birthdayId);
    // Sanitize filename to prevent directory traversal
    const safeFilename = path.basename(filename);
    const resolvedPath = path.resolve(mediaDir, safeFilename);

    // Verify it stays within mediaDir
    if (!resolvedPath.startsWith(path.resolve(mediaDir))) {
      return null;
    }

    if (existsSync(resolvedPath)) {
      return resolvedPath;
    }
    return null;
  }
}

// Export singleton instance default to local disk storage
export const storageService: IBirthdayStorage = new LocalDiskStorage();

