CREATE TABLE `applications` (
	`id` text PRIMARY KEY NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`location` text NOT NULL,
	`years_of_experience` integer NOT NULL,
	`current_company` text,
	`current_role` text,
	`linked_in` text,
	`portfolio` text,
	`expected_salary` text,
	`notice_period` text,
	`cover_letter` text,
	`role_applied_for` text NOT NULL,
	`department` text NOT NULL,
	`submitted_at` integer NOT NULL,
	`current_stage` text NOT NULL,
	`status` text NOT NULL,
	`assigned_reviewer` text,
	`priority` text NOT NULL,
	FOREIGN KEY (`assigned_reviewer`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `comments` (
	`id` text PRIMARY KEY NOT NULL,
	`application_id` text NOT NULL,
	`author` text NOT NULL,
	`author_role` text NOT NULL,
	`content` text NOT NULL,
	`timestamp` integer NOT NULL,
	`stage_id` text NOT NULL,
	FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `employees` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`email` text NOT NULL,
	`department` text
);
--> statement-breakpoint
CREATE TABLE `files` (
	`id` text PRIMARY KEY NOT NULL,
	`application_id` text NOT NULL,
	`name` text NOT NULL,
	`size` integer NOT NULL,
	`type` text NOT NULL,
	`uploaded_by` text NOT NULL,
	`uploaded_at` integer NOT NULL,
	`path` text NOT NULL,
	`stage_id` text NOT NULL,
	FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `interviews` (
	`id` text PRIMARY KEY NOT NULL,
	`stage_progress_id` text NOT NULL,
	`scheduled_date` integer NOT NULL,
	`duration` integer NOT NULL,
	`interviewers` text NOT NULL,
	`location` text,
	`meeting_link` text,
	`notes` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`stage_progress_id`) REFERENCES `stage_progress`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `stage_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`application_id` text NOT NULL,
	`stage_id` text NOT NULL,
	`status` text NOT NULL,
	`completed_at` integer,
	`completed_by` text,
	`notes` text,
	FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`application_id` text NOT NULL,
	`title` text NOT NULL,
	`assigned_to` text NOT NULL,
	`assigned_to_role` text NOT NULL,
	`due_date` integer,
	`completed` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`stage_id` text NOT NULL,
	FOREIGN KEY (`application_id`) REFERENCES `applications`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `employees_email_unique` ON `employees` (`email`);