CREATE TABLE `candidates` (
	`id` varchar(36) NOT NULL,
	`full_name` varchar(255) NOT NULL,
	`birth_date` varchar(10),
	`photo_url` varchar(500),
	`bio` text,
	`party_id` varchar(36) NOT NULL,
	`position_id` varchar(36) NOT NULL,
	`region_id` varchar(36) NOT NULL,
	`political_experience_years` int DEFAULT 0,
	`previous_positions` json,
	`education_level` enum('primary','secondary','bachelor','master','phd'),
	`education_details` json,
	`email` varchar(255),
	`website` varchar(500),
	`social_media` json,
	`is_active` boolean DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `candidates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chat_conversations` (
	`id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`user_id` int,
	`session_id` varchar(100) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chat_conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chat_messages` (
	`id` varchar(36) NOT NULL,
	`conversation_id` varchar(36) NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`source_chunks` json,
	`confidence` decimal(3,2),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `document_chunks` (
	`id` varchar(36) NOT NULL,
	`government_plan_id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`chunk_index` int NOT NULL,
	`content` longtext NOT NULL,
	`category` enum('economy','health','education','security','infrastructure','environment','social','other'),
	`embedding_id` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `document_chunks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `government_plan_analysis` (
	`id` varchar(36) NOT NULL,
	`government_plan_id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`summary` text,
	`economy_analysis` text,
	`health_analysis` text,
	`education_analysis` text,
	`security_analysis` text,
	`infrastructure_analysis` text,
	`environment_analysis` text,
	`social_analysis` text,
	`viability` decimal(3,1),
	`complexity` decimal(3,1),
	`key_highlights` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `government_plan_analysis_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `government_plans` (
	`id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`file_url` varchar(500),
	`file_key` varchar(500),
	`uploaded_at` timestamp NOT NULL DEFAULT (now()),
	`processed_at` timestamp,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`error_message` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `government_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parties` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`acronym` varchar(10),
	`color` varchar(7),
	`description` text,
	`founded_year` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parties_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `positions` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`level` enum('national','regional','municipal') NOT NULL,
	`description` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `positions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `promise_results` (
	`id` varchar(36) NOT NULL,
	`promise_id` varchar(36) NOT NULL,
	`status` enum('fulfilled','partially_fulfilled','not_fulfilled','in_progress','abandoned') NOT NULL,
	`completion_percentage` int DEFAULT 0,
	`description` text,
	`evidence_url` varchar(500),
	`evidence_source` varchar(255),
	`evaluation_date` varchar(10) NOT NULL,
	`verified_by` varchar(255),
	`verification_notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `promise_results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `promises` (
	`id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`category` enum('economy','health','education','security','infrastructure','environment','social','other') NOT NULL,
	`announced_date` varchar(10) NOT NULL,
	`target_date` varchar(10),
	`source_url` varchar(500),
	`source_name` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `promises_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `regions` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`level` enum('city','department','state') NOT NULL,
	`country` varchar(100) NOT NULL DEFAULT 'Colombia',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `regions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
