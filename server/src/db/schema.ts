import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// Mirrors src/types/index.ts `Employee`. Auth/real user identity comes in Phase 2 —
// this table exists now so applications can reference reviewers/assignees by id.
export const employees = sqliteTable('employees', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role', { enum: ['HR', 'Manager', 'Finance', 'Technical', 'Executive'] }).notNull(),
  email: text('email').notNull().unique(),
  department: text('department'),
});

// Mirrors `Application` + flattened `CandidateInfo`.
export const applications = sqliteTable('applications', {
  id: text('id').primaryKey(),

  // CandidateInfo (flattened)
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  location: text('location').notNull(),
  yearsOfExperience: integer('years_of_experience').notNull(),
  currentCompany: text('current_company'),
  currentRole: text('current_role'),
  linkedIn: text('linked_in'),
  portfolio: text('portfolio'),
  expectedSalary: text('expected_salary'),
  noticePeriod: text('notice_period'),
  coverLetter: text('cover_letter'),

  roleAppliedFor: text('role_applied_for').notNull(),
  department: text('department').notNull(),
  submittedAt: integer('submitted_at', { mode: 'timestamp' }).notNull(),
  currentStage: text('current_stage').notNull(),
  status: text('status', {
    enum: ['pending', 'in_progress', 'completed', 'rejected', 'on_hold', 'offered'],
  }).notNull(),
  assignedReviewer: text('assigned_reviewer').references(() => employees.id),
  priority: text('priority', { enum: ['low', 'medium', 'high'] }).notNull(),
});

// Mirrors `StageProgress`. One row per stage per application.
export const stageProgress = sqliteTable('stage_progress', {
  id: text('id').primaryKey(),
  applicationId: text('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  stageId: text('stage_id').notNull(),
  status: text('status', {
    enum: ['not_started', 'in_progress', 'completed', 'skipped'],
  }).notNull(),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  completedBy: text('completed_by'),
  notes: text('notes'),
});

// Mirrors `Interview`, one-to-one with a stage_progress row.
export const interviews = sqliteTable('interviews', {
  id: text('id').primaryKey(),
  stageProgressId: text('stage_progress_id').notNull().references(() => stageProgress.id, { onDelete: 'cascade' }),
  scheduledDate: integer('scheduled_date', { mode: 'timestamp' }).notNull(),
  duration: integer('duration').notNull(),
  // interviewers is a string[] on the frontend; stored as JSON text here.
  interviewers: text('interviewers', { mode: 'json' }).$type<string[]>().notNull(),
  location: text('location'),
  meetingLink: text('meeting_link'),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

// Mirrors `Comment`.
export const comments = sqliteTable('comments', {
  id: text('id').primaryKey(),
  applicationId: text('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  author: text('author').notNull(),
  authorRole: text('author_role').notNull(),
  content: text('content').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  stageId: text('stage_id').notNull(),
});

// Mirrors `Task`.
export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  applicationId: text('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  assignedTo: text('assigned_to').notNull(),
  assignedToRole: text('assigned_to_role').notNull(),
  dueDate: integer('due_date', { mode: 'timestamp' }),
  completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  stageId: text('stage_id').notNull(),
});

// Mirrors `FileUpload` — note: stores a `path` on disk, not a base64 `url`.
// Phase 3 wires up the actual upload endpoint that writes to this table.
export const files = sqliteTable('files', {
  id: text('id').primaryKey(),
  applicationId: text('application_id').notNull().references(() => applications.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  size: integer('size').notNull(),
  type: text('type').notNull(),
  uploadedBy: text('uploaded_by').notNull(),
  uploadedAt: integer('uploaded_at', { mode: 'timestamp' }).notNull(),
  path: text('path').notNull(),
  stageId: text('stage_id').notNull(),
});
