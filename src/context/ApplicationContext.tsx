import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Application,
  Comment,
  Task,
  FileUpload,
  StageProgress,
  StageType,
  Interview,
  STAGE_CONFIGS,
} from '../types';
import { logError } from '../utils/errorLogger';

interface ApplicationContextType {
  applications: Application[];
  selectedApplication: Application | null;
  addApplication: (application: Omit<Application, 'id' | 'submittedAt' | 'stageProgress'>) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  selectApplication: (id: string | null) => void;
  addComment: (applicationId: string, comment: Omit<Comment, 'id' | 'timestamp'>) => void;
  addTask: (applicationId: string, task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (applicationId: string, taskId: string, updates: Partial<Task>) => void;
  addFile: (applicationId: string, file: Omit<FileUpload, 'id' | 'uploadedAt'>) => void;
  updateStageProgress: (applicationId: string, stageId: StageType, status: StageProgress['status'], notes?: string) => void;
  scheduleInterview: (applicationId: string, stageId: StageType, interview: Omit<Interview, 'id' | 'createdAt' | 'stageId'>) => void;
  moveToStage: (applicationId: string, stageId: StageType) => void;
  deleteApplication: (id: string) => void;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

const STORAGE_KEY = 'hr_case_management_applications';

export const ApplicationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        const applicationsWithDates = parsed.map((app: Application) => ({
          ...app,
          submittedAt: new Date(app.submittedAt),
          comments: app.comments.map(c => ({ ...c, timestamp: new Date(c.timestamp) })),
          tasks: app.tasks.map(t => ({
            ...t,
            createdAt: new Date(t.createdAt),
            dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
          })),
          files: app.files.map(f => ({ ...f, uploadedAt: new Date(f.uploadedAt) })),
          stageProgress: app.stageProgress.map(sp => ({
            ...sp,
            completedAt: sp.completedAt ? new Date(sp.completedAt) : undefined,
            interview: sp.interview ? {
              ...sp.interview,
              scheduledDate: new Date(sp.interview.scheduledDate),
              createdAt: new Date(sp.interview.createdAt),
            } : undefined,
          })),
        }));
        setApplications(applicationsWithDates);
      } catch (error) {
        console.error('Error loading applications from storage:', error);
        logError(
          'Failed to load applications from localStorage',
          error instanceof Error ? error : new Error(String(error)),
          'ApplicationContext'
        );
      }
    }
  }, []);

  // Save to localStorage whenever applications change
  useEffect(() => {
    if (applications.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
      } catch (error) {
        logError(
          'Failed to save applications to localStorage',
          error instanceof Error ? error : new Error(String(error)),
          'ApplicationContext'
        );
      }
    }
  }, [applications]);

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const addApplication = (applicationData: Omit<Application, 'id' | 'submittedAt' | 'stageProgress'>) => {
    const newApplication: Application = {
      ...applicationData,
      id: generateId(),
      submittedAt: new Date(),
      stageProgress: STAGE_CONFIGS.map(stage => ({
        stageId: stage.id,
        status: stage.id === 'initialization' ? 'completed' : 'not_started',
        completedAt: stage.id === 'initialization' ? new Date() : undefined,
      })),
    };
    setApplications(prev => [newApplication, ...prev]);
  };

  const updateApplication = (id: string, updates: Partial<Application>) => {
    setApplications(prev =>
      prev.map(app => (app.id === id ? { ...app, ...updates } : app))
    );
    if (selectedApplication?.id === id) {
      setSelectedApplication(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const selectApplication = (id: string | null) => {
    if (id === null) {
      setSelectedApplication(null);
    } else {
      const app = applications.find(a => a.id === id);
      setSelectedApplication(app || null);
    }
  };

  const addComment = (applicationId: string, commentData: Omit<Comment, 'id' | 'timestamp'>) => {
    const newComment: Comment = {
      ...commentData,
      id: generateId(),
      timestamp: new Date(),
    };
    updateApplication(applicationId, {
      comments: [...(applications.find(a => a.id === applicationId)?.comments || []), newComment],
    });
  };

  const addTask = (applicationId: string, taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date(),
    };
    updateApplication(applicationId, {
      tasks: [...(applications.find(a => a.id === applicationId)?.tasks || []), newTask],
    });
  };

  const updateTask = (applicationId: string, taskId: string, updates: Partial<Task>) => {
    const app = applications.find(a => a.id === applicationId);
    if (app) {
      const updatedTasks = app.tasks.map(task =>
        task.id === taskId ? { ...task, ...updates } : task
      );
      updateApplication(applicationId, { tasks: updatedTasks });
    }
  };

  const addFile = (applicationId: string, fileData: Omit<FileUpload, 'id' | 'uploadedAt'>) => {
    const newFile: FileUpload = {
      ...fileData,
      id: generateId(),
      uploadedAt: new Date(),
    };
    updateApplication(applicationId, {
      files: [...(applications.find(a => a.id === applicationId)?.files || []), newFile],
    });
  };

  const updateStageProgress = (
    applicationId: string,
    stageId: StageType,
    status: StageProgress['status'],
    notes?: string
  ) => {
    const app = applications.find(a => a.id === applicationId);
    if (app) {
      const updatedProgress = app.stageProgress.map(sp =>
        sp.stageId === stageId
          ? {
              ...sp,
              status,
              completedAt: status === 'completed' ? new Date() : sp.completedAt,
              notes: notes || sp.notes,
            }
          : sp
      );
      updateApplication(applicationId, { stageProgress: updatedProgress });
    }
  };

  const scheduleInterview = (
    applicationId: string,
    stageId: StageType,
    interviewData: Omit<Interview, 'id' | 'createdAt' | 'stageId'>
  ) => {
    const app = applications.find(a => a.id === applicationId);
    if (app) {
      const newInterview: Interview = {
        ...interviewData,
        id: generateId(),
        stageId,
        createdAt: new Date(),
      };

      const updatedProgress = app.stageProgress.map(sp =>
        sp.stageId === stageId
          ? { ...sp, interview: newInterview }
          : sp
      );
      updateApplication(applicationId, { stageProgress: updatedProgress });
    }
  };

  const moveToStage = (applicationId: string, stageId: StageType) => {
    updateApplication(applicationId, { currentStage: stageId });
  };

  const deleteApplication = (id: string) => {
    setApplications(prev => prev.filter(app => app.id !== id));
    if (selectedApplication?.id === id) {
      setSelectedApplication(null);
    }
  };

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        selectedApplication,
        addApplication,
        updateApplication,
        selectApplication,
        addComment,
        addTask,
        updateTask,
        addFile,
        updateStageProgress,
        scheduleInterview,
        moveToStage,
        deleteApplication,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};

export const useApplicationContext = () => {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error('useApplicationContext must be used within an ApplicationProvider');
  }
  return context;
};
