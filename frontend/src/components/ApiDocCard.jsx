import React, { useState } from 'react';
import { Terminal, Copy, Check, Info } from 'lucide-react';

export default function ApiDocCard({ routes }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!routes || routes.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <p>No REST endpoints defined for this stack yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
      
      {/* Header Info */}
      <div>
        <span className="badge badge-purple" style={{ fontSize: '0.65rem', marginBottom: '8px' }}>API ROUTER DECK</span>
        <h3 style={{ fontSize: '1.25rem', color: '#fff' }}>REST API Reference</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Explore the backend Express endpoints generated for this architecture. Copy sample payloads for server tests.
        </p>
      </div>

      {/* Grid of endpoints */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
        {routes.map((route, idx) => {
          const method = route.method.toUpperCase();
          const isGet = method === 'GET';
          const isPost = method === 'POST';
          const isPut = method === 'PUT';
          const isDelete = method === 'DELETE';

          const methodColor = isGet ? 'var(--accent-green)' : isPost ? 'var(--accent-orange)' : isPut ? 'var(--accent-blue)' : 'var(--accent-pink)';
          const methodBg = isGet ? 'rgba(0, 255, 135, 0.1)' : isPost ? 'rgba(255, 170, 0, 0.1)' : isPut ? 'rgba(79, 172, 254, 0.1)' : 'rgba(255, 0, 127, 0.1)';

          return (
            <div key={idx} className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-glass)' }}>
              
              {/* Method & Path Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ 
                    fontFamily: 'var(--font-display)', 
                    fontWeight: 800, 
                    fontSize: '0.75rem', 
                    padding: '4px 10px', 
                    borderRadius: '4px', 
                    backgroundColor: methodBg, 
                    color: methodColor,
                    letterSpacing: '0.05em',
                    border: `1px solid rgba(255,255,255,0.05)`
                  }}>
                    {method}
                  </span>
                  <span style={{ fontFamily: 'monospace', color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}>
                    {route.path}
                  </span>
                </div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  {route.description}
                </span>
              </div>

              {/* Payload blocks */}
              <div style={{ display: 'grid', gridTemplateColumns: route.requestBody ? '1fr 1fr' : '1fr', gap: '16px', marginTop: '16px' }}>
                
                {/* Request Payload */}
                {route.requestBody && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600 }}>REQUEST PAYLOAD (JSON)</span>
                      <button 
                        onClick={() => handleCopy(route.requestBody, idx + '-req')} 
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem' }}
                      >
                        {copiedIndex === idx + '-req' ? <Check size={12} color="var(--accent-green)" /> : <Copy size={12} />}
                        {copiedIndex === idx + '-req' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre style={{ 
                      background: 'rgba(5, 7, 12, 0.4)', 
                      border: '1px solid var(--border-glass)', 
                      borderRadius: '6px', 
                      padding: '12px', 
                      fontSize: '0.75rem', 
                      color: 'var(--accent-cyan)',
                      fontFamily: 'monospace',
                      overflowX: 'auto'
                    }}>
                      {route.requestBody}
                    </pre>
                  </div>
                )}

                {/* Response Payload */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600 }}>RESPONSE PAYLOAD (JSON)</span>
                    <button 
                      onClick={() => handleCopy(route.responsePayload, idx + '-res')} 
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem' }}
                    >
                      {copiedIndex === idx + '-res' ? <Check size={12} color="var(--accent-green)" /> : <Copy size={12} />}
                      {copiedIndex === idx + '-res' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre style={{ 
                    background: 'rgba(5, 7, 12, 0.4)', 
                    border: '1px solid var(--border-glass)', 
                    borderRadius: '6px', 
                    padding: '12px', 
                    fontSize: '0.75rem', 
                    color: 'var(--text-primary)',
                    fontFamily: 'monospace',
                    overflowX: 'auto'
                  }}>
                    {route.responsePayload}
                  </pre>
                </div>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
