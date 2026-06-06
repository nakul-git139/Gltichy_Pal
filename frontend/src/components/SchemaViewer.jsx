import React from 'react';
import { Database, Link as LinkIcon, AlertCircle } from 'lucide-react';

export default function SchemaViewer({ schemaList }) {
  if (!schemaList || schemaList.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <AlertCircle style={{ marginBottom: '8px' }} />
        <p>No database collections defined in this blueprint yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
      
      {/* Header Info */}
      <div>
        <span className="badge badge-green" style={{ fontSize: '0.65rem', marginBottom: '8px' }}>DATA MODEL CANVAS</span>
        <h3 style={{ fontSize: '1.25rem', color: '#fff' }}>MongoDB Collection Schema</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Below are the generated MongoDB collections, fields, and relationships designed for your tech stack.
        </p>
      </div>

      {/* Grid of collections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {schemaList.map((col, idx) => (
          <div 
            key={idx} 
            className="glass-panel" 
            style={{ 
              padding: '20px', 
              border: '1px solid var(--border-glass)', 
              background: 'rgba(5, 7, 12, 0.4)',
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between' 
            }}
          >
            {/* Title */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', marginBottom: '14px' }}>
                <Database size={16} color="var(--accent-green)" />
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-display)' }}>
                  {col.collectionName}
                </span>
              </div>

              {/* Fields List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {col.fields && col.fields.map((f, fIdx) => (
                  <div key={fIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                        {f.name}
                        {f.required && <span style={{ color: 'var(--accent-pink)', marginLeft: '2px' }}>*</span>}
                      </span>
                      {f.notes && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{f.notes}</span>}
                    </div>
                    <span className="badge badge-purple" style={{ fontSize: '0.6rem', padding: '2px 6px', textTransform: 'lowercase' }}>
                      {f.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Relationships Section */}
            {col.relationships && col.relationships.length > 0 && (
              <div style={{ marginTop: '20px', paddingTop: '12px', borderTop: '1px solid var(--border-glass)' }}>
                <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Relationships
                </span>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {col.relationships.map((rel, rIdx) => (
                    <div key={rIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--accent-green)' }}>
                      <LinkIcon size={12} />
                      <span>{rel.field}</span>
                      <span style={{ color: 'var(--text-muted)' }}>→</span>
                      <span style={{ fontWeight: 600 }}>{rel.refCollection}</span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', padding: '1px 4px', borderRadius: '4px' }}>
                        {rel.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        ))}
      </div>

    </div>
  );
}
