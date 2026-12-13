import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

// one unsent message. read by exactly one stranger.
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    body: text("body").notNull(),
    toLabel: text("to_label"),
    country: text("country"),
    writerHash: text("writer_hash").notNull(),
    // open -> claimed (read) -> replied
    status: text("status").notNull().default("open"),
    readerHash: text("reader_hash"),
    // where it was read, for the airmail map. country only.
    readerCountry: text("reader_country"),
    claimedAt: timestamp("claimed_at", { withTimezone: true }),
    hidden: boolean("hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("messages_queue_idx").on(t.status, t.hidden, t.createdAt),
    index("messages_writer_idx").on(t.writerHash),
    index("messages_reader_idx").on(t.readerHash, t.status),
  ],
);

// one kind line back. at most one per message.
export const replies = pgTable(
  "replies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    messageId: uuid("message_id")
      .notNull()
      .references(() => messages.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    readerHash: text("reader_hash").notNull(),
    hidden: boolean("hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("replies_message_uq").on(t.messageId)],
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    targetType: text("target_type").notNull(), // "message" | "reply"
    targetId: uuid("target_id").notNull(),
    reporterHash: text("reporter_hash").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("reports_once_uq").on(t.targetType, t.targetId, t.reporterHash)],
);

// fixed-window counters for per-ip rate limiting
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);
