export type StageType =
  | 'initialization'
  | 'resume_review'
  | 'phone_screening'
  | 'manager_interview_1'
  | 'manager_interview_2'
  | 'technical_test'
  | 'check_references'
  | 'background_check'
  | 'make_offer'
  | 'reject'
  | 'on_hold';

export type ApplicationStatus = 'pending' | 'in_progress' | 'completed' | 'rejected' | 'on_hold' | 'offered';

export interface StageConfig {
  id: StageType;
  name: string;
  optional: boolean;
  category: 'initialization' | 'hr_review' | 'manager_interview' | 'technical' | 'verification' | 'final_status';
  order: number;
}

export interface Comment {
  id: string;
  author: string;
  authorRole: string;
  content: string;
  timestamp: Date;
  stageId: StageType;
}

export interface Task {
  id: string;
  title: string;
  assignedTo: string;
  assignedToRole: string;
  dueDate?: Date;
  completed: boolean;
  createdAt: Date;
  stageId: StageType;
}

export interface FileUpload {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedBy: string;
  uploadedAt: Date;
  url: string;
  stageId: StageType;
}

export interface Interview {
  id: string;
  stageId: StageType;
  scheduledDate: Date;
  duration: number; // in minutes
  interviewers: string[];
  location?: string;
  meetingLink?: string;
  notes?: string;
  createdAt: Date;
}

export interface StageProgress {
  stageId: StageType;
  status: 'not_started' | 'in_progress' | 'completed' | 'skipped';
  completedAt?: Date;
  completedBy?: string;
  notes?: string;
  interview?: Interview;
}

export interface CandidateInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  yearsOfExperience: number;
  currentCompany?: string;
  currentRole?: string;
  linkedIn?: string;
  portfolio?: string;
  expectedSalary?: string;
  noticePeriod?: string;
  coverLetter?: string;
}

export interface Application {
  id: string;
  candidateInfo: CandidateInfo;
  roleAppliedFor: string;
  department: string;
  submittedAt: Date;
  currentStage: StageType;
  status: ApplicationStatus;
  stageProgress: StageProgress[];
  comments: Comment[];
  tasks: Task[];
  files: FileUpload[];
  assignedReviewer?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Employee {
  id: string;
  name: string;
  role: 'HR' | 'Manager' | 'Finance' | 'Technical' | 'Executive';
  email: string;
  department?: string;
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

export const MOCK_EMPLOYEES: Employee[] = [
  { id: '1', name: 'Sarah Johnson', role: 'HR', email: 'sarah.johnson@company.com', department: 'Human Resources' },
  { id: '2', name: 'Michael Chen', role: 'Manager', email: 'michael.chen@company.com', department: 'Engineering' },
  { id: '3', name: 'Emily Rodriguez', role: 'Manager', email: 'emily.rodriguez@company.com', department: 'Product' },
  { id: '4', name: 'David Kim', role: 'Technical', email: 'david.kim@company.com', department: 'Engineering' },
  { id: '5', name: 'Jennifer Lee', role: 'Finance', email: 'jennifer.lee@company.com', department: 'Finance' },
  { id: '6', name: 'Robert Taylor', role: 'Executive', email: 'robert.taylor@company.com', department: 'Executive' },
];

export const AVAILABLE_ROLES = [
  'Senior Software Engineer',
  'Product Manager',
  'UX Designer',
  'Data Analyst',
  'DevOps Engineer',
  'Marketing Manager',
  'Sales Representative',
  'Customer Success Manager',
  'HR Business Partner',
  'Financial Analyst',
];

export const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Data',
  'DevOps',
  'Marketing',
  'Sales',
  'Customer Success',
  'Human Resources',
  'Finance',
];

// Error Logging Types
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ErrorCategory = 'ui' | 'api' | 'validation' | 'network' | 'system' | 'user_action';

export interface ErrorLog {
  id: string;
  timestamp: Date;
  severity: ErrorSeverity;
  category: ErrorCategory;
  message: string;
  stack?: string;
  componentName?: string;
  userId?: string;
  userAction?: string;
  applicationId?: string;
  url?: string;
  browser?: string;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
  notes?: string;
  metadata?: Record<string, any>;
}
