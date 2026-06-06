import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Trash2, Eye, ShieldAlert, Cpu, Layers } from 'lucide-react';

export default function SavedProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const pfUser = localStorage.getItem('pf_user');
      const userId = pfUser ? JSON.parse(pfUser).id : '';
      
      const res = await fetch(`http://localhost:5001/api/projects?userId=${userId}`);
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to fetch saved projects');
      setProjects(data.projects || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to delete this project blueprint?")) return;

    try {
      const res = await fetch(`http://localhost:5001/api/projects/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Delete failed');

      setProjects(projects.filter(p => p._id !== id && p.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading saved blueprints...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container" style={{ paddingBottom: '80px' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '40px', marginTop: '20px' }}>
        <h2 style={{ fontSize: '2.2rem', color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <FolderKanban size={32} color="var(--accent-cyan)" />
          Saved Blueprints
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Browse and manage your generated system designs, Gantt roadmaps, and task distributions.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', borderStyle: 'dashed' }}>
          <Layers size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3 style={{ color: '#fff', marginBottom: '8px' }}>No saved blueprints found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px auto' }}>
            You haven't forged any project architectures yet. Choose your domains and start building.
          </p>
          <Link to="/select-domains" className="neon-btn">
            Create First Blueprint
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {projects.map(p => (
            <div key={p._id || p.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '260px' }}>
              <div>
                {/* Top Badge Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {p.domains && p.domains.slice(0, 2).map(d => (
                      <span key={d} className="badge badge-purple" style={{ fontSize: '0.65rem' }}>{d}</span>
                    ))}
                    {p.domains && p.domains.length > 2 && (
                      <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>+{p.domains.length - 2}</span>
                    )}
                  </div>
                  
                  <span className={`badge ${
                    p.feasibility?.difficulty.includes('Easy') ? 'badge-green' : 
                    p.feasibility?.difficulty.includes('Hard') ? 'badge-orange' : 
                    p.feasibility?.difficulty.includes('Extreme') || p.feasibility?.difficulty.includes('Expert') ? 'badge-red' : 'badge-cyan'
                  }`} style={{ fontSize: '0.65rem' }}>
                    {p.feasibility?.difficulty}
                  </span>
                </div>

                {/* Title & Desc */}
                <h4 style={{ color: '#fff', fontSize: '1.25rem', marginBottom: '8px' }}>{p.title}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {p.blueprint?.solutionOverview || "Project design blueprint details."}
                </p>
              </div>

              {/* Footer specs & Actions */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-glass)', paddingTop: '16px', marginTop: '16px' }}>
                  <div>
                    <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)' }}>FEASIBILITY</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)' }}>
                      {p.feasibility?.completionProbability}%
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={(e) => handleDelete(p._id || p.id, e)} 
                      className="neon-btn-secondary" 
                      style={{ padding: '8px', borderRadius: '6px', color: 'var(--accent-pink)', borderColor: 'rgba(255, 0, 127, 0.2)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                    
                    <Link 
                      to={`/blueprint/${p._id || p.id}`} 
                      className="neon-btn" 
                      style={{ padding: '8px 16px', borderRadius: '6px', fontSize: '0.85rem' }}
                    >
                      <Eye size={14} />
                      View
                    </Link>
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
