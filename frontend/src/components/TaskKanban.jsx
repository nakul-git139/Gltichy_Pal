import React, { useState } from 'react';
import { Calendar, User, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

const COLUMNS = ["To Do", "In Progress", "Review", "Done"];

export default function TaskKanban({ tasks }) {
  const [taskList, setTaskList] = useState(tasks || []);

  const handleStatusChange = (taskId, nextStatus) => {
    setTaskList(taskList.map(t => 
      String(t.id) === String(taskId) ? { ...t, status: nextStatus } : t
    ));
  };

  if (!taskList || taskList.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <p>No team tasks allocated yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="badge badge-cyan" style={{ fontSize: '0.65rem', marginBottom: '8px' }}>TEAM ALLOCATION TASKBOARD</span>
          <h3 style={{ fontSize: '1.25rem', color: '#fff' }}>Kanban Task Allocation</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            AI-generated developer responsibilities tailored to team member skills. Double click card status triggers to cycle columns.
          </p>
        </div>

        {/* Total Hours Badge */}
        <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-glass)' }}>
          <Clock size={16} color="var(--accent-cyan)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600 }}>
            Total Allocated Hours: {taskList.reduce((acc, t) => acc + (t.estimatedHours || 0), 0)} hrs
          </span>
        </div>
      </div>

      {/* Kanban Board Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', alignItems: 'start' }}>
        {COLUMNS.map(col => {
          const colTasks = taskList.filter(t => {
            const status = t.status || "To Do";
            // Map "To Do" to "To Do", "In Progress" to "In Progress", etc.
            return status.toLowerCase().replace(/\s+/g, '') === col.toLowerCase().replace(/\s+/g, '');
          });

          return (
            <div 
              key={col} 
              className="glass-panel" 
              style={{ 
                padding: '16px', 
                background: 'rgba(5, 7, 12, 0.4)', 
                border: '1px solid var(--border-glass)',
                minHeight: '400px'
              }}
            >
              {/* Column Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '10px' }}>
                <h4 style={{ fontSize: '0.95rem', color: '#fff', fontWeight: 600 }}>{col}</h4>
                <span className="badge badge-purple" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                  {colTasks.length}
                </span>
              </div>

              {/* Task Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {colTasks.map(task => {
                  const priColor = task.priority === 'High' ? 'var(--accent-pink)' : task.priority === 'Medium' ? 'var(--accent-cyan)' : 'var(--text-muted)';
                  const nextCol = col === 'To Do' ? 'In Progress' : col === 'In Progress' ? 'Review' : col === 'Review' ? 'Done' : 'To Do';

                  return (
                    <div 
                      key={task.id} 
                      className="glass-card" 
                      style={{ 
                        padding: '14px', 
                        background: 'rgba(255,255,255,0.01)',
                        borderColor: 'var(--border-glass)',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleStatusChange(task.id, nextCol)}
                      title="Click card to advance status column"
                    >
                      {/* Priority and Hours */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.65rem', color: priColor, fontWeight: 700, textTransform: 'uppercase' }}>
                          {task.priority} Priority
                        </span>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                          <Clock size={10} />
                          <span>{task.estimatedHours}h</span>
                        </div>
                      </div>

                      {/* Task Title */}
                      <p style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 600, marginBottom: '10px', lineHeight: '1.4' }}>
                        {task.title}
                      </p>

                      {/* Developer Assignee */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-glass)', paddingTop: '8px', marginTop: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <User size={12} color="var(--accent-blue)" />
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{task.assignee}</span>
                        </div>
                        
                        {/* Dependencies */}
                        {task.dependencies && task.dependencies.length > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.65rem', color: 'var(--accent-orange)' }} title={`Depends on: ${task.dependencies.join(', ')}`}>
                            <AlertTriangle size={10} />
                            <span>Dep</span>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
