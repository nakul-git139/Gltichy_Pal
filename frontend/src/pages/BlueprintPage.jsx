import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layers, Activity, Database, Terminal, User, FileText, Cpu, AlertTriangle, HelpCircle, ArrowLeft, ShieldAlert, Sparkles } from 'lucide-react';
import Visualizer3D from '../components/Visualizer3D.jsx';
import SchemaViewer from '../components/SchemaViewer.jsx';
import ApiDocCard from '../components/ApiDocCard.jsx';
import TaskKanban from '../components/TaskKanban.jsx';

export default function BlueprintPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('blueprint');

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const res = await fetch(`http://localhost:5001/api/projects/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load project blueprint.');
      setProject(data.project);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Compiling blueprint telemetry...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="dashboard-container" style={{ textAlign: 'center', marginTop: '60px' }}>
        <div className="badge-red" style={{ display: 'inline-block', padding: '12px 24px', borderRadius: '8px', marginBottom: '24px' }}>
          Error: {error || 'Project blueprint not found.'}
        </div>
        <div>
          <Link to="/select-domains" className="neon-btn-secondary">
            <ArrowLeft size={16} />
            Back to Forge
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ paddingBottom: '100px' }}>
      
      {/* Top Breadcrumb Navigation */}
      <div style={{ marginBottom: '24px', marginTop: '10px' }}>
        <Link to="/saved-projects" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
          <ArrowLeft size={14} />
          Back to Saved Plans
        </Link>
      </div>

      {/* Main Title & Meta Stacks */}
      <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '24px' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', color: '#fff', marginBottom: '12px', fontFamily: 'var(--font-display)' }}>
              {project.title}
            </h1>
            
            {/* Domain Badges */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {project.domains && project.domains.map(d => (
                <span key={d} className="badge badge-purple">{d}</span>
              ))}
            </div>

            {/* Tech Stack List */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>TECH STACK:</span>
              {project.techStack && project.techStack.map(t => (
                <span key={t} className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Quick Stats sidebar inside block */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', minWidth: '240px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>TIME FRAME</span>
              <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{project.duration}</span>
            </div>
            
            <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
              <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>TEAM SIZE</span>
              <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{project.teamSize} Dev(s)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Feasibility Metrics (Left) and Details (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.5fr', gap: '32px', alignItems: 'start' }}>
        
        {/* LEFT COLUMN: Feasibility & Risk Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Feasibility odds gauge */}
          <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '16px' }}>
              Completion Probability
            </span>
            
            {/* Circle gauge logic */}
            <div style={{ position: 'relative', width: '130px', height: '130px', margin: '0 auto 16px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg style={{ transform: 'rotate(-90deg)', width: '120px', height: '120px' }}>
                <circle cx="60" cy="60" r="50" fill="transparent" stroke="var(--border-glass)" strokeWidth="8" />
                <circle cx="60" cy="60" r="50" fill="transparent" stroke="var(--accent-cyan)" strokeWidth="8" 
                  strokeDasharray="314"
                  strokeDashoffset={314 - (314 * (project.feasibility?.completionProbability || 50)) / 100}
                  style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                />
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-display)' }}>
                  {project.feasibility?.completionProbability}%
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  Odds
                </span>
              </div>
            </div>
            
            <span className={`badge ${
              project.feasibility?.riskLevel.includes('High') || project.feasibility?.riskLevel.includes('Critical') ? 'badge-red' : 
              project.feasibility?.riskLevel.includes('Low') ? 'badge-green' : 'badge-orange'
            }`} style={{ fontSize: '0.7rem' }}>
              {project.feasibility?.riskLevel}
            </span>
          </div>

          {/* Uniqueness Analyzer */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>
              Project Uniqueness
            </span>
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--accent-green)', fontFamily: 'var(--font-display)' }}>
                {project.uniqueness?.score}%
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unique Score</span>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.4', marginBottom: '12px' }}>
              {project.uniqueness?.analysis}
            </p>

            {project.uniqueness?.similarProjects && project.uniqueness.similarProjects.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '12px' }}>
                <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '6px' }}>SIMILAR KNOWN PROJECTS:</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {project.uniqueness.similarProjects.map((sim, sIdx) => (
                    <div key={sIdx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '160px' }}>{sim.title}</span>
                      <span style={{ color: 'var(--accent-pink)' }}>{sim.similarity}% match</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Risks & Mitigation */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={16} color="var(--accent-pink)" />
              Risk Log & Mitigation
            </h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {project.feasibility?.risks && project.feasibility.risks.map((risk, rIdx) => (
                <div key={rIdx} style={{ borderBottom: rIdx < project.feasibility.risks.length - 1 ? '1px solid var(--border-glass)' : 'none', paddingBottom: rIdx < project.feasibility.risks.length - 1 ? '12px' : '0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>{risk.category}</span>
                    <span className={`badge ${risk.severity === 'High' ? 'badge-red' : risk.severity === 'Medium' ? 'badge-orange' : 'badge-cyan'}`} style={{ fontSize: '0.55rem', padding: '1px 6px' }}>
                      {risk.severity}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: '6px', lineHeight: '1.4' }}>{risk.description}</p>
                  <p style={{ color: 'var(--accent-green)', fontSize: '0.75rem', fontWeight: 500, lineHeight: '1.4' }}><span style={{ color: 'var(--text-muted)' }}>Mitigation: </span>{risk.mitigation}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Scope Cuts */}
          {project.feasibility?.recommendedCuts && project.feasibility.recommendedCuts.length > 0 && (
            <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(255,0,127,0.15)' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-pink)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={16} />
                Recommended Scope Cuts
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {project.feasibility.recommendedCuts.map((cut, cIdx) => (
                  <div key={cIdx} style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: '#fff', fontWeight: 600, display: 'block', marginBottom: '2px' }}>{cut.feature}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{cut.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Details tab viewer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Tab Navigation */}
          <div className="glass-panel" style={{ padding: '4px', borderRadius: '12px' }}>
            <div className="tab-list" style={{ border: 'none' }}>
              
              <button 
                onClick={() => setActiveTab('blueprint')}
                className={`tab-btn ${activeTab === 'blueprint' ? 'active' : ''}`}
              >
                <FileText size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'text-bottom' }} />
                Blueprint
              </button>

              <button 
                onClick={() => setActiveTab('architecture')}
                className={`tab-btn ${activeTab === 'architecture' ? 'active' : ''}`}
              >
                <Layers size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'text-bottom' }} />
                3D Nodes
              </button>

              <button 
                onClick={() => setActiveTab('database')}
                className={`tab-btn ${activeTab === 'database' ? 'active' : ''}`}
              >
                <Database size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'text-bottom' }} />
                Schema
              </button>

              <button 
                onClick={() => setActiveTab('apis')}
                className={`tab-btn ${activeTab === 'apis' ? 'active' : ''}`}
              >
                <Terminal size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'text-bottom' }} />
                REST APIs
              </button>

              <button 
                onClick={() => setActiveTab('tasks')}
                className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
              >
                <User size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'text-bottom' }} />
                Tasks
              </button>

              <button 
                onClick={() => setActiveTab('pitch')}
                className={`tab-btn ${activeTab === 'pitch' ? 'active' : ''}`}
              >
                <Sparkles size={14} style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'text-bottom' }} />
                Pitch Mentor
              </button>

            </div>
          </div>

          {/* Active Tab View Panels */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            
            {/* 1. Blueprint tab */}
            {activeTab === 'blueprint' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '8px' }}>Problem Statement</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>{project.blueprint?.problemStatement}</p>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '8px' }}>Solution Overview</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>{project.blueprint?.solutionOverview}</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }}>
                  
                  {/* Features list */}
                  <div>
                    <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '16px' }}>Core Features Priority</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {project.blueprint?.coreFeatures && project.blueprint.coreFeatures.map((feat, fIdx) => {
                        const pri = feat.priority || "Must";
                        const isCut = pri === 'Cut First';
                        return (
                          <div key={fIdx} style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', opacity: isCut ? 0.4 : 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                              <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{feat.title}</span>
                              <span className={`badge ${pri === 'Must' ? 'badge-red' : pri === 'Should' ? 'badge-cyan' : pri === 'Cut First' ? 'badge-orange' : 'badge-green'}`} style={{ fontSize: '0.55rem', padding: '1px 6px' }}>
                                {pri}
                              </span>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.3' }}>{feat.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Future Scope & Innovation */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Innovation Points</h3>
                      <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {project.blueprint?.innovationPoints && project.blueprint.innovationPoints.map((pt, pIdx) => (
                          <li key={pIdx}>{pt}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Post-Hackathon Scope</h3>
                      <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {project.blueprint?.futureFeatures && project.blueprint.futureFeatures.map((feat, ftIdx) => (
                          <li key={ftIdx}>{feat}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                </div>

                {/* Folder Structure */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '12px' }}>Scaffolded Directory Structure</h3>
                  <pre style={{ background: 'rgba(5, 7, 12, 0.4)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '20px', color: 'var(--accent-cyan)', fontFamily: 'monospace', fontSize: '0.85rem', overflowX: 'auto' }}>
                    {project.blueprint?.folderStructure || "loading folder structure..."}
                  </pre>
                </div>

                {/* Roadmap Gantt timeline */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '16px' }}>Development Roadmap</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {project.blueprint?.roadmap && project.blueprint.roadmap.map((phase, pIdx) => (
                      <div key={pIdx} style={{ display: 'flex', gap: '16px', borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '20px', marginLeft: '10px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700 }}>{phase.phase}</h4>
                            <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>{phase.duration}</span>
                          </div>
                          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {phase.tasks.map((task, tIdx) => (
                              <li key={tIdx}>{task}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* 2. Architecture Visualizer tab */}
            {activeTab === 'architecture' && (
              <div>
                <Visualizer3D />
              </div>
            )}

            {/* 3. Database Schema tab */}
            {activeTab === 'database' && (
              <div>
                <SchemaViewer schemaList={project.schemaDesign} />
              </div>
            )}

            {/* 4. REST APIs tab */}
            {activeTab === 'apis' && (
              <div>
                <ApiDocCard routes={project.apiRoutes} />
              </div>
            )}

            {/* 5. Tasks Tab */}
            {activeTab === 'tasks' && (
              <div>
                <TaskKanban tasks={project.tasks} />
              </div>
            )}

            {/* 6. Pitch Mentor Tab */}
            {activeTab === 'pitch' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                
                {/* 30 sec Elevator Pitch */}
                <div>
                  <span className="badge badge-purple" style={{ fontSize: '0.65rem', marginBottom: '8px' }}>30-SECOND PITCH</span>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '12px' }}>Elevator Speech</h3>
                  <div style={{ background: 'rgba(127, 0, 255, 0.02)', border: '1px solid var(--border-neon-purple)', padding: '20px', borderRadius: '8px', position: 'relative' }}>
                    <p style={{ color: 'var(--text-primary)', fontSize: '1rem', fontStyle: 'italic', lineHeight: '1.6' }}>
                      "{project.pitch?.elevatorPitch}"
                    </p>
                  </div>
                </div>

                {/* Slides Overview */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <div className="glass-card" style={{ padding: '20px' }}>
                    <h4 style={{ color: '#fff', marginBottom: '6px', fontSize: '1rem' }}>Problem Slide</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{project.pitch?.problem}</p>
                  </div>
                  
                  <div className="glass-card" style={{ padding: '20px' }}>
                    <h4 style={{ color: '#fff', marginBottom: '6px', fontSize: '1rem' }}>Solution Slide</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{project.pitch?.solution}</p>
                  </div>

                  <div className="glass-card" style={{ padding: '20px' }}>
                    <h4 style={{ color: '#fff', marginBottom: '6px', fontSize: '1rem' }}>Architecture Slide</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{project.pitch?.technicalArchitecture}</p>
                  </div>

                  <div className="glass-card" style={{ padding: '20px' }}>
                    <h4 style={{ color: '#fff', marginBottom: '6px', fontSize: '1rem' }}>Future Scope Slide</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{project.pitch?.futureScope}</p>
                  </div>
                </div>

                {/* Live Demo Script */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '16px' }}>Recommended Demo Script</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {project.pitch?.demoScript && project.pitch.demoScript.map((script, sIdx) => (
                      <div key={sIdx} style={{ display: 'flex', gap: '16px', background: 'rgba(255,255,255,0.01)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                        <div style={{ background: 'rgba(0, 242, 254, 0.1)', color: 'var(--accent-cyan)', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800 }}>
                          {sIdx + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600 }}>ACTION: {script.action}</span>
                          <p style={{ color: 'var(--text-primary)', fontSize: '0.85rem', marginTop: '4px', fontWeight: 500 }}>"{script.narration}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Typical Judge Q&A */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '16px' }}>Defensive Q&A Mentor</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {project.pitch?.qa && project.pitch.qa.map((qaItem, qIdx) => (
                      <div key={qIdx} className="glass-card" style={{ padding: '20px' }}>
                        <h4 style={{ color: 'var(--accent-cyan)', fontSize: '0.9rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <HelpCircle size={16} />
                          {qaItem.question}
                        </h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                          {qaItem.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
