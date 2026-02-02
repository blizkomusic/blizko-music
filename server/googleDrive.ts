import { google } from 'googleapis';
import { Readable } from 'stream';

/**
 * Google Drive API integration for fetching and streaming music files
 * This module handles authentication and file operations with Google Drive
 */

let driveClient: any = null;

/**
 * Initialize Google Drive client with service account credentials
 * Credentials should be provided via environment variables
 */
export async function initializeGoogleDrive() {
  try {
    // For local development, you can use a service account JSON file
    // For production, use environment variables
    const credentials = {
      type: 'service_account',
      project_id: process.env.GOOGLE_PROJECT_ID,
      private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      client_id: process.env.GOOGLE_CLIENT_ID,
      auth_uri: 'https://accounts.google.com/o/oauth2/auth',
      token_uri: 'https://oauth2.googleapis.com/token',
      auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
      client_x509_cert_url: process.env.GOOGLE_CERT_URL,
    };

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/drive.readonly'],
    });

    driveClient = google.drive({ version: 'v3', auth });
    console.log('[Google Drive] Client initialized successfully');
    return driveClient;
  } catch (error) {
    console.error('[Google Drive] Failed to initialize:', error);
    throw error;
  }
}

/**
 * Get Google Drive client instance
 */
export async function getDriveClient() {
  if (!driveClient) {
    await initializeGoogleDrive();
  }
  return driveClient;
}

/**
 * List files in a specific Google Drive folder
 */
export async function listFilesInFolder(folderId: string) {
  try {
    const drive = await getDriveClient();
    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed=false and mimeType='audio/mpeg'`,
      spaces: 'drive',
      fields: 'files(id, name, mimeType, size, createdTime, modifiedTime)',
      pageSize: 1000,
    });

    return response.data.files || [];
  } catch (error) {
    console.error('[Google Drive] Failed to list files:', error);
    throw error;
  }
}

/**
 * Get file metadata from Google Drive
 */
export async function getFileMetadata(fileId: string) {
  try {
    const drive = await getDriveClient();
    const response = await drive.files.get({
      fileId,
      fields: 'id, name, mimeType, size, createdTime, modifiedTime, webContentLink',
    });

    return response.data;
  } catch (error) {
    console.error('[Google Drive] Failed to get file metadata:', error);
    throw error;
  }
}

/**
 * Get a direct download link for a file
 */
export async function getFileDownloadLink(fileId: string): Promise<string> {
  try {
    const drive = await getDriveClient();
    const response = await drive.files.get({
      fileId,
      fields: 'webContentLink',
    });

    return response.data.webContentLink || '';
  } catch (error) {
    console.error('[Google Drive] Failed to get download link:', error);
    throw error;
  }
}

/**
 * Stream a file from Google Drive
 */
export async function streamFileFromDrive(fileId: string): Promise<Readable> {
  try {
    const drive = await getDriveClient();
    const response = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' }
    );

    return response.data as Readable;
  } catch (error) {
    console.error('[Google Drive] Failed to stream file:', error);
    throw error;
  }
}

/**
 * Extract audio duration from file (requires ffprobe or similar)
 * For now, returns a placeholder - in production, use ffprobe or similar
 */
export async function getAudioDuration(fileId: string): Promise<number> {
  try {
    // This would require ffprobe or similar tool
    // For now, return a default value
    // In production, implement proper duration detection
    return 180; // 3 minutes default
  } catch (error) {
    console.error('[Google Drive] Failed to get audio duration:', error);
    return 180;
  }
}

/**
 * Search for audio files in Google Drive
 */
export async function searchAudioFiles(query: string) {
  try {
    const drive = await getDriveClient();
    const response = await drive.files.list({
      q: `name contains '${query}' and mimeType='audio/mpeg' and trashed=false`,
      spaces: 'drive',
      fields: 'files(id, name, mimeType, size, createdTime)',
      pageSize: 50,
    });

    return response.data.files || [];
  } catch (error) {
    console.error('[Google Drive] Failed to search files:', error);
    throw error;
  }
}
