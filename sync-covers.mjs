#!/usr/bin/env node
import { execSync } from 'child_process';
import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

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

async function downloadCover(folderName, coverFileName) {
  try {
    const cmd = `rclone copyto "manus_google_drive:MUSIC/${folderName}/${coverFileName}" "/tmp/${folderName}_${coverFileName}" --config /home/ubuntu/.gdrive-rclone.ini`;
    execSync(cmd, { encoding: 'utf-8' });
    console.log(`✓ Downloaded cover: ${coverFileName}`);
    return `/tmp/${folderName}_${coverFileName}`;
  } catch (err) {
    console.error(`✗ Failed to download cover: ${err.message}`);
    return null;
  }
}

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
    console.log('Syncing album covers from Google Drive...\n');

    for (const [folderName, category] of Object.entries(CATEGORIES)) {
      console.log(`Processing ${category} (${folderName})...`);
      
      try {
        const cmd = `rclone lsjson "manus_google_drive:MUSIC/${folderName}" --config /home/ubuntu/.gdrive-rclone.ini`;
        const output = execSync(cmd, { encoding: 'utf-8' });
        const files = JSON.parse(output);

        // Find cover image (album.png, cover.png, cover.jpg, etc.)
        const coverFile = files.find(f => 
          /\.(png|jpg|jpeg)$/i.test(f.Name) && 
          /cover|album/i.test(f.Name) &&
          !f.IsDir
        );

        if (coverFile) {
          console.log(`Found cover: ${coverFile.Name}`);
          const coverPath = await downloadCover(folderName, coverFile.Name);
          
          if (coverPath && fs.existsSync(coverPath)) {
            // For now, just store the local path
            // In production, upload to S3 and store the URL
            const coverUrl = `/covers/${folderName}_${coverFile.Name}`;
            
            // Update all tracks in this category with the cover URL
            await connection.execute(
              `UPDATE tracks SET coverUrl = ? WHERE category = ?`,
              [coverUrl, category]
            );
            console.log(`✓ Updated cover for ${category}: ${coverUrl}\n`);
          }
        } else {
          console.log(`No cover image found for ${category}\n`);
        }
      } catch (err) {
        console.error(`Error processing ${folderName}: ${err.message}`);
      }
    }

    console.log('✅ Cover sync complete!');
  } finally {
    await connection.end();
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
