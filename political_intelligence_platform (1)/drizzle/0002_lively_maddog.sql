CREATE TABLE `audit_logs` (
	`id` varchar(36) NOT NULL,
	`user_id` int NOT NULL,
	`action_type` enum('CREATE','UPDATE','DELETE','VIEW') NOT NULL,
	`entity_type` enum('candidate','party','promise','investigation','user') NOT NULL,
	`entity_id` varchar(36) NOT NULL,
	`data_before_json` text,
	`data_after_json` text,
	`source_justification` text NOT NULL,
	`source_url` varchar(2048),
	`ip_address` varchar(45),
	`user_agent` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','data_editor','master_admin') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `is_active` boolean DEFAULT true NOT NULL;