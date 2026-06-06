import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lightbulb, Wrench, Clock, Users, ShieldAlert, Cpu, Sparkles, FolderGit } from 'lucide-react';

const SUGGESTED_STACKS = ["React", "Express", "Node.js", "MongoDB", "Three.js", "Python", "FastAPI", "TensorFlow", "WebRTC", "Socket.io", "Docker", "Kubernetes", "Solidity", "Ethers.js"];

export default function ProjectGeneratorPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Safe extraction of route state
  const domains = location.state?.domains || [];
  const ideas = location.state?.ideas || [];
  const compatibility = location.state?.compatibility || { score: 100, relation: "N/A" };

  const [selectedIdea, setSelectedIdea] = useState(null);
  const [teamSize, setTeamSize] = useState(2);
  const [duration, setDuration] = useState("48 hours");
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [selectedTech, setSelectedTech] = useState(["React", "Express", "MongoDB", "Three.js"]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Redirect back if page is accessed without domains state
    if (domains.length === 0) {
      navigate('/select-domains');
    }
  }, [domains, navigate]);

  const handleTechToggle = (tech) => {
    if (selectedTech.includes(tech)) {
      setSelectedTech(selectedTech.filter(t => t !== tech));
    } else {
      setSelectedTech([...selectedTech, tech]);
    }
  };

  const handleGenerateBlueprint = async (e) => {
    e.preventDefault();
    if (!selectedIdea) return;

    setLoading(true);
    try {
      // Get User ID if logged in
      const pfUser = localStorage.getItem('pf_user');
      const userId = pfUser ? JSON.parse(pfUser).id : null;

      // 1. Generate full blueprint content on server
      const resGen = await fetch('http://localhost:5001/api/generate/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selectedIdea.title,
          domains,
          techStack: selectedTech,
          teamSize,
          duration,
          skillLevel
        })
      });

      const dataGen = await resGen.json();
      if (!resGen.ok) throw new Error(dataGen.error || 'Failed to generate blueprint details.');

      // 2. Save project blueprint to Database
      const resSave = await fetch('http://localhost:5001/api/projects/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          projectData: dataGen.blueprint
        })
      });

      const dataSave = await resSave.json();
      if (!resSave.ok) throw new Error(dataSave.error || 'Failed to save blueprint.');

      // 3. Navigate to Blueprint Detail Page
      navigate(`/blueprint/${dataSave.project._id || dataSave.project.id}`);
    } catch (err) {
      alert("Error building blueprint: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ paddingBottom: '80px' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '40px', marginTop: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '2.2rem', color: '#fff', marginBottom: '8px' }}>
              Fusion <span className="hero-gradient">Ideas Generated</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Selected Domains: <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{domains.join(', ')}</span>
            </p>
          </div>
          <div className="badge badge-purple" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Domain Synergy: {compatibility.score}%
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedIdea ? '1.2fr 1fr' : '1fr', gap: '32px', transition: 'all 0.4s ease' }}>
        
        {/* Left: Ideas List */}
        <div>
          <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lightbulb size={18} color="var(--accent-cyan)" />
            Choose a Project Seed
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {ideas.map((idea, idx) => {
              const isSelected = selectedIdea?.title === idea.title;
              return (
                <div 
                  key={idx}
                  onClick={() => setSelectedIdea(idea)}
                  className={`glass-card ${isSelected ? 'glow-cyan' : ''}`}
                  style={{
                    padding: '24px',
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--border-glass)',
                    background: isSelected ? 'rgba(0, 242, 254, 0.02)' : 'var(--bg-glass-card)'
                  }}
                >
                  <h4 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>0{idx + 1}.</span>
                    {idea.title}
                  </h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                    {idea.description}
                  </p>
                  
                  {/* Stacks Badge */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {idea.techStack && idea.techStack.map(t => (
                      <span key={t} className="badge badge-purple" style={{ fontSize: '0.7rem' }}>{t}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Constraints & Stack Selection Form */}
        {selectedIdea && (
          <div className="glass-panel" style={{ padding: '32px', border: '1px solid var(--border-neon-cyan)', position: 'sticky', top: '120px' }}>
            <h3 style={{ fontSize: '1.35rem', color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Wrench size={18} color="var(--accent-cyan)" />
              Forge Specifications
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px' }}>
              Configure your project constraints and stack. ProjectForge will generate system architectures, collections, and prioritize tasks.
            </p>

            <form onSubmit={handleGenerateBlueprint} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Row 1 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>TEAM SIZE</label>
                  <div style={{ position: 'relative' }}>
                    <select 
                      className="cyber-input cyber-select" 
                      value={teamSize} 
                      onChange={(e) => setTeamSize(e.target.value)}
                    >
                      <option value={1}>1 Developer (Solo)</option>
                      <option value={2}>2 Developers</option>
                      <option value={3}>3 Developers</option>
                      <option value={4}>4 Developers</option>
                      <option value={5}>5 Developers</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>DURATION</label>
                  <select 
                    className="cyber-input cyber-select"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  >
                    <option value="24 hours">24 Hours (Fast Hack)</option>
                    <option value="48 hours">48 Hours (Standard)</option>
                    <option value="72 hours">72 Hours (Weekend)</option>
                    <option value="1 week">1 Week</option>
                    <option value="2 weeks">2 Weeks</option>
                  </select>
                </div>
              </div>

              {/* Row 2 */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>DEVELOPER SKILL LEVEL</label>
                <select 
                  className="cyber-input cyber-select"
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                >
                  <option value="Beginner">Beginner (Learning tech)</option>
                  <option value="Intermediate">Intermediate (Comfortable building)</option>
                  <option value="Advanced">Advanced (Experienced Hackers)</option>
                </select>
              </div>

              {/* Tech Stack Select */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>TECH STACK PREFERENCE</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', maxHeight: '120px', overflowY: 'auto', border: '1px solid var(--border-glass)', padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
                  {SUGGESTED_STACKS.map(tech => {
                    const active = selectedTech.includes(tech);
                    return (
                      <button
                        type="button"
                        key={tech}
                        onClick={() => handleTechToggle(tech)}
                        className={`badge ${active ? 'badge-cyan' : ''}`}
                        style={{ 
                          cursor: 'pointer',
                          background: active ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255,255,255,0.02)',
                          borderColor: active ? 'var(--accent-cyan)' : 'var(--border-glass)',
                          borderStyle: 'solid',
                          borderWidth: '1px'
                        }}
                      >
                        {tech}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Button */}
              <button 
                type="submit" 
                disabled={loading}
                className="neon-btn glow-cyan" 
                style={{ width: '100%', justifyContent: 'center', marginTop: '12px', padding: '14px' }}
              >
                {loading ? (
                  <span>Forging Blueprint...</span>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Generate AI Blueprint</span>
                  </>
                )}
              </button>

            </form>
          </div>
        )}

      </div>

    </div>
  );
}
