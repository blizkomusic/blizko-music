import { Router, Request, Response } from 'express';
import { spawn } from 'child_process';
import { getDb } from './db';
import { tracks } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const router = Router();

/**
 * Stream audio file from Google Drive
 */
router.get('/stream/:trackId', async (req: Request, res: Response) => {
  try {
    const { trackId } = req.params;
    const db = await getDb();

    if (!db) {
      return res.status(500).json({ error: 'Database unavailable' });
    }

    // Get track from database
    const track = await db
      .select()
      .from(tracks)
      .where(eq(tracks.id, parseInt(trackId)))
      .limit(1);

    if (!track || track.length === 0) {
      return res.status(404).json({ error: 'Track not found' });
    }

    const trackData = track[0];
    const rclonePath = `manus_google_drive:MUSIC/${trackData.googleDriveName}`;

    // Set response headers for audio streaming
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Stream file from Google Drive using rclone
    const rcloneProcess = spawn('rclone', [
      'cat',
      rclonePath,
      '--config', '/home/ubuntu/.gdrive-rclone.ini'
    ]);

    rcloneProcess.stdout.pipe(res);

    rcloneProcess.on('error', (error) => {
      console.error('Rclone error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream audio' });
      }
    });

    rcloneProcess.stderr.on('data', (data) => {
      console.error('Rclone stderr:', data.toString());
    });

  } catch (error) {
    console.error('Stream error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Get track metadata
 */
router.get('/track/:trackId', async (req: Request, res: Response) => {
  try {
    const { trackId } = req.params;
    const db = await getDb();

    if (!db) {
      return res.status(500).json({ error: 'Database unavailable' });
    }

    const track = await db
      .select()
      .from(tracks)
      .where(eq(tracks.id, parseInt(trackId)))
      .limit(1);

    if (!track || track.length === 0) {
      return res.status(404).json({ error: 'Track not found' });
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json(track[0]);
  } catch (error) {
    console.error('Metadata error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Get all tracks by category
 */
router.get('/category/:category', async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const db = await getDb();

    if (!db) {
      return res.status(500).json({ error: 'Database unavailable' });
    }

    const categoryTracks = await db
      .select()
      .from(tracks)
      .where(eq(tracks.category, category as any));

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json(categoryTracks);
  } catch (error) {
    console.error('Category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
