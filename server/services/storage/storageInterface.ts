import { BirthdayConfig } from '../../types';

export interface StorageMediaResult {
  filename: string;
  url: string;
  mimeType: string;
  size: number;
}

export interface IBirthdayStorage {
  saveBirthday(config: BirthdayConfig): Promise<void>;
  getBirthday(id: string): Promise<BirthdayConfig | null>;
  listBirthdays(): Promise<BirthdayConfig[]>;
  saveMedia(
    birthdayId: string,
    file: {
      originalname: string;
      buffer: Buffer;
      mimetype: string;
      size: number;
    }
  ): Promise<StorageMediaResult>;
  getMediaFilePath(birthdayId: string, filename: string): Promise<string | null>;
}

