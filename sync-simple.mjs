#!/usr/bin/env node
import { execSync } from 'child_process';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('ERROR: DATABASE_URL not set');
  process.exit(1);
}

const CATEGORIES = {
  'XXX': 'XXX',
  'БРОСЬ': 'БРОСЬ',
  'DEMO': 'Демки'
};

async function main() {
  const url = new URL(DATABASE_URL);
  const connection = await mysql.createConnection({
    host: url.hostname,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
    port: url.port || 4000,
    ssl: {
      rejectUnauthorized: false
    },
  });

  try {
    console.log('Syncing tracks from Google Drive...\n');

    for (const [folderName, category] of Object.entries(CATEGORIES)) {
      console.log(`Processing ${category} (${folderName})...`);
      
      try {
        const cmd = `rclone lsjson "manus_google_drive:MUSIC/${folderName}" --config /home/ubuntu/.gdrive-rclone.ini`;
        const output = execSync(cmd, { encoding: 'utf-8' });
        const files = JSON.parse(output);

        const audioFiles = files.filter(f => 
          /\.(mp3|wav|flac|m4a|aac)$/i.test(f.Name) && !f.IsDir
        );

        console.log(`Found ${audioFiles.length} audio files\n`);

        // Sort audio files by name to maintain order
        audioFiles.sort((a, b) => a.Name.localeCompare(b.Name));

        for (const file of audioFiles) {
          const title = file.Name.replace(/\.[^/.]+$/, '');
          const googleDriveId = file.ID || `${folderName}/${file.Name}`;
          const googleDriveName = `${folderName}/${file.Name}`;

          try {
            await connection.execute(
              `INSERT INTO tracks (title, artist, duration, googleDriveId, googleDriveName, category, isActive, createdAt, updatedAt)
               VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
               ON DUPLICATE KEY UPDATE updatedAt = NOW()`,
              [title, 'Blizko', 0, googleDriveId, googleDriveName, category, 1]
            );
            console.log(`✓ ${title}`);
          } catch (err) {
            console.error(`✗ ${title}: ${err.message}`);
          }
        }
      } catch (err) {
        console.error(`Error processing ${folderName}: ${err.message}`);
      }
    }

    console.log('\n✅ Sync complete!');
  } finally {
    await connection.end();
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
