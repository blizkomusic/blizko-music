import { spawn } from 'child_process';
import { getDb } from './db.ts';
import { tracks } from '../drizzle/schema.ts';

const GOOGLE_DRIVE_FOLDER = '1u3OU7QWXT7uckz5_s4GGDnGyx-jo0K9P';
const CATEGORIES = {
  'XXX': 'albums',
  'БРОСЬ': 'singles',
  'DEMO': 'demos'
};

async function syncTracksFromGoogleDrive() {
  const db = await getDb();
  if (!db) {
    console.error('Database not available');
    process.exit(1);
  }

  try {
    console.log('Starting sync from Google Drive...');

    for (const [folderName, category] of Object.entries(CATEGORIES)) {
      console.log(`\nSyncing ${category} from ${folderName}...`);
      
      const rclonePath = `manus_google_drive:MUSIC/${folderName}`;
      
      // List files in the folder
      const files = await new Promise((resolve, reject) => {
        let output = '';
        const proc = spawn('rclone', ['lsjson', rclonePath, '--config', '/home/ubuntu/.gdrive-rclone.ini']);
        
        proc.stdout.on('data', (data) => {
          output += data.toString();
        });
        
        proc.on('close', (code) => {
          if (code === 0) {
            try {
              const parsed = JSON.parse(output);
              resolve(parsed);
            } catch (e) {
              resolve([]);
            }
          } else {
            resolve([]);
          }
        });
        
        proc.on('error', reject);
      });

      // Filter audio files
      const audioFiles = files.filter(f => 
        /\.(mp3|wav|flac|m4a|aac)$/i.test(f.Name) && !f.IsDir
      );

      console.log(`Found ${audioFiles.length} audio files in ${folderName}`);

      for (const file of audioFiles) {
        const trackName = file.Name.replace(/\.[^/.]+$/, '');
        const fileSize = file.Size;
        
        // Insert or update track
        await db.insert(tracks).values({
          title: trackName,
          category: category,
          fileSize: fileSize,
          googleDrivePath: `MUSIC/${folderName}/${file.Name}`,
          duration: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        }).onDuplicateKeyUpdate({
          set: {
            fileSize: fileSize,
            updatedAt: new Date()
          }
        });

        console.log(`✓ Synced: ${trackName}`);
      }
    }

    console.log('\n✅ Sync completed successfully!');
  } catch (error) {
    console.error('Sync failed:', error);
    process.exit(1);
  }
}

syncTracksFromGoogleDrive();
