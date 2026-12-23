import { useState, useEffect } from 'react';
import { useToast } from '../context/useToast';
import { API_BASE_URL, getAdminHeaders } from '../config/api';
import '../styling/DocPage.css';

const BASE = API_BASE_URL;

const HTTP_SLUGS = [
  { value: 'intro',        label: '📖 Introduction' },
  { value: 'methods',      label: '📡 Methods' },
  { value: 'status-codes', label: '🚦 Status Codes' },
  { value: 'headers',      label: '📨 Headers' },
];

const emptyItem = () => ({ id: '', keyword: '', name: '', human_readable_summary: '', technical_desc: '', syntax: '', code_example: '', pro_tip: '', image_url: '' });
const emptySection = () => ({ section_title: '', intro: '', items: [emptyItem()] });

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

function EditItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({ ...item });
  const upd = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ Edit Item — <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{item.keyword || item.name}</span></h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <Field label="ID"      name="id"      value={form.id}      onChange={upd} placeholder="e.g. get-01" />
          <Field label="Keyword" name="keyword" value={form.keyword} onChange={upd} placeholder="e.g. GET" />
          <Field label="Name"    name="name"    value={form.name}    onChange={upd} placeholder="e.g. GET Method" className="span-full" />
          <Field label="Human Readable Summary" name="human_readable_summary" type="textarea" value={form.human_readable_summary} onChange={upd} className="span-full" />
          <Field label="Technical Description"  name="technical_desc"         type="textarea" value={form.technical_desc}         onChange={upd} className="span-full" />
          <Field label="Syntax"       name="syntax"       type="textarea" value={form.syntax}       onChange={upd} />
          <Field label="Code Example" name="code_example" type="textarea" value={form.code_example} onChange={upd} />
          <Field label="Pro Tip"      name="pro_tip"      type="textarea" value={form.pro_tip}      onChange={upd} className="span-full" />
          <Field label="Image URL"    name="image_url"    value={form.image_url}    onChange={upd} placeholder="https://..." className="span-full" />
        </div>
        <div className="btn-row">
          <button className="btn-primary" onClick={() => onSave(form)}>💾 Save Changes</button>
          <button className="btn-ghost"   onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function HttpTopicsAdmin() {
  const { toast } = useToast();
  const [tab, setTab]   = useState('view');
  const [slug, setSlug] = useState('intro');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [catMeta, setCatMeta] = useState({ title: '', slug: '', description: '' });
  const [sections, setSections] = useState([emptySection()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tab !== 'view') return;
    const controller = new AbortController();
    fetch(`${BASE}/http-topics/${slug}`, { signal: controller.signal })
      .then(r => r.ok ? r.json() : null)
      .then(d => { setData(d); setLoading(false); })
      .catch(err => {
        if (err.name !== 'AbortError') setLoading(false);
      });
    return () => controller.abort();
  }, [slug, tab]);

  const handleSaveEdit = async (updatedItem) => {
    if (!data || !editingItem) return;
    const nd = JSON.parse(JSON.stringify(data));
    nd.sections[editingItem.sectionIdx].items[editingItem.itemIdx] = updatedItem;
    try {
      const section = nd.sections[editingItem.sectionIdx];
      const res = await fetch(`${BASE}/admin/http-topics/${slug}`, {
        method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ category_meta: nd.category_meta, section }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      setData(nd); setEditingItem(null);
      toast.success('Updated!', 'Item saved successfully.');
    } catch (err) { toast.error('Error', err.message); }
  };

  const handleDeleteItem = async (si, ii) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    if (!data) return;
    const nd = JSON.parse(JSON.stringify(data));
    nd.sections[si].items.splice(ii, 1);
    try {
      const section = nd.sections[si];
      const res = await fetch(`${BASE}/admin/http-topics/${slug}`, {
        method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ category_meta: nd.category_meta, section }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      setData(nd);
      toast.success('Deleted', 'Item removed successfully.');
    } catch (err) { toast.error('Error', err.message); }
  };

  const handleAdd = async e => {
    e.preventDefault(); setSaving(true);
    try {
      for (const section of sections) {
        const res = await fetch(`${BASE}/admin/http-topics/${slug}`, {
          method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ category_meta: catMeta, section }),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      }
      toast.success('Saved!', `${sections.length} section(s) added`);
      setSections([emptySection()]); setCatMeta({ title: '', slug: '', description: '' });
    } catch (err) { toast.error('Error', err.message); }
    finally { setSaving(false); }
  };

  const updMeta    = e => setCatMeta(p => ({ ...p, [e.target.name]: e.target.value }));
  const updSection = (si, f, v) => setSections(p => p.map((s, i) => i === si ? { ...s, [f]: v } : s));
  const updItem    = (si, ii, f, v) => setSections(p => p.map((s, i) => i !== si ? s : { ...s, items: s.items.map((it, j) => j === ii ? { ...it, [f]: v } : it) }));
  const addSection = () => setSections(p => [...p, emptySection()]);
  const remSection = si => setSections(p => p.filter((_, i) => i !== si));
  const addItem    = si => setSections(p => p.map((s, i) => i !== si ? s : { ...s, items: [...s.items, emptyItem()] }));
  const remItem    = (si, ii) => setSections(p => p.map((s, i) => i !== si ? s : { ...s, items: s.items.filter((_, j) => j !== ii) }));

  return (
    <>
      <div className="admin-page-header">
        <h1>HTTP Topics</h1>
        <p>View, edit, and add content to any HTTP topic collection.</p>
      </div>

      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="form-field" style={{ maxWidth: 320 }}>
          <label>Select Topic</label>
          <select value={slug} onChange={e => { setData(null); setLoading(true); setSlug(e.target.value); }}>
            {HTTP_SLUGS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="admin-tabs">
        <button className={`admin-tab${tab === 'view' ? ' active' : ''}`} onClick={() => { setData(null); setLoading(true); setTab('view'); }}>📖 View & Edit</button>
        <button className={`admin-tab${tab === 'add'  ? ' active' : ''}`} onClick={() => setTab('add')}>➕ Add New Data</button>
      </div>

      {tab === 'view' && (
        <>
          {loading && <div className="state-loading">Loading content…</div>}
          {!loading && !data && <div className="state-empty">No data found. Switch to "Add New Data" to create it.</div>}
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
                        {item.image_url && <img src={item.image_url} alt={item.name} style={{ borderRadius: 8, margin: '12px 0', maxHeight: 200 }} />}
                        {item.code_example && <div className="code-block"><pre><code>{item.code_example}</code></pre></div>}
                        {item.pro_tip && <div className="pro-tip"><strong>💡 Pro Tip:</strong> {item.pro_tip}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'add' && (
        <form onSubmit={handleAdd}>
          <div className="admin-card">
            <div className="admin-card-title">Category Metadata</div>
            <div className="form-grid">
              <Field label="Title"       name="title"       value={catMeta.title}       onChange={updMeta} placeholder="e.g. HTTP Methods" />
              <Field label="Slug"        name="slug"        value={catMeta.slug}        onChange={updMeta} placeholder="e.g. methods" />
              <Field label="Description" name="description" value={catMeta.description} onChange={updMeta} className="span-full" />
            </div>
          </div>
          {sections.map((sec, si) => (
            <div key={si} className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="admin-card-title" style={{ margin: 0 }}>Section {si + 1}</div>
                {sections.length > 1 && <button type="button" className="btn-danger" onClick={() => remSection(si)}>✕ Remove</button>}
              </div>
              <div className="form-grid">
                <Field label="Section Title" name="section_title" value={sec.section_title} onChange={e => updSection(si, 'section_title', e.target.value)} className="span-full" />
                <Field label="Intro"         name="intro"         type="textarea" value={sec.intro} onChange={e => updSection(si, 'intro', e.target.value)} className="span-full" />
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
              {sec.items.map((item, ii) => (
                <div key={ii} className="item-builder">
                  <div className="item-builder-header">
                    <span className="item-number">ITEM #{ii + 1}</span>
                    {sec.items.length > 1 && <button type="button" className="btn-danger" onClick={() => remItem(si, ii)}>✕</button>}
                  </div>
                  <div className="form-grid">
                    <Field label="ID"      name="id"      value={item.id}      onChange={e => updItem(si, ii, 'id',      e.target.value)} />
                    <Field label="Keyword" name="keyword" value={item.keyword} onChange={e => updItem(si, ii, 'keyword', e.target.value)} />
                    <Field label="Name"    name="name"    value={item.name}    onChange={e => updItem(si, ii, 'name',    e.target.value)} className="span-full" />
                    <Field label="Human Readable Summary" name="human_readable_summary" type="textarea" value={item.human_readable_summary} onChange={e => updItem(si, ii, 'human_readable_summary', e.target.value)} className="span-full" />
                    <Field label="Technical Description"  name="technical_desc"         type="textarea" value={item.technical_desc}         onChange={e => updItem(si, ii, 'technical_desc',         e.target.value)} className="span-full" />
                    <Field label="Syntax"       name="syntax"       type="textarea" value={item.syntax}       onChange={e => updItem(si, ii, 'syntax',       e.target.value)} />
                    <Field label="Code Example" name="code_example" type="textarea" value={item.code_example} onChange={e => updItem(si, ii, 'code_example', e.target.value)} />
                    <Field label="Pro Tip"      name="pro_tip"      type="textarea" value={item.pro_tip}      onChange={e => updItem(si, ii, 'pro_tip',      e.target.value)} className="span-full" />
                    <Field label="Image URL"    name="image_url"    value={item.image_url}    onChange={e => updItem(si, ii, 'image_url',    e.target.value)} className="span-full" placeholder="https://..." />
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

      {editingItem && <EditItemModal item={editingItem.item} onSave={handleSaveEdit} onClose={() => setEditingItem(null)} />}
      <style>{`@keyframes slideUpFade { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </>
  );
}
