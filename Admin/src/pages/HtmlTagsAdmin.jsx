import { useState, useEffect } from 'react';
import { useToast } from '../context/useToast';
import { API_BASE_URL, getAdminHeaders } from '../config/api';
import { normalizeHtmlTag } from '../utils/adminHelpers';
import '../styling/html.css';

const BASE = API_BASE_URL;
const CATEGORIES = ['Document structure','Text content','Inline text','Image & multimedia','Table content','Forms','Interactive elements','Scripting','Other'];
const empty = () => ({ tag: '', category: CATEGORIES[0], description: '', attributes: '', example: '' });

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

function EditModal({ tag, onSave, onClose }) {
  const [form, setForm] = useState({ ...tag });
  const upd = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ Edit Tag — <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{tag.tag}</span></h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <Field label="Tag"         name="tag"         value={form.tag}         onChange={upd} placeholder="e.g. <div>" />
          <div className="form-field">
            <label>Category</label>
            <select value={form.category} name="category" onChange={upd}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Field label="Description" name="description" type="textarea" value={form.description} onChange={upd} className="span-full" />
          <Field label="Attributes"  name="attributes"  value={form.attributes}  onChange={upd} className="span-full" placeholder="e.g. class, id, style" />
          <Field label="Example"     name="example"     type="textarea" value={form.example}     onChange={upd} className="span-full" placeholder="<div class='box'>Content</div>" />
        </div>
        <div className="btn-row">
          <button className="btn-primary" onClick={() => onSave(form)}>💾 Save Changes</button>
          <button className="btn-ghost"   onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function HtmlTagsAdmin() {
  const { toast } = useToast();
  const [tab, setTab]     = useState('view');
  const [tags, setTags]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm]   = useState('');
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedTagId, setExpandedTagId] = useState(null);
  const [editingTag, setEditingTag] = useState(null);
  const [entries, setEntries] = useState([empty()]);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    if (tab !== 'view') return;
    const controller = new AbortController();
    fetch(`${BASE}/html-tags`, { signal: controller.signal })
      .then(r => r.json())
      .then(d => {
        const normalized = (Array.isArray(d) ? d : []).map(normalizeHtmlTag);
        setTags(normalized);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') setLoading(false);
      });
    return () => controller.abort();
  }, [tab]);

  const categories = ["All", ...new Set(tags.map(item => item.category))];

  const filteredTags = tags.filter(t => {
    const matchesSearch = 
      t.tag?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedTags = filteredTags.reduce((acc, tag) => {
    const cat = tag.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(tag);
    return acc;
  }, {});

  const handleAdd = async e => {
    e.preventDefault(); setSaving(true);
    try {
      for (const entry of entries) {
        const res = await fetch(`${BASE}/admin/html-tags`, {
          method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(entry),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      }
      toast.success('Saved!', `${entries.length} tag(s) added`);
      setEntries([empty()]);
    } catch (err) { toast.error('Error', err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this tag?")) return;
    try {
      const res = await fetch(`${BASE}/admin/html-tags/${id}`, { method: 'DELETE', headers: getAdminHeaders() });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete');
      setTags(p => p.filter(t => t._id !== id));
      toast.success('Deleted', 'Tag removed successfully.');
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
        <h1>HTML Tags</h1>
        <p>Browse, edit, and add HTML tag reference entries.</p>
      </div>

      <div className="admin-tabs">
        <button className={`admin-tab${tab === 'view' ? ' active' : ''}`} onClick={() => { setLoading(true); setTab('view'); }}>📖 View & Edit</button>
        <button className={`admin-tab${tab === 'add'  ? ' active' : ''}`} onClick={() => setTab('add')}>➕ Add New Tags</button>
      </div>

      {tab === 'view' && (
        <div className="responsive-guide" style={{ padding: 0, marginTop: '20px' }}>
          {loading ? (
            <div className="loading-spinner"></div>
          ) : (
            <section className="topics-section" style={{ maxWidth: '100%' }}>
              <div className="controls-container">
                <div className="search-box">
                  <input
                    type="text"
                    placeholder="Search tags or descriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <i className="search-icon">🔍</i>
                </div>

                <div className="category-filter">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    {categories.map((category, index) => (
                      <option key={index} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="results-count">
                Showing {filteredTags.length} of {tags.length} tags
              </div>

              <div className="reference-table-container">
                {Object.keys(groupedTags).map((category) => (
                  <div key={category} className="category-group-section">
                    <h2 className="category-group-title">
                      <span className={`category-badge ${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}>
                        {category} Tags
                      </span>
                    </h2>
                    <div className="accordion">
                      {groupedTags[category].map((tag) => {
                        const isExpanded = expandedTagId === tag._id;
                        return (
                          <div key={tag._id} className={`accordion-item ${isExpanded ? "expanded" : ""}`}>
                            <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
                              <button
                                className="accordion-header"
                                style={{ flex: 1 }}
                                onClick={() => setExpandedTagId(isExpanded ? null : tag._id)}
                              >
                                <code className="html-tag-code">{tag.tag}</code>
                                <span className="toggle-icon">{isExpanded ? "−" : "+"}</span>
                              </button>
                              <div style={{ padding: '0 15px', display: 'flex', gap: '8px' }}>
                                <button className="btn-edit" onClick={() => setEditingTag(tag)}>✏️</button>
                                <button className="btn-danger" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => handleDelete(tag._id)}>🗑️</button>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="accordion-body">
                                <p className="prop-description">{tag.description}</p>

                                {tag.attributes && (
                                  <div className="syntax-block">
                                    <h3>Attributes</h3>
                                    <div className="attributes-list">
                                      {tag.attributes.split(',').map((attr, i) => (
                                        <span key={i} className="attr-pill">{attr.trim()}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="example-block">
                                  <h3>Example</h3>
                                  <pre className="code-snippet">
                                    <code>{tag.example || tag.tag}</code>
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {tab === 'add' && (
        <form onSubmit={handleAdd}>
          {entries.map((entry, i) => (
            <div key={i} className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="admin-card-title" style={{ margin: 0 }}>Tag #{i + 1}</div>
                {entries.length > 1 && <button type="button" className="btn-danger" onClick={() => remRow(i)}>✕ Remove</button>}
              </div>
              <div className="form-grid">
                <Field label="HTML Tag" name="tag" value={entry.tag} onChange={e => upd(i, 'tag', e.target.value)} placeholder="e.g. <div>" />
                <div className="form-field">
                  <label>Category</label>
                  <select value={entry.category} onChange={e => upd(i, 'category', e.target.value)}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <Field label="Description" name="description" type="textarea" value={entry.description} onChange={e => upd(i, 'description', e.target.value)} className="span-full" />
                <Field label="Attributes"  name="attributes"  value={entry.attributes}  onChange={e => upd(i, 'attributes',  e.target.value)} className="span-full" placeholder="e.g. class, id, href" />
                <Field label="Example"     name="example"     type="textarea" value={entry.example}     onChange={e => upd(i, 'example',     e.target.value)} className="span-full" placeholder="<div class='box'>Content</div>" />
              </div>
            </div>
          ))}
          <button type="button" className="add-item-btn" style={{ marginBottom: 24 }} onClick={addRow}>+ Add Another Tag</button>
          <div className="btn-row">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? '⏳ Saving…' : '💾 Save to Database'}</button>
          </div>
        </form>
      )}

      {editingTag && (
        <EditModal tag={editingTag} onClose={() => setEditingTag(null)}
          onSave={async updated => {
            try {
              const res = await fetch(`${BASE}/admin/html-tags`, {
                method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(updated),
              });
              if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Server error'); }
              setTags(p => p.map(t => t._id === updated._id ? updated : t));
              setEditingTag(null);
              toast.success('Updated!', 'Tag saved.');
            } catch (err) { toast.error('Error', err.message); }
          }}
        />
      )}
    </>
  );
}
