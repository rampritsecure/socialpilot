import { sql } from "drizzle-orm";
import { index, pgEnum, pgTableCreator, text, timestamp, varchar, uuid } from "drizzle-orm/pg-core";

export const createTable = pgTableCreator((name) => `socialpilot_${name}`);

// Enums
export const providerEnum = pgEnum("provider", ["linkedin", "twitter"]);
export const postStatusEnum = pgEnum("post_status", ["draft", "scheduled", "publishing", "published", "failed"]);
export const targetStatusEnum = pgEnum("target_status", ["pending", "published", "failed"]);

// Tables
export const users = createTable(
  "user",
  {
    id: varchar("id", { length: 255 }).primaryKey(), // Clerk User ID
    email: varchar("email", { length: 255 }).notNull(),
    firstName: varchar("first_name", { length: 255 }),
    lastName: varchar("last_name", { length: 255 }),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
  }
);

export const socialAccounts = createTable(
  "social_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id, { onDelete: "cascade" }),
    provider: providerEnum("provider").notNull(),
    providerAccountId: varchar("provider_account_id", { length: 255 }).notNull(),
    accessToken: text("access_token").notNull(),
    refreshToken: text("refresh_token"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
  },
  (table) => [
    index("social_account_user_provider_idx").on(table.userId, table.provider),
  ]
);

export const posts = createTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: varchar("user_id", { length: 255 }).notNull().references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    mediaUrls: text("media_urls").array(),
    status: postStatusEnum("status").default("draft").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).$onUpdate(() => new Date()),
  },
  (table) => [
    index("post_user_status_idx").on(table.userId, table.status),
  ]
);

export const postTargets = createTable(
  "post_targets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id").notNull().references(() => socialAccounts.id, { onDelete: "cascade" }),
    status: targetStatusEnum("status").default("pending").notNull(),
    publishedUrl: varchar("published_url", { length: 512 }),
    errorMessage: text("error_message"),
  }
);
