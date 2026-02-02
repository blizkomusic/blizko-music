import { google } from 'googleapis';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const GOOGLE_FOLDER_ID = '1u3OU7QWXT7uckz5_s4GGDnGyx-jo0K9P'; // Root MUSIC folder

// Map folder names to track categories
const CATEGORY_MAP = {
  'XXX': 'albums',
  'БРОСЬ': 'singles',
  'DEMO': 'demos',
};

async function initializeGoogleDrive() {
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

  return google.drive({ version: 'v3', auth });
}

async function getFilesInFolder(drive, folderId, folderName = '') {
  try {
    const response = await drive.files.list({
      q: `'${folderId}' in parents and trashed=false`,
      spaces: 'drive',
      fields: 'files(id, name, mimeType, size, webContentLink)',
      pageSize: 1000,
    });

    const files = response.data.files || [];
    const audioFiles = [];
    const folders = [];

    for (const file of files) {
      if (file.mimeType === 'inode/directory') {
        folders.push({ id: file.id, name: file.name });
      } else if (file.mimeType === 'audio/mpeg' || file.mimeType === 'audio/wav' || file.mimeType === 'audio/mp4') {
        audioFiles.push({
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          size: file.size,
          folderName: folderName,
        });
      }
    }

    return { audioFiles, folders };
  } catch (error) {
    console.error(`Failed to get files from folder ${folderId}:`, error);
    return { audioFiles: [], folders: [] };
  }
}

async function extractDuration(filename) {
  // For now, return a default duration
  // In production, use ffprobe or similar
  return 180; // 3 minutes
}

async function syncTracksFromGoogleDrive() {
  try {
    console.log('[Sync] Starting Google Drive sync...');

    const drive = await initializeGoogleDrive();
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'blizko_music',
    });

    // Get all folders in the MUSIC directory
    const { audioFiles: rootFiles, folders } = await getFilesInFolder(drive, GOOGLE_FOLDER_ID);

    let totalTracks = 0;
    let addedTracks = 0;

    // Process files in each subfolder
    for (const folder of folders) {
      const category = CATEGORY_MAP[folder.name] || 'demos';
      console.log(`[Sync] Processing folder: ${folder.name} (category: ${category})`);

      const { audioFiles } = await getFilesInFolder(drive, folder.id, folder.name);

      for (const file of audioFiles) {
        totalTracks++;

        // Extract artist and title from filename
        const nameParts = file.name.replace(/\.(mp3|wav|m4a|ogg)$/i, '').split(' - ');
        const artist = nameParts.length > 1 ? nameParts[0].trim() : 'Unknown Artist';
        const title = nameParts.length > 1 ? nameParts.slice(1).join(' - ').trim() : file.name;

        const duration = await extractDuration(file.name);

        try {
          // Check if track already exists
          const [existing] = await connection.execute(
            'SELECT id FROM tracks WHERE googleDriveId = ?',
            [file.id]
          );

          if (existing.length === 0) {
            // Insert new track
            await connection.execute(
              'INSERT INTO tracks (title, artist, duration, googleDriveId, googleDriveName, category, isActive) VALUES (?, ?, ?, ?, ?, ?, ?)',
              [title, artist, duration, file.id, file.name, category, true]
            );
            addedTracks++;
            console.log(`  ✓ Added: ${title} by ${artist}`);
          } else {
            console.log(`  - Skipped (already exists): ${title}`);
          }
        } catch (error) {
          console.error(`  ✗ Error adding track ${title}:`, error.message);
        }
      }
    }

    await connection.end();

    console.log(`\n[Sync] Complete!`);
    console.log(`  Total tracks found: ${totalTracks}`);
    console.log(`  New tracks added: ${addedTracks}`);
  } catch (error) {
    console.error('[Sync] Fatal error:', error);
    process.exit(1);
  }
}

// Run the sync
syncTracksFromGoogleDrive();
