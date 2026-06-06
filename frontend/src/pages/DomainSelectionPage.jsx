import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Shield, Database, Network, Binary, Coins, Image, Cloud, Cpu as IoTIcon, Globe, Eye, Code, ArrowRight, CheckCircle2 } from 'lucide-react';

const DOMAINS_LIST = [
  { name: "Artificial Intelligence", icon: Cpu, desc: "Neural networks, NLP, LLMs, computer vision" },
  { name: "Machine Learning", icon: Binary, desc: "Regression, clustering, models training, analytics" },
  { name: "Cybersecurity", icon: Shield, desc: "Cryptography, exploits, networking defenses, pen-testing" },
  { name: "Computer Networks", icon: Network, desc: "DNS, TCP/IP, WebSockets, gRPC, routing" },
  { name: "Operating Systems", icon: Code, desc: "Process schedulers, memory, sandboxes, kernel tasks" },
  { name: "Databases", icon: Database, desc: "Mongoose models, indexing, caching, SQL/NoSQL" },
  { name: "Blockchain", icon: Coins, desc: "Smart contracts, consensus, cryptography, Web3" },
  { name: "Computer Graphics", icon: Image, desc: "3D rendering, shaders, canvas, WebGL, Three.js" },
  { name: "Cloud Computing", icon: Cloud, desc: "Serverless pipelines, Docker containers, Kubernetes" },
  { name: "IoT", icon: IoTIcon, desc: "Microcontrollers, MQTT protocols, sensor arrays" },
  { name: "Web Development", icon: Globe, desc: "React architectures, Express servers, UI widgets" },
  { name: "AR/VR", icon: Eye, desc: "Metaverse, WebXR, spatial graphics, headsets" }
];

// Replicate compatibility calculation locally for instant GUI rendering
const calculateCompatibility = (selected) => {
  if (selected.length <= 1) return { score: 100, label: 'Single Domain Selected', color: 'var(--accent-cyan)' };
  
  // Custom weights
  const combos = {
    "Artificial Intelligence+Machine Learning": 98,
    "Cybersecurity+Computer Networks": 92,
    "AR/VR+Computer Graphics": 95,
    "IoT+Cloud Computing": 88,
    "Web Development+Databases": 90,
    "Blockchain+Cybersecurity": 85,
    "Artificial Intelligence+Computer Graphics": 80,
    "Cybersecurity+Operating Systems": 88
  };

  let total = 0;
  let count = 0;

  for (let i = 0; i < selected.length; i++) {
    for (let j = i + 1; j < selected.length; j++) {
      const p1 = `${selected[i]}+${selected[j]}`;
      const p2 = `${selected[j]}+${selected[i]}`;
      const val = combos[p1] || combos[p2] || 65; // baseline
      total += val;
      count++;
    }
  }

  const score = Math.round(total / count);
  let label = 'Moderate Synergy';
  let color = 'var(--accent-orange)';

  if (score >= 85) {
    label = 'Natural Fusion (High Synergy)';
    color = 'var(--accent-green)';
  } else if (score < 70) {
    label = 'Experimental Intersection (High Uniqueness)';
    color = 'var(--accent-pink)';
  }

  return { score, label, color };
};

export default function DomainSelectionPage() {
  const navigate = useNavigate();
  const [selectedDomains, setSelectedDomains] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleDomain = (name) => {
    if (selectedDomains.includes(name)) {
      setSelectedDomains(selectedDomains.filter(d => d !== name));
    } else {
      setSelectedDomains([...selectedDomains, name]);
    }
  };

  const compatibility = calculateCompatibility(selectedDomains);

  const handleProceed = async () => {
    if (selectedDomains.length === 0) return;
    
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5001/api/generate/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domains: selectedDomains })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate ideas');

      // Navigate to project generator listing, passing selection & ideas
      navigate('/projects', { 
        state: { 
          domains: selectedDomains, 
          ideas: data.ideas,
          compatibility: data.compatibility 
        } 
      });
    } catch (err) {
      alert("Error generating ideas: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container" style={{ paddingBottom: '80px' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '48px', marginTop: '20px' }}>
        <h2 style={{ fontSize: '2.5rem', color: '#fff', marginBottom: '12px' }}>
          Select Computer Science <span className="hero-gradient">Domains</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
          Choose two or more domains. Our AI engine will fuse their core methodologies to forge innovative project ideas.
        </p>
      </div>

      {/* Main Panel layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '32px', alignItems: 'start' }}>
        
        {/* Domain Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
          {DOMAINS_LIST.map(d => {
            const Icon = d.icon;
            const isSelected = selectedDomains.includes(d.name);
            return (
              <div 
                key={d.name}
                onClick={() => toggleDomain(d.name)}
                className={`glass-card ${isSelected ? 'glow-cyan' : ''}`}
                style={{
                  padding: '24px',
                  cursor: 'pointer',
                  position: 'relative',
                  borderWidth: isSelected ? '1px' : '1px',
                  borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--border-glass)',
                  background: isSelected ? 'rgba(0, 242, 254, 0.03)' : 'var(--bg-glass-card)'
                }}
              >
                {isSelected && (
                  <CheckCircle2 size={16} color="var(--accent-cyan)" style={{ position: 'absolute', top: '16px', right: '16px' }} />
                )}
                <div style={{ 
                  color: isSelected ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  marginBottom: '16px',
                  background: isSelected ? 'rgba(0, 242, 254, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}>
                  <Icon size={20} />
                </div>
                <h4 style={{ color: isSelected ? '#fff' : 'var(--text-primary)', fontSize: '1.05rem', marginBottom: '6px' }}>{d.name}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: '1.3' }}>{d.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Dynamic Synergy Matrix Sidebar */}
        <div className="glass-panel" style={{ padding: '24px', position: 'sticky', top: '120px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#fff' }}>Synergy Monitor</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>DOMAINS SELECTING</span>
              <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-blue)', fontFamily: 'var(--font-display)' }}>
                {selectedDomains.length}
              </span>
            </div>

            {selectedDomains.length >= 2 ? (
              <>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>COMPATIBILITY RATING</span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span style={{ fontSize: '2.2rem', fontWeight: 900, color: compatibility.color, fontFamily: 'var(--font-display)' }}>
                      {compatibility.score}%
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginTop: '4px' }}>
                    {compatibility.label}
                  </span>
                </div>

                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '16px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>FUSION MATRIX</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedDomains.map((d, i) => (
                      <div key={d} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: i === 0 ? 'var(--accent-cyan)' : 'var(--accent-purple)' }}></div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Please select at least 2 domains to generate synergy metrics.
              </p>
            )}
          </div>

          <button 
            disabled={selectedDomains.length === 0 || loading}
            onClick={handleProceed}
            className="neon-btn"
            style={{ width: '100%', justifyContent: 'center', opacity: selectedDomains.length === 0 ? 0.5 : 1, cursor: selectedDomains.length === 0 ? 'not-allowed' : 'pointer' }}
          >
            {loading ? (
              <span>Forging Ideas...</span>
            ) : (
              <>
                <span>Fuse Domains</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
}
