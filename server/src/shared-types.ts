// Duplicated from src/types/index.ts (STAGE_CONFIGS) so the server doesn't need
// a build-time dependency on the frontend package yet. If the two drift, this is
// the first thing to reconcile — worth revisiting once the monorepo tooling
// (e.g. a shared /packages/types) is in place, but out of scope for Phase 1.
export interface StageConfig {
  id: string;
  name: string;
  optional: boolean;
  category: string;
  order: number;
}

export const STAGE_CONFIGS: StageConfig[] = [
  { id: 'initialization', name: 'Form Submission', optional: false, category: 'initialization', order: 1 },
  { id: 'resume_review', name: 'Resume Review', optional: false, category: 'hr_review', order: 2 },
  { id: 'phone_screening', name: 'Phone Screening', optional: true, category: 'hr_review', order: 3 },
  { id: 'manager_interview_1', name: 'Manager Interview - Round 1', optional: false, category: 'manager_interview', order: 4 },
  { id: 'manager_interview_2', name: 'Manager Interview - Round 2', optional: true, category: 'manager_interview', order: 5 },
  { id: 'technical_test', name: 'Technical Test', optional: true, category: 'technical', order: 6 },
  { id: 'check_references', name: 'Check References', optional: false, category: 'verification', order: 7 },
  { id: 'background_check', name: 'Background Check', optional: false, category: 'verification', order: 8 },
  { id: 'make_offer', name: 'Make Offer', optional: false, category: 'final_status', order: 9 },
  { id: 'reject', name: 'Reject', optional: false, category: 'final_status', order: 10 },
  { id: 'on_hold', name: 'On Hold', optional: false, category: 'final_status', order: 11 },
];
