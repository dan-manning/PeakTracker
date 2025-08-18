import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const peaks = pgTable("peaks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  elevation: integer("elevation").notNull(),
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  region: text("region").default("New Hampshire"),
});

export const hikes = pgTable("hikes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  peakId: varchar("peak_id").notNull().references(() => peaks.id),
  dateHiked: timestamp("date_hiked").notNull(),
  weather: text("weather"),
  notes: text("notes"),
  companions: text("companions"),
  photos: text("photos").array(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertPeakSchema = createInsertSchema(peaks).omit({
  id: true,
});

export const insertHikeSchema = createInsertSchema(hikes).omit({
  id: true,
  createdAt: true,
});

export type InsertPeak = z.infer<typeof insertPeakSchema>;
export type Peak = typeof peaks.$inferSelect;
export type InsertHike = z.infer<typeof insertHikeSchema>;
export type Hike = typeof hikes.$inferSelect;

export type PeakWithHikes = Peak & {
  hikes: Hike[];
  isCompleted: boolean;
  lastHiked?: string;
};
