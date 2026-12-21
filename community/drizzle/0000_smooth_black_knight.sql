CREATE TABLE `community_appeals` (
	`id` text PRIMARY KEY NOT NULL,
	`member_id` text NOT NULL,
	`reason` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`resolution` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`resolved_at` text,
	`review_reason` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`review_key` text,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "appeal_status" CHECK("community_appeals"."status" in ('open','resolved'))
);
--> statement-breakpoint
CREATE INDEX `appeal_queue` ON `community_appeals` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `community_audit` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_id` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`subject_member_id` text NOT NULL,
	`action` text NOT NULL,
	`reason` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`actor_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subject_member_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `audit_subject` ON `community_audit` (`subject_member_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `community_daily_usage` (
	`auth_user_id` text NOT NULL,
	`bucket` text NOT NULL,
	`day` text NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`auth_user_id`, `bucket`, `day`)
);
--> statement-breakpoint
CREATE TABLE `community_interests` (
	`meetup_id` text NOT NULL,
	`member_id` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`meetup_id`, `member_id`),
	FOREIGN KEY (`meetup_id`) REFERENCES `community_meetups`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `interest_member` ON `community_interests` (`member_id`);--> statement-breakpoint
CREATE TABLE `community_meetups` (
	`id` text PRIMARY KEY NOT NULL,
	`organizer_id` text NOT NULL,
	`title` text NOT NULL,
	`area` text NOT NULL,
	`venue` text NOT NULL,
	`starts_at` text NOT NULL,
	`description` text NOT NULL,
	`accessibility` text NOT NULL,
	`capacity` integer NOT NULL,
	`public_venue_confirmed` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`published_at` text,
	`review_reason` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`review_key` text,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`organizer_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "meetup_capacity" CHECK("community_meetups"."capacity" between 3 and 50),
	CONSTRAINT "meetup_public_venue" CHECK("community_meetups"."public_venue_confirmed" = 1),
	CONSTRAINT "meetup_status" CHECK("community_meetups"."status" in ('pending','published','returned','cancelled'))
);
--> statement-breakpoint
CREATE INDEX `meetup_upcoming` ON `community_meetups` (`status`,`starts_at`);--> statement-breakpoint
CREATE TABLE `community_members` (
	`id` text PRIMARY KEY NOT NULL,
	`auth_user_id` text NOT NULL,
	`email` text NOT NULL,
	`display_name` text NOT NULL,
	`introduction` text DEFAULT '' NOT NULL,
	`area` text DEFAULT '' NOT NULL,
	`contact_preference` text DEFAULT 'written' NOT NULL,
	`charter_accepted` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`human_check` text,
	`conversation_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`review_reason` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`review_key` text,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT "member_status" CHECK("community_members"."status" in ('pending','approved','declined','suspended')),
	CONSTRAINT "member_role" CHECK("community_members"."role" in ('member','owner')),
	CONSTRAINT "member_charter" CHECK("community_members"."charter_accepted" in (0,1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `member_auth_unique` ON `community_members` (`auth_user_id`);--> statement-breakpoint
CREATE INDEX `member_review_queue` ON `community_members` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `community_owner_binding` (
	`singleton` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`auth_user_id` text NOT NULL,
	`bound_at` text NOT NULL,
	CONSTRAINT "one_owner_binding" CHECK("community_owner_binding"."singleton" = 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `owner_auth_unique` ON `community_owner_binding` (`auth_user_id`);--> statement-breakpoint
CREATE TABLE `community_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`author_id` text NOT NULL,
	`title` text NOT NULL,
	`reasoning` text NOT NULL,
	`counterpoint` text DEFAULT '' NOT NULL,
	`topic` text NOT NULL,
	`sources_json` text DEFAULT '[]' NOT NULL,
	`trimarc` text,
	`publish_consent` integer NOT NULL,
	`civility_confirmed` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`published_at` text,
	`review_reason` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`review_key` text,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "post_status" CHECK("community_posts"."status" in ('pending','published','returned','removed','withdrawn')),
	CONSTRAINT "post_consent" CHECK("community_posts"."publish_consent" = 1 and "community_posts"."civility_confirmed" = 1)
);
--> statement-breakpoint
CREATE INDEX `posts_feed` ON `community_posts` (`status`,`published_at`,`id`);--> statement-breakpoint
CREATE INDEX `posts_author` ON `community_posts` (`author_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `community_receptions` (
	`post_id` text NOT NULL,
	`member_id` text NOT NULL,
	`value` integer NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`share_in_totals` integer NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`post_id`, `member_id`),
	FOREIGN KEY (`post_id`) REFERENCES `community_posts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "reception_value" CHECK("community_receptions"."value" between -1 and 3),
	CONSTRAINT "reception_visibility" CHECK("community_receptions"."share_in_totals" in (0,1))
);
--> statement-breakpoint
CREATE INDEX `receptions_member` ON `community_receptions` (`member_id`);--> statement-breakpoint
CREATE TABLE `community_replies` (
	`id` text PRIMARY KEY NOT NULL,
	`post_id` text NOT NULL,
	`author_id` text NOT NULL,
	`body` text NOT NULL,
	`kind` text NOT NULL,
	`publish_consent` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`published_at` text,
	`review_reason` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`review_key` text,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`post_id`) REFERENCES `community_posts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`author_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "reply_status" CHECK("community_replies"."status" in ('pending','published','returned','removed','withdrawn')),
	CONSTRAINT "reply_kind" CHECK("community_replies"."kind" in ('question','evidence','counterpoint')),
	CONSTRAINT "reply_consent" CHECK("community_replies"."publish_consent" = 1)
);
--> statement-breakpoint
CREATE INDEX `replies_post` ON `community_replies` (`post_id`,`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `replies_author` ON `community_replies` (`author_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `community_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`member_id` text NOT NULL,
	`post_id` text NOT NULL,
	`reason` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`resolution` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`resolved_at` text,
	`review_reason` text DEFAULT '' NOT NULL,
	`reviewed_at` text,
	`review_key` text,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `community_members`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`post_id`) REFERENCES `community_posts`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "report_status" CHECK("community_reports"."status" in ('open','resolved'))
);
--> statement-breakpoint
CREATE INDEX `report_queue` ON `community_reports` (`status`,`created_at`);