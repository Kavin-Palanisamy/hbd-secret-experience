import express, { Request, Response } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { storageService } from '../services/storage/localStorage';
import { chapter1NodeEngine } from '../services/chapter1Engine';
import { BirthdayConfig, CreateBirthdayPayload } from '../types';

const router = express.Router();

// Multer memory storage (up to 100MB per file)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
  fileFilter: (_req, file, cb) => {
    // Check general MIME types for audio, video, and images
    const mime = file.mimetype.toLowerCase();
    const isImage = mime.startsWith('image/');
    const isAudio = mime.startsWith('audio/') || mime === 'video/ogg';
    const isVideo = mime.startsWith('video/');

    if (isImage || isAudio || isVideo) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
  },
});

// Helper to generate a clean, unique birthday ID
function generateBirthdayId(recipientName: string): string {
  const cleanName = recipientName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 16) || 'friend';
  const randomHex = Math.random().toString(16).substring(2, 8);
  return `hbd-${cleanName}-${randomHex}`;
}

// POST /api/birthdays
router.post('/birthdays', async (req: Request, res: Response): Promise<void> => {
  try {
    const payload = req.body as CreateBirthdayPayload;

    // Validation
    if (!payload.recipientName?.trim()) {
      res.status(400).json({ success: false, error: "Birthday person's name is required" });
      return;
    }
    if (!payload.senderName?.trim()) {
      res.status(400).json({ success: false, error: "Sender's name is required" });
      return;
    }
    if (!payload.birthdayWish?.trim()) {
      res.status(400).json({ success: false, error: 'Birthday wish is required' });
      return;
    }
    if (!payload.thankYouMessage?.trim()) {
      res.status(400).json({ success: false, error: 'Final thank-you message is required' });
      return;
    }
    if (!payload.starIntro?.photoUrl?.trim()) {
      res.status(400).json({
        success: false,
        error: "Birthday Star Introduction requires uploading the birthday person's photograph.",
      });
      return;
    }

    // Memories validation: must have exactly 6 photographs
    if (!payload.chapter5?.memories || payload.chapter5.memories.length !== 6) {
      res.status(400).json({
        success: false,
        error: `Exactly 6 memories/photographs are required. Currently provided: ${payload.chapter5?.memories?.length || 0}`,
      });
      return;
    }

    for (let i = 0; i < payload.chapter5.memories.length; i++) {
      const memory = payload.chapter5.memories[i];
      if (!memory.imageUrl) {
        res.status(400).json({
          success: false,
          error: `Memory #${i + 1} is missing an image.`,
        });
        return;
      }
      if (!memory.title?.trim()) {
        res.status(400).json({
          success: false,
          error: `Memory #${i + 1} is missing a title.`,
        });
        return;
      }
      if (!memory.description?.trim()) {
        res.status(400).json({
          success: false,
          error: `Memory #${i + 1} is missing a description.`,
        });
        return;
      }
    }

    const id = payload.id && payload.id.trim().length > 0
      ? payload.id.trim()
      : generateBirthdayId(payload.recipientName);

    const now = new Date().toISOString();
    const config: BirthdayConfig = {
      id,
      createdAt: now,
      updatedAt: now,
      recipientName: payload.recipientName.trim(),
      senderName: payload.senderName.trim(),
      birthdayWish: payload.birthdayWish.trim(),
      thankYouMessage: payload.thankYouMessage.trim(),
      globalSounds: payload.globalSounds || {},
      starIntro: {
        recipientName: payload.starIntro?.recipientName?.trim() || payload.recipientName.trim(),
        photoUrl: payload.starIntro?.photoUrl?.trim() || '',
        title: payload.starIntro?.title?.trim() ?? '',
        subtitle: payload.starIntro?.subtitle?.trim() ?? '',
        introMusicUrl: payload.starIntro?.introMusicUrl || '',
        titleRevealSoundUrl: payload.starIntro?.titleRevealSoundUrl || '',
      },
      chapter1: {
        recipientName: payload.chapter1?.recipientName?.trim() || payload.recipientName.trim(),
        birthdayWish: payload.chapter1?.birthdayWish?.trim() || payload.birthdayWish.trim(),
        additionalMessage: payload.chapter1?.additionalMessage?.trim() || '',
        celebrationSoundUrl: payload.chapter1?.celebrationSoundUrl || '',
      },
      chapter2: {
        candleCelebrationSoundUrl: payload.chapter2?.candleCelebrationSoundUrl || '',
      },
      chapter3: {
        videoUrl: payload.chapter3?.videoUrl || '',
        backgroundAudioUrl: payload.chapter3?.backgroundAudioUrl || '',
        caption: payload.chapter3?.caption || '',
      },
      chapter4: {
        audioUrl: payload.chapter4?.audioUrl || '',
        caption: payload.chapter4?.caption || '',
      },
      chapter5: {
        memories: payload.chapter5.memories,
      },
      chapter6: {
        thankYouMessage: payload.chapter6?.thankYouMessage?.trim() || payload.thankYouMessage.trim(),
        senderName: payload.chapter6?.senderName?.trim() || payload.senderName.trim(),
        specialThanks: payload.chapter6?.specialThanks?.trim() || '',
        finalMusicUrl: payload.chapter6?.finalMusicUrl || '',
      },
    };

    await storageService.saveBirthday(config);

    res.status(201).json({
      success: true,
      id: config.id,
      url: `/birthday/${config.id}`,
      config,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to save birthday configuration';
    res.status(500).json({ success: false, error: msg });
  }
});

// GET /api/birthdays/:id
router.get('/birthdays/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const config = await storageService.getBirthday(id);

    if (!config) {
      res.status(404).json({
        success: false,
        error: `Birthday experience with ID "${id}" was not found.`,
      });
      return;
    }

    res.json({
      success: true,
      config,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch birthday';
    res.status(500).json({ success: false, error: msg });
  }
});

// POST /api/birthdays/:id/media
router.post(
  '/birthdays/:id/media',
  upload.single('file'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      if (!req.file) {
        res.status(400).json({ success: false, error: 'No file uploaded' });
        return;
      }

      const mediaResult = await storageService.saveMedia(id, {
        originalname: req.file.originalname,
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        size: req.file.size,
      });

      res.status(201).json({
        success: true,
        media: mediaResult,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to upload media file';
      res.status(500).json({ success: false, error: msg });
    }
  }
);

// GET /api/birthdays/:id/media/:filename (with HTTP Range request streaming support)
router.get('/birthdays/:id/media/:filename', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id, filename } = req.params;
    const filePath = await storageService.getMediaFilePath(id, filename);

    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).send('File not found');
      return;
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // Detect Content-Type by extension
    const ext = path.extname(filename).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.mov': 'video/quicktime',
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.ogg': 'audio/ogg',
      '.m4a': 'audio/mp4',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
    };
    const contentType = mimeMap[ext] || 'application/octet-stream';

    // Handle Range Requests for smooth audio/video seeking
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize) {
        res.status(416).header('Content-Range', `bytes */${fileSize}`).send();
        return;
      }

      const chunkSize = end - start + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      });

      fileStream.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error serving file';
    res.status(500).send(msg);
  }
});

