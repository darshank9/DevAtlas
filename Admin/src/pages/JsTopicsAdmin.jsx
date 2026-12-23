import { useState, useEffect } from 'react';
import { useToast } from '../context/useToast';
import { API_BASE_URL, getAdminHeaders } from '../config/api';
import '../styling/DocPage.css';

const BASE = API_BASE_URL;

const JS_SLUGS = [
  { value: 'fundamentals', label: '⚡ Fundamentals' },
  { value: 'control-flow', label: '🔀 Control Flow' },
  { value: 'functions',    label: '🔧 Functions' },
  { value: 'objects',      label: '📦 Objects & OOP' },
  { value: 'arrays',       label: '📚 Arrays' },
  { value: 'utilities',    label: '🛠️ Utilities' },
  { value: 'es6',          label: '✨ Modern ES6+' },
  { value: 'dom',          label: '🖥️ The DOM' },
  { value: 'async',        label: '⏳ Async Logic' },
  { value: 'storage',      label: '💾 Storage & JSON' },
  { value: 'modules',      label: '🧩 Modules' },
  { value: 'errors',       label: '🚨 Error Handling' },
];

const emptyItem = () => ({ id: '', keyword: '', name: '', human_readable_summary: '', technical_desc: '', syntax: '', code_example: '', pro_tip: '' });
const emptySection = () => ({ section_title: '', intro: '', items: [emptyItem()] });
const emptyCategoryMeta = () => ({ title: '', slug: '', description: '' });

/* ── Field component ── */
function Field({ label, name, value, onChange, type = 'text', placeholder = '', className = '', required = false }) {
  return (
    <div className={`form-field ${className}`}>
      <label>{label}{required && <span style={{ color: 'var(--danger)', marginLeft: 4 }}>*</span>}</label>
      {type === 'textarea'
        ? <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} />
        : <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required={required} />}
    </div>
  );
}

