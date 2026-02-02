import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import type { TrackCategory } from "../drizzle/schema";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Music player routes
  tracks: router({
    // Get all active tracks
    getAll: publicProcedure.query(async () => {
      return db.getAllTracks();
    }),

    // Get tracks by category
    getByCategory: publicProcedure
      .input(z.enum(["albums", "singles", "features", "demos"]))
      .query(async ({ input }) => {
        return db.getTracksByCategory(input);
      }),

    // Get single track by ID
    getById: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        const track = await db.getTrackById(input);
        if (!track) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Track not found",
          });
        }
        return track;
      }),

    // Admin: Create track (requires authentication)
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        artist: z.string().min(1),
        duration: z.number().positive(),
        googleDriveId: z.string().min(1),
        googleDriveName: z.string().min(1),
        category: z.enum(["albums", "singles", "features", "demos"]),
        coverUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createTrack({
          title: input.title,
          artist: input.artist,
          duration: input.duration,
          googleDriveId: input.googleDriveId,
          googleDriveName: input.googleDriveName,
          category: input.category,
          coverUrl: input.coverUrl,
        });
      }),

    // Admin: Update track
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        artist: z.string().optional(),
        duration: z.number().positive().optional(),
        category: z.enum(["albums", "singles", "features", "demos"]).optional(),
        coverUrl: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateTrack(id, data);
      }),
  }),

  // Playlists
  playlists: router({
    // Get user's playlists
    getUserPlaylists: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      return db.getUserPlaylists(ctx.user.id);
    }),

    // Get playlist with tracks
    getWithTracks: protectedProcedure
      .input(z.number())
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const playlist = await db.getPlaylistWithTracks(input);
        if (!playlist) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Playlist not found",
          });
        }
        return playlist;
      }),

    // Create playlist
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        return db.createPlaylist(ctx.user.id, input.name, input.description);
      }),
  }),

  // User preferences
  preferences: router({
    // Get user preferences
    get: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const prefs = await db.getUserPreferences(ctx.user.id);
      return prefs || {
        userId: ctx.user.id,
        volume: 1.0,
        theme: "dark",
        autoplay: true,
      };
    }),

    // Update user preferences
    update: protectedProcedure
      .input(z.object({
        volume: z.number().min(0).max(1).optional(),
        theme: z.enum(["dark", "light"]).optional(),
        autoplay: z.boolean().optional(),
        lastPlayedTrackId: z.number().optional(),
        lastPlayedPosition: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const data: Record<string, any> = { ...input };
        if (input.volume !== undefined) {
          data.volume = String(input.volume);
        }
        return db.updateUserPreferences(ctx.user.id, data);
      }),
  }),

  // Play history
  history: router({
    // Record track play
    record: protectedProcedure
      .input(z.object({
        trackId: z.number(),
        duration: z.number().positive(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        return db.recordPlayHistory(ctx.user.id, input.trackId, input.duration);
      }),

    // Get user's play history
    getHistory: protectedProcedure
      .input(z.object({
        limit: z.number().max(100).default(50),
      }))
      .query(async ({ input, ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        return db.getUserPlayHistory(ctx.user.id, input.limit);
      }),
  }),

  // Telegram Web App integration
  telegram: router({
    // Get Web App data
    getWebAppData: publicProcedure.query(async () => {
      return {
        botUsername: process.env.TELEGRAM_BOT_USERNAME || "BlizkoMusicBot",
        appUrl: process.env.TELEGRAM_APP_URL || "https://blizko-music.example.com",
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
