import React, { useState } from 'react';
import { Application, STAGE_CONFIGS, StageType, StageProgress } from '../types';
import { useApplicationContext } from '../context/ApplicationContext';
import InterviewScheduler from './InterviewScheduler';

interface StageWorkflowProps {
  application: Application;
}

const StageWorkflow: React.FC<StageWorkflowProps> = ({ application }) => {
  const { updateStageProgress, moveToStage, updateApplication, addComment } = useApplicationContext();
  const [selectedStage, setSelectedStage] = useState<StageType>(application.currentStage);
  const [stageNotes, setStageNotes] = useState('');
  const [showInterviewScheduler, setShowInterviewScheduler] = useState(false);
  const [schedulingStageId, setSchedulingStageId] = useState<StageType | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    initialization: false, // Expanded by default
    hr_review: false, // Expanded by default
    manager_interview: true, // Collapsed
    technical: true, // Collapsed
    verification: true, // Collapsed
    final_status: true, // Collapsed
  });

  const getStageStatus = (stageId: StageType): StageProgress => {
    return application.stageProgress.find(sp => sp.stageId === stageId) || {
      stageId,
      status: 'not_started',
    };
  };

  const groupedStages = STAGE_CONFIGS.reduce((acc, stage) => {
    if (!acc[stage.category]) {
      acc[stage.category] = [];
    }
    acc[stage.category].push(stage);
    return acc;
  }, {} as Record<string, typeof STAGE_CONFIGS>);

  const categoryNames = {
    initialization: 'Initialization',
    hr_review: 'HR Review',
    manager_interview: 'Manager Interview',
    technical: 'Technical Assessment',
    verification: 'Verification',
    final_status: 'Final Status',
  };

  const toggleSection = (category: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  // Check if stage has assigned tasks
  const hasAssignedTask = (stageId: StageType): boolean => {
    return application.tasks.some(task => task.stageId === stageId);
  };

  // Check if all non-optional stages are completed
  const areNonOptionalStagesCompleted = (): boolean => {
    const nonOptionalStages = STAGE_CONFIGS.filter(
      s => !s.optional && s.category !== 'final_status'
    );
    return nonOptionalStages.every(stage => {
      const status = getStageStatus(stage.id);
      return status.status === 'completed';
    });
  };

  // Get tasks for a specific stage
  const getStageTasks = (stageId: StageType) => {
    return application.tasks.filter(task => task.stageId === stageId);
  };

  // Check if stage is an interview stage
  const isInterviewStage = (stageId: StageType): boolean => {
    return stageId === 'phone_screening' || stageId === 'manager_interview_1' || stageId === 'manager_interview_2';
  };

  // Handle opening interview scheduler
  const handleScheduleInterview = (stageId: StageType) => {
    setSchedulingStageId(stageId);
    setShowInterviewScheduler(true);
  };

  const handleStageAction = (stageId: StageType, action: 'complete' | 'skip' | 'start' | 'revisit') => {
    switch (action) {
      case 'complete':
        updateStageProgress(application.id, stageId, 'completed', stageNotes);

        // Add notes to comments section if provided
        if (stageNotes.trim()) {
          addComment(application.id, {
            author: 'Current User',
            authorRole: 'HR',
            content: stageNotes,
            stageId: stageId,
          });
        }

        setStageNotes('');
        // Auto-move to next stage
        const currentIndex = STAGE_CONFIGS.findIndex(s => s.id === stageId);
        if (currentIndex < STAGE_CONFIGS.length - 1) {
          const nextStage = STAGE_CONFIGS[currentIndex + 1];
          moveToStage(application.id, nextStage.id);
          setSelectedStage(nextStage.id);
        }
        break;
      case 'skip':
        updateStageProgress(application.id, stageId, 'skipped', stageNotes);

        // Add notes to comments section if provided
        if (stageNotes.trim()) {
          addComment(application.id, {
            author: 'Current User',
            authorRole: 'HR',
            content: `[SKIPPED] ${stageNotes}`,
            stageId: stageId,
          });
        }

        setStageNotes('');
        // Auto-move to next stage
        const skipIndex = STAGE_CONFIGS.findIndex(s => s.id === stageId);
        if (skipIndex < STAGE_CONFIGS.length - 1) {
          const nextStage = STAGE_CONFIGS[skipIndex + 1];
          moveToStage(application.id, nextStage.id);
          setSelectedStage(nextStage.id);
        }
        break;
      case 'start':
        updateStageProgress(application.id, stageId, 'in_progress');
        moveToStage(application.id, stageId);
        setSelectedStage(stageId);
        break;
      case 'revisit':
        updateStageProgress(application.id, stageId, 'in_progress');
        moveToStage(application.id, stageId);
        setSelectedStage(stageId);
        break;
    }
  };

  const handleFinalStatus = (status: 'make_offer' | 'reject' | 'on_hold') => {
    updateStageProgress(application.id, status, 'completed', stageNotes);
    moveToStage(application.id, status);

    // Add notes to comments section if provided
    if (stageNotes.trim()) {
      addComment(application.id, {
        author: 'Current User',
        authorRole: 'HR',
        content: stageNotes,
        stageId: status,
      });
    }

    // Update application status
    const statusMap = {
      make_offer: 'offered' as const,
      reject: 'rejected' as const,
      on_hold: 'on_hold' as const,
    };
    updateApplication(application.id, { status: statusMap[status] });
    setStageNotes('');
  };

  const getStatusColor = (status: StageProgress['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in_progress': return 'bg-blue-500';
      case 'skipped': return 'bg-yellow-500';
      case 'not_started': return 'bg-gray-300';
      default: return 'bg-gray-300';
    }
  };

  const getStatusIcon = (status: StageProgress['status']) => {
    switch (status) {
      case 'completed': return '✓';
      case 'in_progress': return '●';
      case 'skipped': return '⊘';
      case 'not_started': return '○';
      default: return '○';
    }
  };

  return (
    <div className="space-y-6">
      {/* Workflow Overview */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Workflow Progress</h3>
        <div className="flex items-center gap-4 overflow-x-auto pb-4">
          {STAGE_CONFIGS.filter(s => s.category !== 'final_status').map((stage, index) => {
            const status = getStageStatus(stage.id);
            const isActive = application.currentStage === stage.id;
            return (
              <div key={stage.id} className="flex items-center">
                <div className="flex flex-col items-center min-w-[120px]">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold mb-2 ${
                      getStatusColor(status.status)
                    } ${isActive ? 'ring-4 ring-purple-300' : ''}`}
                  >
                    {getStatusIcon(status.status)}
                  </div>
                  <p className={`text-xs text-center ${isActive ? 'font-bold text-purple-600' : 'text-gray-600'}`}>
                    {stage.name}
                  </p>
                  {stage.optional && (
                    <span className="text-xs text-gray-500 italic">(optional)</span>
                  )}
                </div>
                {index < STAGE_CONFIGS.filter(s => s.category !== 'final_status').length - 1 && (
                  <svg className="w-8 h-8 text-gray-400 mx-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage Details */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Stage Management</h3>
        {Object.entries(groupedStages).map(([category, stages]) => {
          const isCollapsed = collapsedSections[category];
          const completedCount = stages.filter(s => getStageStatus(s.id).status === 'completed').length;

          return (
            <div key={category} className="mb-4">
              {/* Section Header - Collapsible */}
              <button
                onClick={() => toggleSection(category)}
                className="w-full flex items-center justify-between p-4 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <svg
                    className={`w-5 h-5 text-gray-600 transition-transform ${isCollapsed ? '' : 'rotate-90'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <h4 className="text-md font-semibold text-gray-700">
                    {categoryNames[category as keyof typeof categoryNames]}
                  </h4>
                  <span className="text-xs font-normal text-gray-500 bg-white px-2 py-1 rounded-full">
                    {completedCount}/{stages.length} completed
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {isCollapsed ? 'Click to expand' : 'Click to collapse'}
                </span>
              </button>

              {/* Section Content */}
              {!isCollapsed && (
                <div className="mt-3 space-y-3 ml-4">
                  {stages.map(stage => {
                    const status = getStageStatus(stage.id);
                    const isActive = application.currentStage === stage.id;
                    const isFinalStatus = category === 'final_status';
                    const stageTasks = getStageTasks(stage.id);
                    const canStart = hasAssignedTask(stage.id) || status.status !== 'not_started';
                    const canActivateFinalStatus = areNonOptionalStagesCompleted();

                    return (
                      <div
                        key={stage.id}
                        className={`border-2 rounded-lg p-4 transition-all ${
                          isActive ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                                getStatusColor(status.status)
                              }`}>
                                {getStatusIcon(status.status)}
                              </div>
                              <div>
                                <h5 className="font-semibold text-gray-800">{stage.name}</h5>
                                <div className="flex items-center gap-2 text-xs">
                                  <span className={`px-2 py-0.5 rounded-full ${
                                    status.status === 'completed' ? 'bg-green-100 text-green-800' :
                                    status.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                    status.status === 'skipped' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {status.status.replace('_', ' ')}
                                  </span>
                                  {stage.optional && (
                                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                      Optional
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Display Tasks Assigned to This Stage */}
                            {stageTasks.length > 0 && (
                              <div className="ml-11 mt-2 bg-blue-50 border border-blue-200 rounded p-3">
                                <p className="text-xs font-semibold text-blue-800 mb-2">Assigned Tasks:</p>
                                <div className="space-y-1">
                                  {stageTasks.map(task => (
                                    <div key={task.id} className="flex items-center gap-2 text-xs">
                                      <span className={task.completed ? 'text-green-600' : 'text-gray-600'}>
                                        {task.completed ? '✓' : '○'}
                                      </span>
                                      <span className={task.completed ? 'line-through text-gray-500' : 'text-gray-700'}>
                                        {task.title}
                                      </span>
                                      <span className="text-gray-500">→ {task.assignedTo}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Display Scheduled Interview */}
                            {isInterviewStage(stage.id) && status.interview && (
                              <div className="ml-11 mt-2 bg-green-50 border border-green-200 rounded p-3">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <p className="text-xs font-semibold text-green-800 mb-2 flex items-center gap-2">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                      </svg>
                                      Interview Scheduled
                                    </p>
                                    <div className="space-y-1 text-xs text-gray-700">
                                      <p><strong>Date & Time:</strong> {status.interview.scheduledDate.toLocaleString()}</p>
                                      <p><strong>Duration:</strong> {status.interview.duration} minutes</p>
                                      <p><strong>Interviewers:</strong> {status.interview.interviewers.join(', ')}</p>
                                      {status.interview.location && (
                                        <p><strong>Location:</strong> {status.interview.location}</p>
                                      )}
                                      {status.interview.meetingLink && (
                                        <p>
                                          <strong>Meeting Link:</strong>{' '}
                                          <a href={status.interview.meetingLink} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">
                                            Join Meeting
                                          </a>
                                        </p>
                                      )}
                                      {status.interview.notes && (
                                        <p><strong>Notes:</strong> {status.interview.notes}</p>
                                      )}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleScheduleInterview(stage.id)}
                                    className="text-xs text-green-600 hover:text-green-800 font-medium"
                                  >
                                    Reschedule
                                  </button>
                                </div>
                              </div>
                            )}

                            {status.completedAt && (
                              <p className="text-xs text-gray-500 ml-11 mt-2">
                                Completed on {status.completedAt.toLocaleString()}
                                {status.completedBy && ` by ${status.completedBy}`}
                              </p>
                            )}

                            {status.notes && (
                              <div className="ml-11 mt-2 bg-gray-50 rounded p-2">
                                <p className="text-xs text-gray-600"><strong>Notes:</strong> {status.notes}</p>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2">
                            {!isFinalStatus && (
                              <>
                                {status.status === 'not_started' && (
                                  <div className="flex flex-col gap-2">
                                    <button
                                      onClick={() => handleStageAction(stage.id, 'start')}
                                      disabled={!canStart}
                                      className={`px-4 py-2 rounded-lg transition-colors text-sm ${
                                        canStart
                                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                      }`}
                                      title={!canStart ? 'Assign a task to this stage before starting' : 'Start this stage'}
                                    >
                                      Start
                                    </button>
                                    {!canStart && (
                                      <p className="text-xs text-red-600 max-w-[120px]">
                                        Assign task first
                                      </p>
                                    )}
                                  </div>
                                )}

                                {status.status === 'in_progress' && (
                                  <>
                                    {isInterviewStage(stage.id) && !status.interview && (
                                      <button
                                        onClick={() => handleScheduleInterview(stage.id)}
                                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm flex items-center gap-2"
                                      >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        Schedule
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleStageAction(stage.id, 'complete')}
                                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                                    >
                                      Complete
                                    </button>
                                    {stage.optional && (
                                      <button
                                        onClick={() => handleStageAction(stage.id, 'skip')}
                                        className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                                      >
                                        Skip
                                      </button>
                                    )}
                                  </>
                                )}

                                {(status.status === 'completed' || status.status === 'skipped') && (
                                  <button
                                    onClick={() => handleStageAction(stage.id, 'revisit')}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                                  >
                                    Revisit
                                  </button>
                                )}
                              </>
                            )}

                            {isFinalStatus && status.status !== 'completed' && (
                              <div className="flex flex-col gap-2">
                                <button
                                  onClick={() => handleFinalStatus(stage.id as 'make_offer' | 'reject' | 'on_hold')}
                                  disabled={!canActivateFinalStatus}
                                  className={`px-4 py-2 rounded-lg transition-colors text-sm ${
                                    canActivateFinalStatus
                                      ? stage.id === 'make_offer' ? 'bg-green-600 hover:bg-green-700 text-white' :
                                        stage.id === 'reject' ? 'bg-red-600 hover:bg-red-700 text-white' :
                                        'bg-gray-600 hover:bg-gray-700 text-white'
                                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  }`}
                                  title={!canActivateFinalStatus ? 'Complete all non-optional stages first' : stage.name}
                                >
                                  {stage.name}
                                </button>
                                {!canActivateFinalStatus && (
                                  <p className="text-xs text-red-600 max-w-[120px]">
                                    Complete required stages
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {isActive && status.status === 'in_progress' && !isFinalStatus && (
                          <div className="mt-4 ml-11">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Add notes for this stage (will also appear in Comments)
                            </label>
                            <textarea
                              value={stageNotes}
                              onChange={(e) => setStageNotes(e.target.value)}
                              placeholder="Enter any notes or observations..."
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              rows={2}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white text-xs">○</div>
            <span className="text-xs text-gray-600">Not Started</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">●</div>
            <span className="text-xs text-gray-600">In Progress</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
            <span className="text-xs text-gray-600">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs">⊘</div>
            <span className="text-xs text-gray-600">Skipped</span>
          </div>
        </div>
      </div>

      {/* Interview Scheduler Modal */}
      {showInterviewScheduler && schedulingStageId && (
        <InterviewScheduler
          applicationId={application.id}
          stageId={schedulingStageId}
          onClose={() => {
            setShowInterviewScheduler(false);
            setSchedulingStageId(null);
          }}
        />
      )}
    </div>
  );
};

export default StageWorkflow;
