import React, { useMemo, useState } from 'react';
import { useApplicationContext } from '../context/ApplicationContext';
import { Application, STAGE_CONFIGS, DEPARTMENTS, AVAILABLE_ROLES } from '../types';
import { useNavigate } from 'react-router-dom';

const Analytics: React.FC = () => {
  const { applications } = useApplicationContext();
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year' | 'all'>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  // Filter applications by time range
  const filteredApplications = useMemo(() => {
    const now = new Date();
    let startDate = new Date(0); // Beginning of time

    switch (timeRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
    }

    return applications.filter(app => {
      const matchesTime = app.submittedAt >= startDate;
      const matchesDept = selectedDepartment === 'all' || app.department === selectedDepartment;
      return matchesTime && matchesDept;
    });
  }, [applications, timeRange, selectedDepartment]);

  // Calculate key metrics
  const metrics = useMemo(() => {
    const total = filteredApplications.length;
    const offered = filteredApplications.filter(a => a.status === 'offered').length;
    const rejected = filteredApplications.filter(a => a.status === 'rejected').length;
    const inProgress = filteredApplications.filter(a => a.status === 'in_progress').length;
    const pending = filteredApplications.filter(a => a.status === 'pending').length;
    const onHold = filteredApplications.filter(a => a.status === 'on_hold').length;

    // Calculate average time to hire (for offered applications)
    const offeredApps = filteredApplications.filter(a => a.status === 'offered');
    const avgTimeToHire = offeredApps.length > 0
      ? offeredApps.reduce((sum, app) => {
          const completedStage = app.stageProgress.find(sp => sp.stageId === 'make_offer' && sp.completedAt);
          if (completedStage?.completedAt) {
            const days = Math.floor((completedStage.completedAt.getTime() - app.submittedAt.getTime()) / (1000 * 60 * 60 * 24));
            return sum + days;
          }
          return sum;
        }, 0) / offeredApps.length
      : 0;

    // Conversion rate (offered / total)
    const conversionRate = total > 0 ? (offered / total) * 100 : 0;

    // Stage distribution
    const stageDistribution = STAGE_CONFIGS.filter(s => s.category !== 'final_status').map(stage => ({
      stage: stage.name,
      count: filteredApplications.filter(a => a.currentStage === stage.id).length,
    }));

    // Department distribution
    const departmentDistribution = DEPARTMENTS.map(dept => ({
      department: dept,
      count: filteredApplications.filter(a => a.department === dept).length,
    })).filter(d => d.count > 0);

    // Role distribution
    const roleDistribution = AVAILABLE_ROLES.map(role => ({
      role,
      count: filteredApplications.filter(a => a.roleAppliedFor === role).length,
    })).filter(r => r.count > 0).sort((a, b) => b.count - a.count).slice(0, 10);

    // Priority distribution
    const priorityDistribution = [
      { priority: 'High', count: filteredApplications.filter(a => a.priority === 'high').length, color: 'bg-red-500' },
      { priority: 'Medium', count: filteredApplications.filter(a => a.priority === 'medium').length, color: 'bg-yellow-500' },
      { priority: 'Low', count: filteredApplications.filter(a => a.priority === 'low').length, color: 'bg-green-500' },
    ];

    // Monthly trend (last 6 months)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthApps = applications.filter(a =>
        a.submittedAt >= monthStart && a.submittedAt <= monthEnd
      );

      monthlyTrend.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        total: monthApps.length,
        offered: monthApps.filter(a => a.status === 'offered').length,
        rejected: monthApps.filter(a => a.status === 'rejected').length,
      });
    }

    // Interview completion rate
    const interviewStages = filteredApplications.filter(a =>
      a.currentStage === 'phone_screening' ||
      a.currentStage === 'manager_interview_1' ||
      a.currentStage === 'manager_interview_2'
    );
    const scheduledInterviews = interviewStages.filter(a => {
      const stage = a.stageProgress.find(sp =>
        (sp.stageId === 'phone_screening' || sp.stageId === 'manager_interview_1' || sp.stageId === 'manager_interview_2') &&
        sp.interview
      );
      return !!stage;
    });
    const interviewSchedulingRate = interviewStages.length > 0
      ? (scheduledInterviews.length / interviewStages.length) * 100
      : 0;

    return {
      total,
      offered,
      rejected,
      inProgress,
      pending,
      onHold,
      avgTimeToHire: Math.round(avgTimeToHire),
      conversionRate: conversionRate.toFixed(1),
      stageDistribution,
      departmentDistribution,
      roleDistribution,
      priorityDistribution,
      monthlyTrend,
      interviewSchedulingRate: interviewSchedulingRate.toFixed(1),
    };
  }, [filteredApplications, applications]);

  // Export data as CSV
  const handleExport = () => {
    const headers = ['ID', 'Candidate', 'Email', 'Role', 'Department', 'Status', 'Priority', 'Current Stage', 'Submitted Date'];
    const rows = filteredApplications.map(app => [
      app.id.slice(0, 8),
      `${app.candidateInfo.firstName} ${app.candidateInfo.lastName}`,
      app.candidateInfo.email,
      app.roleAppliedFor,
      app.department,
      app.status,
      app.priority,
      STAGE_CONFIGS.find(s => s.id === app.currentStage)?.name || app.currentStage,
      app.submittedAt.toLocaleDateString(),
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hr-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const maxValue = Math.max(...metrics.monthlyTrend.map(m => m.total), 1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-600 hover:text-gray-800"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Analytics & Insights</h1>
                <p className="text-gray-600 mt-1">Recruitment metrics and performance analysis</p>
              </div>
            </div>
            <div className="flex gap-3">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
                <option value="all">All Time</option>
              </select>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">All Departments</option>
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <button
                onClick={handleExport}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-lg flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Applications</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{metrics.total}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Conversion Rate</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{metrics.conversionRate}%</p>
                <p className="text-xs text-gray-500 mt-1">{metrics.offered} offers made</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Avg. Time to Hire</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">{metrics.avgTimeToHire}</p>
                <p className="text-xs text-gray-500 mt-1">days</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Interview Scheduling</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{metrics.interviewSchedulingRate}%</p>
                <p className="text-xs text-gray-500 mt-1">completion rate</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Status Distribution</h3>
            <div className="space-y-4">
              {[
                { label: 'Offered', count: metrics.offered, color: 'bg-green-500', percentage: metrics.total > 0 ? (metrics.offered / metrics.total * 100).toFixed(1) : 0 },
                { label: 'In Progress', count: metrics.inProgress, color: 'bg-blue-500', percentage: metrics.total > 0 ? (metrics.inProgress / metrics.total * 100).toFixed(1) : 0 },
                { label: 'Pending', count: metrics.pending, color: 'bg-yellow-500', percentage: metrics.total > 0 ? (metrics.pending / metrics.total * 100).toFixed(1) : 0 },
                { label: 'On Hold', count: metrics.onHold, color: 'bg-gray-500', percentage: metrics.total > 0 ? (metrics.onHold / metrics.total * 100).toFixed(1) : 0 },
                { label: 'Rejected', count: metrics.rejected, color: 'bg-red-500', percentage: metrics.total > 0 ? (metrics.rejected / metrics.total * 100).toFixed(1) : 0 },
              ].map(status => (
                <div key={status.label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{status.label}</span>
                    <span className="text-sm text-gray-600">{status.count} ({status.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${status.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${status.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Priority Distribution</h3>
            <div className="space-y-4">
              {metrics.priorityDistribution.map(priority => {
                const percentage = metrics.total > 0 ? (priority.count / metrics.total * 100).toFixed(1) : 0;
                return (
                  <div key={priority.priority}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{priority.priority} Priority</span>
                      <span className="text-sm text-gray-600">{priority.count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${priority.color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Current Stage Breakdown</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {metrics.stageDistribution.filter(s => s.count > 0).map(stage => (
                  <div key={stage.stage} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{stage.stage}</span>
                    <span className="font-medium text-gray-800">{stage.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Application Trends (Last 6 Months)</h3>
          <div className="space-y-4">
            {metrics.monthlyTrend.map((month, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 w-24">{month.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="flex gap-1 h-8">
                      <div
                        className="bg-purple-500 rounded transition-all duration-500 flex items-center justify-center"
                        style={{ width: `${(month.total / maxValue) * 100}%`, minWidth: month.total > 0 ? '30px' : '0' }}
                        title={`Total: ${month.total}`}
                      >
                        {month.total > 0 && <span className="text-xs text-white font-medium">{month.total}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs">
                    <span className="text-green-600">✓ {month.offered}</span>
                    <span className="text-red-600">✗ {month.rejected}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Department and Role Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Departments</h3>
            <div className="space-y-3">
              {metrics.departmentDistribution.slice(0, 8).map((dept, index) => {
                const percentage = metrics.total > 0 ? (dept.count / metrics.total * 100).toFixed(1) : 0;
                return (
                  <div key={dept.department} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">{dept.department}</span>
                        <span className="text-sm text-gray-600">{dept.count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-purple-500 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Roles</h3>
            <div className="space-y-3">
              {metrics.roleDistribution.slice(0, 8).map((role, index) => {
                const percentage = metrics.total > 0 ? (role.count / metrics.total * 100).toFixed(1) : 0;
                return (
                  <div key={role.role} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">{role.role}</span>
                        <span className="text-sm text-gray-600">{role.count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
