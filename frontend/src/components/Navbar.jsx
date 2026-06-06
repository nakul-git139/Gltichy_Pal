import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Cpu, LayoutDashboard, FolderKanban, LogIn, LogOut, User as UserIcon, X, Terminal } from 'lucide-react';

const API_BASE = 'http://localhost:5001/api';

export default function Navbar() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('pf_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('pf_user', JSON.stringify(data.user));
      setUser(data.user);
      setShowAuthModal(false);
      setUsername('');
      setPassword('');
      window.location.reload(); // reload to refresh stats/projects lists
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('pf_user');
    setUser(null);
    window.location.reload();
  };

  return (
    <>
      <nav className="glass-panel" style={{ margin: '16px 24px', padding: '12px 24px', position: 'sticky', top: '16px', zIndex: 100, borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'inherit' }}>
            <div style={{ background: 'linear-gradient(135deg, #00f2fe 0%, #7f00ff 100%)', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Cpu size={20} color="#080b11" />
            </div>
            <div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#fff', letterSpacing: '0.05em' }}>
                PROJECTFORGE <span style={{ color: 'var(--accent-cyan)' }}>AI</span>
              </span>
            </div>
          </Link>

          {/* Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <Link 
              to="/select-domains" 
              style={{ 
                color: location.pathname === '/select-domains' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s'
              }}
            >
              <Terminal size={16} />
              Forge Builder
            </Link>

            <Link 
              to="/dashboard" 
              style={{ 
                color: location.pathname === '/dashboard' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s'
              }}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>

            <Link 
              to="/saved-projects" 
              style={{ 
                color: location.pathname === '/saved-projects' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.2s'
              }}
            >
              <FolderKanban size={16} />
              Saved Plans
            </Link>

            {/* Auth Action */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '1px solid var(--border-glass)', paddingLeft: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <UserIcon size={16} className="badge-cyan" style={{ borderRadius: '50%', padding: '2px' }} />
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>{user.username}</span>
                </div>
                <button onClick={handleLogout} className="neon-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { setShowAuthModal(true); setIsLogin(true); setAuthError(''); }}
                className="neon-btn" 
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                <LogIn size={14} />
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Auth Modal Overlay */}
      {showAuthModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 7, 12, 0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{ width: '400px', padding: '32px', position: 'relative', border: '1px solid var(--border-neon-cyan)' }}>
            <button 
              onClick={() => setShowAuthModal(false)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
            >
              <X size={20} />
            </button>

            <h2 style={{ marginBottom: '8px', color: '#fff', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isLogin ? 'Welcome Back' : 'Create Cyber Account'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px' }}>
              {isLogin ? 'Access your saved hackathon blueprints.' : 'Sign up to manage and save AI blueprints.'}
            </p>

            {authError && (
              <div className="badge-red" style={{ display: 'block', padding: '8px 12px', borderRadius: '6px', fontSize: '0.8rem', marginBottom: '16px', textAlign: 'center' }}>
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>USERNAME</label>
                <input 
                  type="text" 
                  className="cyber-input" 
                  placeholder="e.g. hackerman" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required 
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>PASSWORD</label>
                <input 
                  type="password" 
                  className="cyber-input" 
                  placeholder="••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>

              <button type="submit" className="neon-btn" style={{ justifyContent: 'center', marginTop: '8px' }}>
                {isLogin ? 'Initiate Login' : 'Register Profile'}
              </button>
            </form>

            <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
              </span>
              <button 
                onClick={() => { setIsLogin(!isLogin); setAuthError(''); }}
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontWeight: 600 }}
              >
                {isLogin ? 'Create one' : 'Login here'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
