import {
  pgTable,
  text,
  timestamp,
  boolean,
  jsonb,
  date,
  serial,
  integer,
  primaryKey,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/* ───────────── Better Auth core tables ───────────── */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  preferredBibleId: text("preferred_bible_id"),
  timezone: text("timezone").default("UTC"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ───────────── App tables ───────────── */

export const favorite = pgTable(
  "favorite",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    verseId: text("verse_id").notNull(),
    bibleId: text("bible_id").notNull(),
    reference: text("reference").notNull(),
    text: text("text").notNull(),
    artId: text("art_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("favorite_user_verse_bible").on(t.userId, t.verseId, t.bibleId),
    index("favorite_user_idx").on(t.userId),
  ],
);

export const reflection = pgTable(
  "reflection",
  {
    id: serial("id").primaryKey(),
    favoriteId: integer("favorite_id")
      .notNull()
      .references(() => favorite.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("reflection_favorite_idx").on(t.favoriteId)],
);

export type FaithSummaryContent = {
  title: string;
  summary: string;
  themes: string[];
  encouragement: string;
  suggestedVerseIds: string[];
};

export const faithSummary = pgTable("faith_summary", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  favoritesHash: text("favorites_hash").notNull(),
  content: jsonb("content").$type<FaithSummaryContent>().notNull(),
  model: text("model").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const summaryGeneration = pgTable(
  "summary_generation",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("summary_generation_user_idx").on(t.userId, t.createdAt)],
);

export const verseView = pgTable(
  "verse_view",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    verseId: text("verse_id").notNull(),
    bibleId: text("bible_id").notNull(),
    reference: text("reference").notNull(),
    viewedAt: timestamp("viewed_at").notNull().defaultNow(),
  },
  (t) => [index("verse_view_user_idx").on(t.userId, t.viewedAt)],
);

export const userActivity = pgTable(
  "user_activity",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);

export const pushSubscription = pgTable("push_subscription", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  timezone: text("timezone"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