// POST /api/chapter1/celestial-manifest — Node.js 3D birthday universe & telemetry
router.post('/chapter1/celestial-manifest', async (req: Request, res: Response): Promise<void> => {
  try {
    const { birthdayId, recipientName } = req.body as {
      birthdayId?: string;
      recipientName?: string;
    };

    const manifest = await chapter1NodeEngine.getManifest(
      recipientName || 'Birthday Legend',
      birthdayId
    );

    res.json({
      success: true,
      manifest,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to generate Chapter 1 manifest';
    res.status(500).json({ success: false, error: msg });
  }
});

// POST /api/chapter1/wish-spark — Persist Chapter 1 3D star catches & gift unseal
router.post('/chapter1/wish-spark', async (req: Request, res: Response): Promise<void> => {
  try {
    const { birthdayId, recipientName, eventType } = req.body as {
      birthdayId?: string;
      recipientName?: string;
      eventType?: 'star_catch' | 'unlock_seal' | 'firework_burst';
    };

    const safeEvent =
      eventType === 'star_catch' || eventType === 'unlock_seal' || eventType === 'firework_burst'
        ? eventType
        : 'firework_burst';

    const telemetry = await chapter1NodeEngine.recordSpark({
      birthdayId,
      recipientName: recipientName || 'Birthday Legend',
      eventType: safeEvent,
    });

    res.json({
      success: true,
      telemetry,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to record Chapter 1 spark';
    res.status(500).json({ success: false, error: msg });
  }
});

export default router;

