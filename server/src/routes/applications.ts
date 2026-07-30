import type { FastifyInstance } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { db } from '../db/client.js';
import { applications, stageProgress, comments, tasks } from '../db/schema.js';
import { STAGE_CONFIGS } from '../shared-types.js';

// Phase 1 scope: applications, stage progress, comments, tasks.
// File uploads (Phase 3) and auth/permission checks (Phase 2) are not wired up yet —
// these routes are intentionally open, mirroring the current no-auth frontend behavior.
export async function applicationRoutes(app: FastifyInstance) {
  // List all applications, each with its stage progress, comments, and tasks —
  // shaped to match the `Application` type the frontend already expects.
  app.get('/api/applications', async () => {
    const apps = await db.query.applications.findMany();
    return Promise.all(apps.map(hydrateApplication));
  });

  app.get('/api/applications/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const app_ = await db.query.applications.findFirst({ where: eq(applications.id, id) });
    if (!app_) return reply.code(404).send({ error: 'Application not found' });
    return hydrateApplication(app_);
  });

  app.post('/api/applications', async (req, reply) => {
    const body = req.body as any; // validated with zod in a follow-up pass
    const id = randomUUID();
    const now = new Date();

    await db.insert(applications).values({
      id,
      firstName: body.candidateInfo.firstName,
      lastName: body.candidateInfo.lastName,
      email: body.candidateInfo.email,
      phone: body.candidateInfo.phone,
      location: body.candidateInfo.location,
      yearsOfExperience: body.candidateInfo.yearsOfExperience,
      currentCompany: body.candidateInfo.currentCompany,
      currentRole: body.candidateInfo.currentRole,
      linkedIn: body.candidateInfo.linkedIn,
      portfolio: body.candidateInfo.portfolio,
      expectedSalary: body.candidateInfo.expectedSalary,
      noticePeriod: body.candidateInfo.noticePeriod,
      coverLetter: body.candidateInfo.coverLetter,
      roleAppliedFor: body.roleAppliedFor,
      department: body.department,
      submittedAt: now,
      currentStage: 'initialization',
      status: 'pending',
      assignedReviewer: body.assignedReviewer ?? null,
      priority: body.priority,
    });

    // Seed stage_progress rows for every stage, matching the frontend's initial state.
    await db.insert(stageProgress).values(
      STAGE_CONFIGS.map((stage) => ({
        id: randomUUID(),
        applicationId: id,
        stageId: stage.id,
        status: stage.id === 'initialization' ? 'completed' : 'not_started',
      })) as any
    );

    const created = await db.query.applications.findFirst({ where: eq(applications.id, id) });
    reply.code(201);
    return hydrateApplication(created!);
  });

  app.patch('/api/applications/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const updates = req.body as Record<string, unknown>;
    const existing = await db.query.applications.findFirst({ where: eq(applications.id, id) });
    if (!existing) return reply.code(404).send({ error: 'Application not found' });

    await db.update(applications).set(mapApplicationUpdates(updates)).where(eq(applications.id, id));
    const updated = await db.query.applications.findFirst({ where: eq(applications.id, id) });
    return hydrateApplication(updated!);
  });

  app.delete('/api/applications/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    await db.delete(applications).where(eq(applications.id, id));
    reply.code(204);
  });

  // --- Comments ---
  app.post('/api/applications/:id/comments', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = req.body as any;
    const comment = {
      id: randomUUID(),
      applicationId: id,
      author: body.author,
      authorRole: body.authorRole,
      content: body.content,
      timestamp: new Date(),
      stageId: body.stageId,
    };
    await db.insert(comments).values(comment);
    reply.code(201);
    return comment;
  });

  // --- Tasks ---
  app.post('/api/applications/:id/tasks', async (req, reply) => {
    const { id } = req.params as { id: string };
    const body = req.body as any;
    const task = {
      id: randomUUID(),
      applicationId: id,
      title: body.title,
      assignedTo: body.assignedTo,
      assignedToRole: body.assignedToRole,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      completed: false,
      createdAt: new Date(),
      stageId: body.stageId,
    };
    await db.insert(tasks).values(task);
    reply.code(201);
    return task;
  });

  app.patch('/api/applications/:appId/tasks/:taskId', async (req) => {
    const { taskId } = req.params as { appId: string; taskId: string };
    const updates = req.body as { completed?: boolean };
    await db.update(tasks).set(updates).where(eq(tasks.id, taskId));
  });

  // --- Stage progress ---
  app.patch('/api/applications/:id/stage-progress/:stageId', async (req) => {
    const { id, stageId } = req.params as { id: string; stageId: string };
    const body = req.body as { status: string; notes?: string; completedBy?: string };
    await db
      .update(stageProgress)
      .set({
        status: body.status as any,
        notes: body.notes,
        completedBy: body.completedBy,
        completedAt: body.status === 'completed' ? new Date() : null,
      })
      .where(and(eq(stageProgress.applicationId, id), eq(stageProgress.stageId, stageId)));
  });
}

async function hydrateApplication(row: typeof applications.$inferSelect) {
  const [progress, appComments, appTasks] = await Promise.all([
    db.query.stageProgress.findMany({ where: eq(stageProgress.applicationId, row.id) }),
    db.query.comments.findMany({ where: eq(comments.applicationId, row.id) }),
    db.query.tasks.findMany({ where: eq(tasks.applicationId, row.id) }),
  ]);

  return {
    id: row.id,
    candidateInfo: {
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      phone: row.phone,
      location: row.location,
      yearsOfExperience: row.yearsOfExperience,
      currentCompany: row.currentCompany ?? undefined,
      currentRole: row.currentRole ?? undefined,
      linkedIn: row.linkedIn ?? undefined,
      portfolio: row.portfolio ?? undefined,
      expectedSalary: row.expectedSalary ?? undefined,
      noticePeriod: row.noticePeriod ?? undefined,
      coverLetter: row.coverLetter ?? undefined,
    },
    roleAppliedFor: row.roleAppliedFor,
    department: row.department,
    submittedAt: row.submittedAt,
    currentStage: row.currentStage,
    status: row.status,
    stageProgress: progress,
    comments: appComments,
    tasks: appTasks,
    files: [], // wired up in Phase 3
    assignedReviewer: row.assignedReviewer ?? undefined,
    priority: row.priority,
  };
}

function mapApplicationUpdates(updates: Record<string, unknown>) {
  // Only top-level Application scalar fields go through here; nested arrays
  // (comments/tasks/stageProgress/files) have their own endpoints above.
  const allowed = ['currentStage', 'status', 'assignedReviewer', 'priority'] as const;
  const result: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in updates) result[key] = updates[key];
  }
  return result;
}
