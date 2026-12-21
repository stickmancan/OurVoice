import { sql } from "drizzle-orm";
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const reviewFields = () => ({
  reviewReason: text("review_reason").notNull().default(""),
  reviewedAt: text("reviewed_at"), reviewKey: text("review_key"),
  version: integer("version").notNull().default(1),
});

export const ownerBindings = sqliteTable("community_owner_binding", {
  singleton: integer("singleton").primaryKey().notNull().default(1),
  authUserId: text("auth_user_id").notNull(), boundAt: text("bound_at").notNull(),
}, t => [check("one_owner_binding", sql`${t.singleton} = 1`), uniqueIndex("owner_auth_unique").on(t.authUserId)]);

export const members = sqliteTable("community_members", {
  id: text("id").primaryKey().notNull(), authUserId: text("auth_user_id").notNull(),
  email: text("email").notNull(), displayName: text("display_name").notNull(),
  introduction: text("introduction").notNull().default(""), area: text("area").notNull().default(""),
  contactPreference: text("contact_preference").notNull().default("written"),
  charterAccepted: integer("charter_accepted").notNull().default(0),
  status: text("status").notNull().default("pending"), role: text("role").notNull().default("member"),
  humanCheck: text("human_check"), conversationAt: text("conversation_at"),
  createdAt: text("created_at").notNull(), updatedAt: text("updated_at").notNull(), ...reviewFields(),
}, t => [
  uniqueIndex("member_auth_unique").on(t.authUserId), index("member_review_queue").on(t.status, t.createdAt),
  check("member_status", sql`${t.status} in ('pending','approved','declined','suspended')`),
  check("member_role", sql`${t.role} in ('member','owner')`), check("member_charter", sql`${t.charterAccepted} in (0,1)`),
]);

export const posts = sqliteTable("community_posts", {
  id: text("id").primaryKey().notNull(), authorId: text("author_id").notNull().references(() => members.id),
  title: text("title").notNull(), reasoning: text("reasoning").notNull(), counterpoint: text("counterpoint").notNull().default(""),
  topic: text("topic").notNull(), sourcesJson: text("sources_json").notNull().default("[]"), trimarc: text("trimarc"),
  publishConsent: integer("publish_consent").notNull(), civilityConfirmed: integer("civility_confirmed").notNull(),
  status: text("status").notNull().default("pending"), createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(), publishedAt: text("published_at"), ...reviewFields(),
}, t => [
  index("posts_feed").on(t.status, t.publishedAt, t.id), index("posts_author").on(t.authorId, t.createdAt),
  check("post_status", sql`${t.status} in ('pending','published','returned','removed','withdrawn')`),
  check("post_consent", sql`${t.publishConsent} = 1 and ${t.civilityConfirmed} = 1`),
]);

export const replies = sqliteTable("community_replies", {
  id: text("id").primaryKey().notNull(), postId: text("post_id").notNull().references(() => posts.id),
  authorId: text("author_id").notNull().references(() => members.id), body: text("body").notNull(), kind: text("kind").notNull(),
  publishConsent: integer("publish_consent").notNull(), status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(), updatedAt: text("updated_at").notNull(), publishedAt: text("published_at"), ...reviewFields(),
}, t => [
  index("replies_post").on(t.postId, t.status, t.createdAt), index("replies_author").on(t.authorId, t.createdAt),
  check("reply_status", sql`${t.status} in ('pending','published','returned','removed','withdrawn')`),
  check("reply_kind", sql`${t.kind} in ('question','evidence','counterpoint')`), check("reply_consent", sql`${t.publishConsent} = 1`),
]);

export const receptions = sqliteTable("community_receptions", {
  postId: text("post_id").notNull().references(() => posts.id), memberId: text("member_id").notNull().references(() => members.id),
  value: integer("value").notNull(), reason: text("reason").notNull().default(""), shareInTotals: integer("share_in_totals").notNull(),
  createdAt: text("created_at").notNull(), updatedAt: text("updated_at").notNull(),
}, t => [primaryKey({ columns: [t.postId, t.memberId] }), index("receptions_member").on(t.memberId),
  check("reception_value", sql`${t.value} between -1 and 3`), check("reception_visibility", sql`${t.shareInTotals} in (0,1)`)]);

export const reports = sqliteTable("community_reports", {
  id: text("id").primaryKey().notNull(), memberId: text("member_id").notNull().references(() => members.id),
  postId: text("post_id").notNull().references(() => posts.id), reason: text("reason").notNull(),
  status: text("status").notNull().default("open"), resolution: text("resolution").notNull().default(""),
  createdAt: text("created_at").notNull(), resolvedAt: text("resolved_at"), ...reviewFields(),
}, t => [index("report_queue").on(t.status, t.createdAt), check("report_status", sql`${t.status} in ('open','resolved')`)]);

export const appeals = sqliteTable("community_appeals", {
  id: text("id").primaryKey().notNull(), memberId: text("member_id").notNull().references(() => members.id),
  reason: text("reason").notNull(), status: text("status").notNull().default("open"), resolution: text("resolution").notNull().default(""),
  createdAt: text("created_at").notNull(), resolvedAt: text("resolved_at"), ...reviewFields(),
}, t => [index("appeal_queue").on(t.status, t.createdAt), check("appeal_status", sql`${t.status} in ('open','resolved')`)]);

export const meetups = sqliteTable("community_meetups", {
  id: text("id").primaryKey().notNull(), organizerId: text("organizer_id").notNull().references(() => members.id),
  title: text("title").notNull(), area: text("area").notNull(), venue: text("venue").notNull(), startsAt: text("starts_at").notNull(),
  description: text("description").notNull(), accessibility: text("accessibility").notNull(), capacity: integer("capacity").notNull(),
  publicVenueConfirmed: integer("public_venue_confirmed").notNull(), status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(), updatedAt: text("updated_at").notNull(), publishedAt: text("published_at"), ...reviewFields(),
}, t => [index("meetup_upcoming").on(t.status, t.startsAt), check("meetup_capacity", sql`${t.capacity} between 3 and 50`),
  check("meetup_public_venue", sql`${t.publicVenueConfirmed} = 1`), check("meetup_status", sql`${t.status} in ('pending','published','returned','cancelled')`)]);

export const interests = sqliteTable("community_interests", {
  meetupId: text("meetup_id").notNull().references(() => meetups.id), memberId: text("member_id").notNull().references(() => members.id),
  createdAt: text("created_at").notNull(),
}, t => [primaryKey({ columns: [t.meetupId, t.memberId] }), index("interest_member").on(t.memberId)]);

export const audit = sqliteTable("community_audit", {
  id: text("id").primaryKey().notNull(), actorId: text("actor_id").notNull().references(() => members.id),
  entityType: text("entity_type").notNull(), entityId: text("entity_id").notNull(),
  subjectMemberId: text("subject_member_id").notNull().references(() => members.id),
  action: text("action").notNull(), reason: text("reason").notNull(), createdAt: text("created_at").notNull(),
}, t => [index("audit_subject").on(t.subjectMemberId, t.createdAt)]);

export const dailyUsage = sqliteTable("community_daily_usage", {
  authUserId: text("auth_user_id").notNull(), bucket: text("bucket").notNull(), day: text("day").notNull(),
  count: integer("count").notNull().default(0),
}, t => [primaryKey({ columns: [t.authUserId, t.bucket, t.day] })]);
