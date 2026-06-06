import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Terminal, Activity, Layers, Database, ShieldAlert, GitFork } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '0 24px', textAlign: 'center', position: 'relative' }}>
      
      {/* Hero Header */}
      <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
        <div className="badge badge-cyan" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', padding: '6px 14px' }}>
          <Sparkles size={14} />
          AI-Powered Hackathon Mentor & Architect
        </div>
        
        <h1 style={{ fontSize: '3.8rem', lineHeight: '1.1', fontFamily: 'var(--font-display)', fontWeight: 900, color: '#fff' }}>
          Forge Next-Gen Projects <br />
          <span className="hero-gradient">With Agentic AI</span>
        </h1>
        
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          Combine computer science domains, predict project feasibility, generate database schemas, API routes, task boards, and view your system architecture in interactive 3D nodes.
        </p>

        <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
          <Link to="/select-domains" className="neon-btn" style={{ fontSize: '1.05rem', padding: '14px 32px' }}>
            <Terminal size={18} />
            Start Forging
          </Link>
          <Link to="/dashboard" className="neon-btn-secondary" style={{ fontSize: '1.05rem', padding: '14px 32px' }}>
            View Dashboard
          </Link>
        </div>
      </div>

      {/* Feature Grid */}
      <div style={{ maxWidth: '1200px', margin: '80px auto 40px auto', width: '100%' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '32px', color: '#fff', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Platform Core Engines
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          
          <div className="glass-card" style={{ padding: '24px', textAlign: 'left' }}>
            <div style={{ color: 'var(--accent-cyan)', marginBottom: '16px' }}>
              <GitFork size={28} />
            </div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '8px' }}>Domain Fusion Engine</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Cross-examine intersection matrices between topics like Blockchain + IoT or AI + Graphics to formulate genuinely complex project definitions.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '24px', textAlign: 'left' }}>
            <div style={{ color: 'var(--accent-blue)', marginBottom: '16px' }}>
              <Activity size={28} />
            </div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '8px' }}>Feasibility & Risk Analyzer</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Inputs team variables to predict completion odds. Cuts feature scope using MoSCoW metrics to map high-risk integration constraints.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '24px', textAlign: 'left' }}>
            <div style={{ color: 'var(--accent-purple)', marginBottom: '16px' }}>
              <Layers size={28} />
            </div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '8px' }}>3D Architecture Nodes</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Inspect structural frontend, backend, database and service layers in a fully interactive 3D particle node network powered by Three.js.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '24px', textAlign: 'left' }}>
            <div style={{ color: 'var(--accent-green)', marginBottom: '16px' }}>
              <Database size={28} />
            </div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '8px' }}>Schema & API Generator</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Automatically construct MongoDB database collection relationships and generate REST documentation card code ready for quick hackathon copy-pasting.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