/* ── Edit Item Modal ── */
function EditItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({ ...item });
  const update = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ Edit Item — <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{item.keyword || item.name}</span></h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <Field label="ID"      name="id"      value={form.id}      onChange={update} placeholder="e.g. var-01" />
          <Field label="Keyword" name="keyword" value={form.keyword} onChange={update} placeholder="e.g. let" />
          <Field label="Name"    name="name"    value={form.name}    onChange={update} placeholder="e.g. Let Declaration" className="span-full" />
          <Field label="Human Readable Summary" name="human_readable_summary" type="textarea" value={form.human_readable_summary} onChange={update} className="span-full" />
          <Field label="Technical Description"  name="technical_desc"         type="textarea" value={form.technical_desc}         onChange={update} className="span-full" />
          <Field label="Syntax"       name="syntax"       type="textarea" value={form.syntax}       onChange={update} />
          <Field label="Code Example" name="code_example" type="textarea" value={form.code_example} onChange={update} />
          <Field label="Pro Tip"      name="pro_tip"      type="textarea" value={form.pro_tip}      onChange={update} className="span-full" />
        </div>
        <div className="btn-row">
          <button className="btn-primary" onClick={() => onSave(form)}>💾 Save Changes</button>
          <button className="btn-ghost"   onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function JsTopicsAdmin() {
  const { toast } = useToast();
  const [tab, setTab]   = useState('view');   // 'view' | 'add'
  const [slug, setSlug] = useState('fundamentals');
  const [data, setData] = useState(null);
  const [loadingView, setLoadingView] = useState(true);
  const [editingItem, setEditingItem] = useState(null); // { sectionIdx, itemIdx, item }

  // Add-form state
  const [categoryMeta, setCategoryMeta] = useState(emptyCategoryMeta());
  const [sections, setSections]         = useState([emptySection()]);
  const [saving, setSaving]             = useState(false);

  /* ── Fetch existing content ── */
  useEffect(() => {
    if (tab !== 'view') return;
    const controller = new AbortController();
    fetch(`${BASE}/js-topics/${slug}`, { signal: controller.signal })
      .then(r => r.ok ? r.json() : null)
      .then(d => { setData(d); setLoadingView(false); })
      .catch(err => {
        if (err.name !== 'AbortError') setLoadingView(false);
      });
    return () => controller.abort();
  }, [slug, tab]);

  /* ── Save edited item back to DB ── */
  const handleSaveEdit = async (updatedItem) => {
    if (!data || !editingItem) return;
    const newData = JSON.parse(JSON.stringify(data));
    newData.sections[editingItem.sectionIdx].items[editingItem.itemIdx] = updatedItem;
    try {
      // Push the whole updated section back
      const section = newData.sections[editingItem.sectionIdx];
      const res = await fetch(`${BASE}/admin/js-topics/${slug}`, {
        method: 'POST',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ category_meta: newData.category_meta, section }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      setData(newData);
      setEditingItem(null);
      toast.success('Updated!', 'Item saved successfully.');
    } catch (err) { toast.error('Error', err.message); }
  };

  const handleDeleteItem = async (si, ii) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    if (!data) return;
    const newData = JSON.parse(JSON.stringify(data));
    newData.sections[si].items.splice(ii, 1);
    try {
      const section = newData.sections[si];
      const res = await fetch(`${BASE}/admin/js-topics/${slug}`, {
        method: 'POST',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ category_meta: newData.category_meta, section }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      setData(newData);
      toast.success('Deleted', 'Item removed successfully.');
    } catch (err) { toast.error('Error', err.message); }
  };

  /* ── Add new sections ── */
  const handleAdd = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      for (const section of sections) {
        const res = await fetch(`${BASE}/admin/js-topics/${slug}`, {
          method: 'POST',
          headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ category_meta: categoryMeta, section }),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      }
      toast.success('Saved!', `${sections.length} section(s) added to "${slug}"`);
      setSections([emptySection()]);
      setCategoryMeta(emptyCategoryMeta());
    } catch (err) { toast.error('Error', err.message); }
    finally { setSaving(false); }
  };

  // Helpers for add-form
  const updateMeta    = e => setCategoryMeta(p => ({ ...p, [e.target.name]: e.target.value }));
  const updateSection = (si, f, v) => setSections(p => p.map((s, i) => i === si ? { ...s, [f]: v } : s));
  const updateItem    = (si, ii, f, v) => setSections(p => p.map((s, i) => i !== si ? s : { ...s, items: s.items.map((it, j) => j === ii ? { ...it, [f]: v } : it) }));
  const addSection    = () => setSections(p => [...p, emptySection()]);
  const removeSection = si => setSections(p => p.filter((_, i) => i !== si));
  const addItem       = si => setSections(p => p.map((s, i) => i !== si ? s : { ...s, items: [...s.items, emptyItem()] }));
  const removeItem    = (si, ii) => setSections(p => p.map((s, i) => i !== si ? s : { ...s, items: s.items.filter((_, j) => j !== ii) }));

  return (
    <>
      <div className="admin-page-header">
        <h1>JavaScript Topics</h1>
        <p>View, edit, and add content to any JavaScript topic collection.</p>
      </div>

      {/* Topic Selector */}
      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="form-field" style={{ maxWidth: 320 }}>
          <label>Select Topic</label>
          <select value={slug} onChange={e => { setData(null); setLoadingView(true); setSlug(e.target.value); }}>
            {JS_SLUGS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={`admin-tab${tab === 'view' ? ' active' : ''}`} onClick={() => { setData(null); setLoadingView(true); setTab('view'); }}>📖 View & Edit</button>
        <button className={`admin-tab${tab === 'add'  ? ' active' : ''}`} onClick={() => setTab('add')}>➕ Add New Data</button>
      </div>

      {/* ── VIEW TAB ── */}
      {tab === 'view' && (
        <>
          {loadingView && <div className="state-loading">Loading content…</div>}
          {!loadingView && !data && <div className="state-empty">No data found for this topic yet. Switch to "Add New Data" to create it.</div>}
          {data && (
            <div style={{ animation: 'slideUpFade 0.35s ease' }}>
              <div className="admin-page-header" style={{ borderBottom: 'none', marginBottom: '1.5rem', paddingBottom: 0 }}>
                <h1 style={{ fontSize: '2.5rem' }}>{data.category_meta?.title}</h1>
                <p>{data.category_meta?.description}</p>
              </div>
              {data.sections?.map((section, si) => (
                <div key={si} className="doc-section">
                  <h2>{section.section_title}</h2>
                  {section.intro && <p className="section-intro">{section.intro}</p>}
                  {section.items?.map((item, ii) => (
                    <div key={ii} className="concept-card">
                      <div className="card-header">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          {item.keyword && <span className="keyword-badge">{item.keyword}</span>}
                          <h3>{item.name}</h3>
                        </div>
                        <div className="admin-card-actions">
                          <button className="btn-edit" onClick={() => setEditingItem({ sectionIdx: si, itemIdx: ii, item })}>✏️</button>
                          <button className="btn-danger" style={{ padding: '4px 8px', fontSize: '12px', marginLeft: '5px' }} onClick={() => handleDeleteItem(si, ii)}>🗑️</button>
                        </div>
                      </div>
                      <div className="card-body">
                        <p><strong>The Gist:</strong> {item.human_readable_summary}</p>
                        {item.code_example && (
                          <div className="code-block"><pre><code>{item.code_example}</code></pre></div>
                        )}
                        {item.pro_tip && (
                          <div className="pro-tip"><strong>💡 Pro Tip:</strong> {item.pro_tip}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── ADD TAB ── */}
      {tab === 'add' && (
        <form onSubmit={handleAdd}>
          <div className="admin-card">
            <div className="admin-card-title">Category Metadata</div>
            <div className="form-grid">
              <Field label="Title"       name="title"       value={categoryMeta.title}       onChange={updateMeta} placeholder="e.g. JavaScript Fundamentals" />
              <Field label="Slug"        name="slug"        value={categoryMeta.slug}        onChange={updateMeta} placeholder="e.g. fundamentals" />
              <Field label="Description" name="description" value={categoryMeta.description} onChange={updateMeta} placeholder="Short description" className="span-full" />
            </div>
          </div>

          {sections.map((sec, si) => (
            <div key={si} className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="admin-card-title" style={{ margin: 0 }}>Section {si + 1}</div>
                {sections.length > 1 && <button type="button" className="btn-danger" onClick={() => removeSection(si)}>✕ Remove</button>}
              </div>
              <div className="form-grid">
                <Field label="Section Title" name="section_title" value={sec.section_title} onChange={e => updateSection(si, 'section_title', e.target.value)} placeholder="e.g. Variables & Data Types" className="span-full" />
                <Field label="Intro" name="intro" type="textarea" value={sec.intro} onChange={e => updateSection(si, 'intro', e.target.value)} placeholder="Brief intro for this section..." className="span-full" />
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
              <div className="admin-card-title" style={{ fontSize: '0.9rem' }}>Items</div>

              {sec.items.map((item, ii) => (
                <div key={ii} className="item-builder">
                  <div className="item-builder-header">
                    <span className="item-number">ITEM #{ii + 1}</span>
                    {sec.items.length > 1 && <button type="button" className="btn-danger" onClick={() => removeItem(si, ii)}>✕</button>}
                  </div>
                  <div className="form-grid">
                    <Field label="ID"      name="id"      value={item.id}      onChange={e => updateItem(si, ii, 'id',      e.target.value)} placeholder="e.g. var-01" />
                    <Field label="Keyword" name="keyword" value={item.keyword} onChange={e => updateItem(si, ii, 'keyword', e.target.value)} placeholder="e.g. let" />
                    <Field label="Name"    name="name"    value={item.name}    onChange={e => updateItem(si, ii, 'name',    e.target.value)} placeholder="e.g. Let Declaration" className="span-full" />
                    <Field label="Human Readable Summary" name="human_readable_summary" type="textarea" value={item.human_readable_summary} onChange={e => updateItem(si, ii, 'human_readable_summary', e.target.value)} className="span-full" />
                    <Field label="Technical Description"  name="technical_desc"         type="textarea" value={item.technical_desc}         onChange={e => updateItem(si, ii, 'technical_desc',         e.target.value)} className="span-full" />
                    <Field label="Syntax"       name="syntax"       type="textarea" value={item.syntax}       onChange={e => updateItem(si, ii, 'syntax',       e.target.value)} />
                    <Field label="Code Example" name="code_example" type="textarea" value={item.code_example} onChange={e => updateItem(si, ii, 'code_example', e.target.value)} />
                    <Field label="Pro Tip"      name="pro_tip"      type="textarea" value={item.pro_tip}      onChange={e => updateItem(si, ii, 'pro_tip',      e.target.value)} className="span-full" />
                  </div>
                </div>
              ))}
              <button type="button" className="add-item-btn" onClick={() => addItem(si)}>+ Add Item</button>
            </div>
          ))}

          <button type="button" className="add-item-btn" style={{ marginBottom: 24 }} onClick={addSection}>+ Add Section</button>
          <div className="btn-row">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? '⏳ Saving…' : '💾 Save to Database'}</button>
          </div>
        </form>
      )}

      {/* ── EDIT MODAL ── */}
      {editingItem && (
        <EditItemModal
          item={editingItem.item}
          onSave={handleSaveEdit}
          onClose={() => setEditingItem(null)}
        />
      )}

      <style>{`@keyframes slideUpFade { from { opacity:0; transform:translateY(14px);} to { opacity:1; transform:translateY(0);} }`}</style>
    </>
  );
}
