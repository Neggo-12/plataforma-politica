CREATE TABLE `candidate_scores` (
	`id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`experience_index` decimal(5,2) DEFAULT '0',
	`compliance_index` decimal(5,2) DEFAULT '0',
	`integrity_index` decimal(5,2) DEFAULT '0',
	`overall_score` decimal(5,2) DEFAULT '0',
	`calculated_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `candidate_scores_id` PRIMARY KEY(`id`),
	CONSTRAINT `candidate_scores_candidate_id_unique` UNIQUE(`candidate_id`)
);
--> statement-breakpoint
CREATE TABLE `chat_response_cache` (
	`id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`question_hash` varchar(64) NOT NULL,
	`question` text NOT NULL,
	`response` text NOT NULL,
	`source_chunks` json,
	`confidence` decimal(3,2),
	`hits` int DEFAULT 1,
	`ttl_expires` timestamp,
	`last_used` timestamp NOT NULL DEFAULT (now()),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_response_cache_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `electoral_compatibility` (
	`id` varchar(36) NOT NULL,
	`questionnaire_id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`compatibility_score` decimal(5,2),
	`match_percentage` decimal(5,2),
	`ranking` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `electoral_compatibility_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `electoral_questionnaires` (
	`id` varchar(36) NOT NULL,
	`user_id` int,
	`session_id` varchar(100) NOT NULL,
	`answers` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `electoral_questionnaires_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `investigations` (
	`id` varchar(36) NOT NULL,
	`candidate_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`status` enum('open','closed','dismissed','convicted') NOT NULL,
	`source_url` varchar(500),
	`source_name` varchar(255),
	`official_gazette_url` varchar(500),
	`is_verified` boolean DEFAULT false,
	`verification_status` enum('verified','unverified','pending') DEFAULT 'pending',
	`start_date` varchar(10),
	`end_date` varchar(10),
	`verdict` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `investigations_id` PRIMARY KEY(`id`)
);
