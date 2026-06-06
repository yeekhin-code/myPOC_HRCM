import React, { useState, useRef } from 'react';
import { useApplicationContext } from '../context/ApplicationContext';
import { useNavigate } from 'react-router-dom';
import { STAGE_CONFIGS, MOCK_EMPLOYEES, StageType } from '../types';
import StageWorkflow from './StageWorkflow';

const ReviewForm: React.FC = () => {
  const {
    selectedApplication,
    updateApplication,
    addComment,
    addTask,
    updateTask,
    addFile,
    updateStageProgress,
    moveToStage,
  } = useApplicationContext();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'tasks' | 'files' | 'workflow'>('details');
  const [newComment, setNewComment] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    assignedTo: '',
    dueDate: '',
    stageId: '' as StageType | '',
  });

  if (!selectedApplication) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">No application selected</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const app = selectedApplication;
  const currentStageConfig = STAGE_CONFIGS.find(s => s.id === app.currentStage);

  const handleAddComment = () => {
    if (newComment.trim()) {
      addComment(app.id, {
        author: 'Current User',
        authorRole: 'HR',
        content: newComment,
        stageId: app.currentStage,
      });
      setNewComment('');
    }
  };

  const handleAddTask = () => {
    if (newTask.title.trim() && newTask.assignedTo && newTask.stageId) {
      const employee = MOCK_EMPLOYEES.find(e => e.id === newTask.assignedTo);
      if (employee) {
        addTask(app.id, {
          title: newTask.title,
          assignedTo: employee.name,
          assignedToRole: employee.role,
          dueDate: newTask.dueDate ? new Date(newTask.dueDate) : undefined,
          completed: false,
          stageId: newTask.stageId as StageType,
        });
        setNewTask({ title: '', assignedTo: '', dueDate: '', stageId: '' });
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        // Simulate file upload
        const reader = new FileReader();
        reader.onload = (e) => {
          const url = e.target?.result as string;
          addFile(app.id, {
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedBy: 'Current User',
            url: url,
            stageId: app.currentStage,
          });
        };
        reader.readAsDataURL(file);
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStatusChange = (status: typeof app.status) => {
    updateApplication(app.id, { status });
  };

  const handlePriorityChange = (priority: typeof app.priority) => {
    updateApplication(app.id, { priority });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'completed': return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-300';
      case 'on_hold': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'offered': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-2">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-gray-600 hover:text-gray-800"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </button>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    {app.candidateInfo.firstName} {app.candidateInfo.lastName}
                  </h1>
                  <p className="text-gray-600">{app.roleAppliedFor} • {app.department}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(app.status)}`}>
                  {app.status.replace('_', ' ').toUpperCase()}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  app.priority === 'high' ? 'bg-red-100 text-red-800 border border-red-300' :
                  app.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 border border-yellow-300' :
                  'bg-green-100 text-green-800 border border-green-300'
                }`}>
                  {app.priority.toUpperCase()} PRIORITY
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800 border border-blue-300">
                  {currentStageConfig?.name || app.currentStage}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-gray-600">Quick Actions</label>
              <div className="flex gap-2">
                <select
                  value={app.status}
                  onChange={(e) => handleStatusChange(e.target.value as typeof app.status)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="offered">Offered</option>
                  <option value="rejected">Rejected</option>
                  <option value="on_hold">On Hold</option>
                </select>
                <select
                  value={app.priority}
                  onChange={(e) => handlePriorityChange(e.target.value as typeof app.priority)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              {[
                { id: 'details', label: 'Candidate Details', icon: '👤' },
                { id: 'workflow', label: 'Workflow', icon: '🔄' },
                { id: 'comments', label: 'Comments', icon: '💬', count: app.comments.length },
                { id: 'tasks', label: 'Tasks', icon: '✓', count: app.tasks.length },
                { id: 'files', label: 'Files', icon: '📎', count: app.files.length },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-600 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded-full text-xs">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Candidate Details Tab */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Full Name</label>
                        <p className="text-gray-800">{app.candidateInfo.firstName} {app.candidateInfo.lastName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Email</label>
                        <p className="text-gray-800">{app.candidateInfo.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Phone</label>
                        <p className="text-gray-800">{app.candidateInfo.phone}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Location</label>
                        <p className="text-gray-800">{app.candidateInfo.location}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Years of Experience</label>
                        <p className="text-gray-800">{app.candidateInfo.yearsOfExperience} years</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Professional Information</h3>
                    <div className="space-y-3">
                      {app.candidateInfo.currentCompany && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Current Company</label>
                          <p className="text-gray-800">{app.candidateInfo.currentCompany}</p>
                        </div>
                      )}
                      {app.candidateInfo.currentRole && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Current Role</label>
                          <p className="text-gray-800">{app.candidateInfo.currentRole}</p>
                        </div>
                      )}
                      {app.candidateInfo.linkedIn && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">LinkedIn</label>
                          <a href={app.candidateInfo.linkedIn} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">
                            View Profile
                          </a>
                        </div>
                      )}
                      {app.candidateInfo.portfolio && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Portfolio</label>
                          <a href={app.candidateInfo.portfolio} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">
                            View Portfolio
                          </a>
                        </div>
                      )}
                      {app.candidateInfo.expectedSalary && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Expected Salary</label>
                          <p className="text-gray-800">{app.candidateInfo.expectedSalary}</p>
                        </div>
                      )}
                      {app.candidateInfo.noticePeriod && (
                        <div>
                          <label className="text-sm font-medium text-gray-600">Notice Period</label>
                          <p className="text-gray-800">{app.candidateInfo.noticePeriod}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {app.candidateInfo.coverLetter && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Cover Letter</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-700 whitespace-pre-wrap">{app.candidateInfo.coverLetter}</p>
                    </div>
                  </div>
                )}

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Submitted On</label>
                      <p className="text-gray-800">{app.submittedAt.toLocaleDateString()}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Application ID</label>
                      <p className="text-gray-800 font-mono text-sm">{app.id.slice(0, 8)}</p>
                    </div>
                    {app.assignedReviewer && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Assigned Reviewer</label>
                        <p className="text-gray-800">{app.assignedReviewer}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Workflow Tab */}
            {activeTab === 'workflow' && (
              <StageWorkflow application={app} />
            )}

            {/* Comments Tab */}
            {activeTab === 'comments' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Add Comment</label>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Enter your comment..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={3}
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                    className="mt-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Add Comment
                  </button>
                </div>

                <div className="space-y-3">
                  {app.comments.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No comments yet</p>
                  ) : (
                    app.comments.map(comment => (
                      <div key={comment.id} className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                              <span className="text-purple-600 text-xs font-semibold">
                                {comment.author[0]}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{comment.author}</p>
                              <p className="text-xs text-gray-500">{comment.authorRole}</p>
                            </div>
                          </div>
                          <span className="text-xs text-gray-500">
                            {comment.timestamp.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-gray-700">{comment.content}</p>
                        <span className="inline-block mt-2 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {STAGE_CONFIGS.find(s => s.id === comment.stageId)?.name}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Create New Task</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <input
                      type="text"
                      value={newTask.title}
                      onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Task title..."
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                    <select
                      value={newTask.assignedTo}
                      onChange={(e) => setNewTask(prev => ({ ...prev, assignedTo: e.target.value }))}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Assign to...</option>
                      {MOCK_EMPLOYEES.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.role})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select
                      value={newTask.stageId}
                      onChange={(e) => setNewTask(prev => ({ ...prev, stageId: e.target.value as StageType | '' }))}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Assign to stage...</option>
                      {STAGE_CONFIGS.filter(s => s.category !== 'final_status').map(stage => (
                        <option key={stage.id} value={stage.id}>
                          {stage.name} {stage.optional ? '(optional)' : ''}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                      placeholder="Due date (optional)"
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={handleAddTask}
                    disabled={!newTask.title.trim() || !newTask.assignedTo || !newTask.stageId}
                    className="mt-3 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Create Task
                  </button>
                  {(!newTask.title.trim() || !newTask.assignedTo || !newTask.stageId) && (
                    <p className="text-xs text-gray-500 mt-2">* Task title, assignee, and stage are required</p>
                  )}
                </div>

                <div className="space-y-3">
                  {app.tasks.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No tasks yet</p>
                  ) : (
                    app.tasks.map(task => (
                      <div key={task.id} className={`border rounded-lg p-4 ${task.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={(e) => updateTask(app.id, task.id, { completed: e.target.checked })}
                            className="mt-1 w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                          />
                          <div className="flex-1">
                            <p className={`font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                              {task.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-2 text-sm">
                              <span className="text-gray-600">
                                Assigned to: <strong>{task.assignedTo}</strong> ({task.assignedToRole})
                              </span>
                              {task.dueDate && (
                                <span className="text-gray-600">
                                  • Due: {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                              )}
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                {STAGE_CONFIGS.find(s => s.id === task.stageId)?.name}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Files Tab */}
            {activeTab === 'files' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Files</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 cursor-pointer"
                  />
                  <p className="text-xs text-gray-500 mt-2">Supported formats: PDF, DOC, DOCX, images, etc.</p>
                </div>

                <div className="space-y-3">
                  {app.files.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
                  ) : (
                    app.files.map(file => (
                      <div key={file.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded flex items-center justify-center">
                            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{file.name}</p>
                            <p className="text-sm text-gray-500">
                              {(file.size / 1024).toFixed(2)} KB • Uploaded by {file.uploadedBy} • {file.uploadedAt.toLocaleDateString()}
                            </p>
                            <span className="inline-block mt-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              {STAGE_CONFIGS.find(s => s.id === file.stageId)?.name}
                            </span>
                          </div>
                        </div>
                        <a
                          href={file.url}
                          download={file.name}
                          className="px-4 py-2 text-sm text-purple-600 hover:text-purple-800 font-medium"
                        >
                          Download
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewForm;
