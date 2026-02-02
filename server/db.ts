import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, tracks, playlists, playlistTracks, userPreferences, playHistory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Track-related queries
export async function getAllTracks() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tracks).where(eq(tracks.isActive, true)).orderBy(desc(tracks.createdAt));
}

export async function getTracksByCategory(category: 'albums' | 'singles' | 'features' | 'demos') {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tracks)
    .where(eq(tracks.category, category) && eq(tracks.isActive, true))
    .orderBy(desc(tracks.createdAt));
}

export async function getTrackById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(tracks).where(eq(tracks.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getTrackByGoogleDriveId(googleDriveId: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(tracks).where(eq(tracks.googleDriveId, googleDriveId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createTrack(track: typeof tracks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(tracks).values(track);
  return result;
}

export async function updateTrack(id: number, data: Partial<typeof tracks.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(tracks).set(data).where(eq(tracks.id, id));
}

// Playlist-related queries
export async function getUserPlaylists(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(playlists).where(eq(playlists.userId, userId)).orderBy(desc(playlists.createdAt));
}

export async function getPlaylistWithTracks(playlistId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const playlist = await db.select().from(playlists).where(eq(playlists.id, playlistId)).limit(1);
  if (playlist.length === 0) return null;
  
  const playlistTracksList = await db.select().from(playlistTracks)
    .where(eq(playlistTracks.playlistId, playlistId))
    .orderBy(playlistTracks.position);
  
  const trackIds = playlistTracksList.map(pt => pt.trackId);
  const trackList = trackIds.length > 0 
    ? await db.select().from(tracks).where(eq(tracks.id, trackIds[0]))
    : [];
  
  return {
    ...playlist[0],
    tracks: trackList,
  };
}

export async function createPlaylist(userId: number, name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(playlists).values({
    userId,
    name,
    description,
  });
}

// User preferences
export async function getUserPreferences(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateUserPreferences(userId: number, data: Partial<typeof userPreferences.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getUserPreferences(userId);
  if (existing) {
    return db.update(userPreferences).set(data).where(eq(userPreferences.userId, userId));
  } else {
    return db.insert(userPreferences).values({
      userId,
      ...data,
    });
  }
}

// Play history
export async function recordPlayHistory(userId: number, trackId: number, duration: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(playHistory).values({
    userId,
    trackId,
    duration,
  });
}

export async function getUserPlayHistory(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(playHistory)
    .where(eq(playHistory.userId, userId))
    .orderBy(desc(playHistory.playedAt))
    .limit(limit);
}
