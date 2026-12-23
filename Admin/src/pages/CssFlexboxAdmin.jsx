import { useState, useEffect } from 'react';
import { useToast } from '../context/useToast';
import { API_BASE_URL, getAdminHeaders } from '../config/api';
import { normalizeCssFlexbox } from '../utils/adminHelpers';
import '../styling/CSSFlexbox.css';

const BASE = API_BASE_URL;
const empty = () => ({ property: '', description: '', syntax: '', defaultValue: '', example: '', notes: '' });

function Field({ label, name, value, onChange, type = 'text', placeholder = '', className = '' }) {
  return (
    <div className={`form-field ${className}`}>
      <label>{label}</label>
      {type === 'textarea'
        ? <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} />
        : <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} />}
    </div>
  );
}

function EditModal({ entry, onSave, onClose }) {
  const [form, setForm] = useState({ ...entry });
  const upd = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ Edit — <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{entry.property}</span></h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <Field label="Property"      name="property"     value={form.property}     onChange={upd} />
          <Field label="Default Value" name="defaultValue" value={form.defaultValue} onChange={upd} />
          <Field label="Description"   name="description"  type="textarea" value={form.description} onChange={upd} className="span-full" />
          <Field label="Syntax"        name="syntax"       type="textarea" value={form.syntax}       onChange={upd} />
          <Field label="Example"       name="example"      type="textarea" value={form.example}      onChange={upd} />
          <Field label="Notes"         name="notes"        type="textarea" value={form.notes}        onChange={upd} className="span-full" />
        </div>
        <div className="btn-row">
          <button className="btn-primary" onClick={() => onSave(form)}>💾 Save Changes</button>
          <button className="btn-ghost"   onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function CssFlexboxAdmin() {
  const { toast } = useToast();
  const [tab, setTab]     = useState('view');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [editing, setEditing] = useState(null);
  const [entries, setEntries] = useState([empty()]);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    if (tab !== 'view') return;
    const controller = new AbortController();
    fetch(`${BASE}/css_flexbox`, { signal: controller.signal })
      .then(r => r.json())
      .then(d => {
        const normalized = (Array.isArray(d) ? d : []).map(normalizeCssFlexbox);
        setItems(normalized);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') setLoading(false);
      });
    return () => controller.abort();
  }, [tab]);

  const filtered = items.filter(it => it.property?.toLowerCase().includes(search.toLowerCase()));

  const handleAdd = async e => {
    e.preventDefault(); setSaving(true);
    try {
      for (const entry of entries) {
        const res = await fetch(`${BASE}/admin/css-flexbox`, {
          method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(entry),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      }
      toast.success('Saved!', `${entries.length} entry(ies) added`);
      setEntries([empty()]);
    } catch (err) { toast.error('Error', err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this property?")) return;
    try {
      const res = await fetch(`${BASE}/admin/css-flexbox/${id}`, { method: 'DELETE', headers: getAdminHeaders() });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete');
      setItems(p => p.filter(t => t._id !== id));
      toast.success('Deleted', 'Property removed successfully.');
    } catch (err) {
      toast.error('Error', err.message);
    }
  };

  const upd    = (i, f, v) => setEntries(p => p.map((e, idx) => idx === i ? { ...e, [f]: v } : e));
  const addRow = () => setEntries(p => [...p, empty()]);
  const remRow = i => setEntries(p => p.filter((_, idx) => idx !== i));

  return (
    <>
      <div className="admin-page-header">
        <h1>CSS Flexbox</h1>
        <p>Browse, edit, and add CSS Flexbox property entries.</p>
      </div>

      <div className="admin-tabs">
        <button className={`admin-tab${tab === 'view' ? ' active' : ''}`} onClick={() => { setLoading(true); setTab('view'); }}>📖 View & Edit</button>
        <button className={`admin-tab${tab === 'add'  ? ' active' : ''}`} onClick={() => setTab('add')}>➕ Add New</button>
      </div>

      {tab === 'view' && (
        <section className="flexbox-reference" style={{ margin: 0, padding: 0 }}>
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="Search properties (e.g., justify-content)" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>

          {loading ? (
            <p>Loading Flexbox properties...</p>
          ) : filtered.length > 0 ? (
            <div className="properties-container">
              {filtered.map((item, index) => (
                <div key={index} className="property-card" style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '8px' }}>
                    <button className="btn-edit" style={{ padding: '4px 8px', fontSize: '12px', background: 'var(--accent)', color: 'black', border: 'none', borderRadius: '4px', cursor: 'pointer' }} onClick={() => setEditing(item)}>✏️</button>
                    <button className="btn-danger" style={{ padding: '4px 8px', fontSize: '12px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }} onClick={() => handleDelete(item._id)}>🗑️</button>
                  </div>

                  <h2 className="property-title" style={{ paddingRight: '60px' }}>{item.property || "Untitled"}</h2>
                  <p className="property-description">{item.description}</p>
                  
                  {item.syntax && (
                    <div className="property-section syntax-section">
                      <h3>Syntax</h3>
                      <code>{item.syntax}</code>
                    </div>
                  )}

                  {item.defaultValue && (
                    <div className="property-section default-value-section">
                      <h3>Default Value</h3>
                      <p><code>{item.defaultValue}</code></p>
                    </div>
                  )}

                  {item.example && (
                    <div className="property-section example-section">
                      <h3>Example</h3>
                      <pre><code>{item.example}</code></pre>
                    </div>
                  )}

                  {item.notes && (
                    <div className="property-section notes-section">
                      <h3>Notes</h3>
                      <p>{item.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p>No matching properties found.</p>
          )}
        </section>
      )}

      {tab === 'add' && (
        <form onSubmit={handleAdd}>
          {entries.map((entry, i) => (
            <div key={i} className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="admin-card-title" style={{ margin: 0 }}>Property #{i + 1}</div>
                {entries.length > 1 && <button type="button" className="btn-danger" onClick={() => remRow(i)}>✕</button>}
              </div>
              <div className="form-grid">
                <Field label="Property"      name="property"     value={entry.property}     onChange={e => upd(i, 'property',     e.target.value)} placeholder="e.g. justify-content" />
                <Field label="Default Value" name="defaultValue" value={entry.defaultValue} onChange={e => upd(i, 'defaultValue', e.target.value)} placeholder="e.g. flex-start" />
                <Field label="Description"   name="description"  type="textarea" value={entry.description}  onChange={e => upd(i, 'description',  e.target.value)} className="span-full" />
                <Field label="Syntax"        name="syntax"       type="textarea" value={entry.syntax}       onChange={e => upd(i, 'syntax',       e.target.value)} />
                <Field label="Example"       name="example"      type="textarea" value={entry.example}      onChange={e => upd(i, 'example',      e.target.value)} />
                <Field label="Notes"         name="notes"        type="textarea" value={entry.notes}        onChange={e => upd(i, 'notes',        e.target.value)} className="span-full" />
              </div>
            </div>
          ))}
          <button type="button" className="add-item-btn" style={{ marginBottom: 24 }} onClick={addRow}>+ Add Another Property</button>
          <div className="btn-row">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? '⏳ Saving…' : '💾 Save to Database'}</button>
          </div>
        </form>
      )}

      {editing && (
        <EditModal entry={editing} onClose={() => setEditing(null)}
          onSave={async updated => {
            try {
              const res = await fetch(`${BASE}/admin/css-flexbox`, {
                method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(updated),
              });
              if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Server error'); }
              setItems(p => p.map(it => it._id === updated._id ? updated : it)); 
              setEditing(null); 
              toast.success('Updated!', 'Entry saved.'); 
            } catch (err) { toast.error('Error', err.message); }
          }}
        />
      )}
    </>
  );
}
