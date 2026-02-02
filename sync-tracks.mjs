import { spawn } from 'child_process';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL || 'mysql://root:password@localhost:3306/blizko_music';

const CATEGORIES = {
  'XXX': 'albums',
  'БРОСЬ': 'singles',
  'DEMO': 'demos'
};

async function getConnection() {
  const url = new URL(DATABASE_URL);
  return mysql.createConnection({
    host: url.hostname,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
  });
}

async function listFilesFromGoogleDrive(folderPath) {
  return new Promise((resolve, reject) => {
    let output = '';
    const proc = spawn('rclone', [
      'lsjson',
      `manus_google_drive:${folderPath}`,
      '--config', '/home/ubuntu/.gdrive-rclone.ini'
    ]);

    proc.stdout.on('data', (data) => {
      output += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        try {
          resolve(JSON.parse(output));
        } catch (e) {
          resolve([]);
        }
      } else {
        resolve([]);
      }
    });

    proc.on('error', reject);
  });
}

async function syncTracksFromGoogleDrive() {
  const connection = await getConnection();

  try {
    console.log('Starting sync from Google Drive...\n');

    for (const [folderName, category] of Object.entries(CATEGORIES)) {
      console.log(`Syncing ${category} from ${folderName}...`);

      const folderPath = `MUSIC/${folderName}`;
      const files = await listFilesFromGoogleDrive(folderPath);

      // Filter audio files
      const audioFiles = files.filter(f =>
        /\.(mp3|wav|flac|m4a|aac)$/i.test(f.Name) && !f.IsDir
      );

      console.log(`Found ${audioFiles.length} audio files\n`);

      for (const file of audioFiles) {
        const trackName = file.Name.replace(/\.[^/.]+$/, '');
        const googleDriveId = file.ID || `${folderName}/${file.Name}`;
        const googleDriveName = `${folderName}/${file.Name}`;

        try {
          // Insert or update track
          await connection.execute(
            `INSERT INTO tracks (title, artist, duration, googleDriveId, googleDriveName, category, isActive, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
             ON DUPLICATE KEY UPDATE
             updatedAt = NOW()`,
            [trackName, 'Blizko', 0, googleDriveId, googleDriveName, category, true]
          );

          console.log(`✓ Synced: ${trackName}`);
        } catch (error) {
          console.error(`✗ Error syncing ${trackName}:`, error.message);
        }
      }

      console.log('');
    }

    console.log('✅ Sync completed successfully!');
  } catch (error) {
    console.error('Sync failed:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

syncTracksFromGoogleDrive();
