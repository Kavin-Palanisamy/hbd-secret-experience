import { BirthdayConfig, CreateBirthdayPayload } from '../types/birthday';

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
}

export const birthdayApi = new BirthdayApiService();

