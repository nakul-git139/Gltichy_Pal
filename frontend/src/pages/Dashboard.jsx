import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, LayoutDashboard, Brain, Award, Network, Eye, ArrowUpRight, Plus } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const pfUser = localStorage.getItem('pf_user');
      const userId = pfUser ? JSON.parse(pfUser).id : '';

      // 1. Fetch Aggregated stats
      const resStats = await fetch(`http://localhost:5001/api/projects/stats?userId=${userId}`);
      const dataStats = await resStats.json();
      if (!resStats.ok) throw new Error('Stats failed');
      setStats(dataStats.stats);

      // 2. Fetch Projects for recent listing
      const resProjects = await fetch(`http://localhost:5001/api/projects?userId=${userId}`);
      const dataProjects = await resProjects.json();
      if (!resProjects.ok) throw new Error('Projects failed');
      setRecent((dataProjects.projects || []).slice(0, 3));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Gathering server telemetry...</p>
      </div>
    );
  }

  const hasData = stats && stats.total > 0;

  return (
    <div className="dashboard-container" style={{ paddingBottom: '80px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', marginTop: '20px' }}>
        <div>
          <h2 style={{ fontSize: '2.2rem', color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <LayoutDashboard size={32} color="var(--accent-cyan)" />
            Architecture Control Console
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Monitor and review feasibility aggregates and domain fusions.
          </p>
        </div>

        <Link to="/select-domains" className="neon-btn glow-cyan">
          <Plus size={16} />
          Forge New Plan
        </Link>
      </div>

      {!hasData ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', borderStyle: 'dashed' }}>
          <Activity size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3 style={{ color: '#fff', marginBottom: '8px' }}>Console inactive</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px auto' }}>
            Launch your first domain fusion builder to seed analytics data in your dashboard.
          </p>
          <Link to="/select-domains" className="neon-btn">
            Create First Blueprint
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Top Row cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
            
            <div className="glass-panel" style={{ padding: '24px' }}>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>TOTAL BLUEPRINTS FORGED</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '2.8rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-display)' }}>{stats.total}</span>
                <span style={{ color: 'var(--accent-green)', fontSize: '0.8rem', fontWeight: 600 }}>Active Nodes</span>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>AVG COMPLETION ODDS</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '2.8rem', fontWeight: 900, color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)' }}>{stats.avgFeasibility}%</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Feasible Threshold</span>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>AVG COMPLEXITY RATING</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '2.8rem', fontWeight: 900, color: 'var(--accent-pink)', fontFamily: 'var(--font-display)' }}>{stats.avgComplexity}/100</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>CS Indices</span>
              </div>
            </div>

          </div>

          {/* Middle charts grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }}>
            
            {/* Domain Frequencies */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Network size={18} color="var(--accent-cyan)" />
                Domain Popularity Indices
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {Object.entries(stats.domainCounts || {})
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, count]) => {
                    const pct = Math.round((count / stats.total) * 100);
                    return (
                      <div key={name}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{name}</span>
                          <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{count} fusions ({pct}%)</span>
                        </div>
                        {/* Progress Bar */}
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.02)', borderRadius: '3px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))', boxShadow: 'var(--shadow-neon-cyan)', borderRadius: '3px' }}></div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Difficulty & Stats */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              
              {/* Difficulty Breakdown */}
              <div className="glass-panel" style={{ padding: '32px' }}>
                <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Brain size={18} color="var(--accent-purple)" />
                  Difficulty Segments
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {Object.entries(stats.difficultyCounts || {}).map(([diff, count]) => {
                    const colors = {
                      "Easy": "var(--accent-green)",
                      "Medium": "var(--accent-cyan)",
                      "Hard": "var(--accent-orange)",
                      "Extreme": "var(--accent-pink)"
                    };
                    return (
                      <div key={diff} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-glass)' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{diff} Level</span>
                        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: colors[diff] || '#fff' }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Info */}
              <div className="glass-panel" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.02) 0%, rgba(127, 0, 255, 0.02) 100%)', borderColor: 'var(--border-neon-cyan)' }}>
                <span className="badge badge-cyan" style={{ marginBottom: '12px' }}>COCKPIT NOTE</span>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                  Your team is currently focused on moderate difficulty plans. Forging higher synergy combinations (e.g. AI + AR/VR + Blockchain) can boost technical innovation scores by up to 45%.
                </p>
              </div>

            </div>

          </div>

          {/* Bottom Row: Recent Projects list */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} color="var(--accent-green)" />
              Recent Architectural Blueprints
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recent.map(p => (
                <div key={p._id || p.id} className="glass-card" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '6px' }}>{p.title}</h4>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {p.domains && p.domains.map(d => (
                        <span key={d} className="badge badge-purple" style={{ fontSize: '0.6rem' }}>{d}</span>
                      ))}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)' }}>PROBABILITY</span>
                      <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{p.feasibility?.completionProbability}%</span>
                    </div>

                    <Link to={`/blueprint/${p._id || p.id}`} className="neon-btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                      <span>Load Matrix</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
