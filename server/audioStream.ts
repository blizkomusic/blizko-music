import { Request, Response } from 'express';
import { streamFileFromDrive, getFileMetadata } from './googleDrive';
import * as db from './db';

/**
 * Stream audio file from Google Drive with proper headers and CORS
 */
export async function streamAudio(req: Request, res: Response) {
  try {
    const { trackId } = req.params;
    const id = parseInt(trackId, 10);

    // Get track from database
    const track = await db.getTrackById(id);
    if (!track) {
      return res.status(404).json({ error: 'Track not found' });
    }

    // Get file metadata from Google Drive
    const metadata = await getFileMetadata(track.googleDriveId);
    const fileSize = parseInt(metadata.size, 10);

    // Handle range requests for seeking
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'audio/mpeg',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Range',
      });
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'audio/mpeg',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Range',
        'Cache-Control': 'public, max-age=86400',
      });
    }

    // Stream the file
    const stream = await streamFileFromDrive(track.googleDriveId);
    stream.pipe(res);

    // Handle errors
    stream.on('error', (error) => {
      console.error('[Audio Stream] Error streaming file:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream audio' });
      }
    });

    res.on('error', (error) => {
      console.error('[Audio Stream] Response error:', error);
      stream.destroy();
    });
  } catch (error) {
    console.error('[Audio Stream] Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to stream audio' });
    }
  }
}

/**
 * Handle CORS preflight requests
 */
export function handleCorsPreFlight(req: Request, res: Response) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Range');
  res.header('Access-Control-Max-Age', '86400');
  res.sendStatus(200);
}

/**
 * Get audio file info (metadata for frontend)
 */
export async function getAudioInfo(req: Request, res: Response) {
  try {
    const { trackId } = req.params;
    const id = parseInt(trackId, 10);

    const track = await db.getTrackById(id);
    if (!track) {
      return res.status(404).json({ error: 'Track not found' });
    }

    const metadata = await getFileMetadata(track.googleDriveId);

    res.json({
      id: track.id,
      title: track.title,
      artist: track.artist,
      duration: track.duration,
      fileSize: metadata.size,
      mimeType: metadata.mimeType,
      coverUrl: track.coverUrl,
      category: track.category,
    });
  } catch (error) {
    console.error('[Audio Info] Error:', error);
    res.status(500).json({ error: 'Failed to get audio info' });
  }
}
