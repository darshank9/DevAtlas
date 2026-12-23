import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../context/useToast';
import { API_BASE_URL, getAdminHeaders } from '../config/api';
import '../styling/WebAPIs.css';

const BASE = API_BASE_URL;
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

const emptyContent = () => ({ heading: '', body: '' });
const emptySection = () => ({ id: '', title: '', summary: '', difficulty: 'Beginner', estimatedReadingTime: '', content: [emptyContent()] });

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

function EditModal({ section, onSave, onClose }) {
  const [form, setForm] = useState(JSON.parse(JSON.stringify(section)));

  const upd = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const updContent = (ci, f, v) => setForm(p => ({ ...p, content: p.content.map((c, j) => j === ci ? { ...c, [f]: v } : c) }));
  const addContent = () => setForm(p => ({ ...p, content: [...p.content, emptyContent()] }));
  const remContent = ci => setForm(p => ({ ...p, content: p.content.filter((_, j) => j !== ci) }));

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 10000 }}>
      <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxHeight: '90vh', overflowY: 'auto', width: '800px', maxWidth: '90vw' }}>
        <div className="modal-header">
          <h2>✏️ Edit Section — <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{form.id}</span></h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <Field label="ID"    name="id"    value={form.id}    onChange={upd} placeholder="e.g. fetch-api" />
          <Field label="Title" name="title" value={form.title} onChange={upd} placeholder="e.g. Fetch API" />
          <Field label="Summary" name="summary" type="textarea" value={form.summary} onChange={upd} className="span-full" />
          <div className="form-field">
            <label>Difficulty</label>
            <select name="difficulty" value={form.difficulty || 'Beginner'} onChange={upd}>
              {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <Field label="Est. Reading Time (mins)" name="estimatedReadingTime" type="number" value={form.estimatedReadingTime} onChange={upd} placeholder="5" />
        </div>
        
        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
        <h3 style={{ fontSize: '1.2rem', marginBottom: '15px' }}>Content Blocks</h3>
        
        {Array.isArray(form.content) && form.content.map((block, ci) => (
          <div key={ci} className="item-builder" style={{ marginBottom: '15px', padding: '15px', background: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <div className="item-builder-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span className="item-number" style={{ fontWeight: 'bold' }}>BLOCK #{ci + 1}</span>
              {form.content.length > 1 && <button type="button" className="btn-danger" style={{ padding: '4px 8px' }} onClick={() => remContent(ci)}>✕</button>}
            </div>
            <div className="form-grid full">
              <Field label="Heading" name="heading" value={block.heading || block.title || ''} onChange={e => updContent(ci, block.title !== undefined ? 'title' : 'heading', e.target.value)} placeholder="e.g. Making a Request" />
              <Field label="Body / Code" name="body" type="textarea" value={block.body || block.content || ''} onChange={e => updContent(ci, block.content !== undefined ? 'content' : 'body', e.target.value)} placeholder="Content, code, or explanation…" />
            </div>
          </div>
        ))}
        <button type="button" className="add-item-btn" onClick={addContent} style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px dashed var(--border)', color: 'var(--text)', cursor: 'pointer', borderRadius: '4px', marginBottom: '20px' }}>+ Add Content Block</button>

        <div className="btn-row">
          <button className="btn-primary" onClick={() => onSave(form)}>💾 Save Changes</button>
          <button className="btn-ghost"   onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

const simplify = (text) => {
  if (!text) return "";
  return typeof text === 'string' ? text.split(".")[0] : "";
};

export default function WebApisAdmin() {
  const { toast } = useToast();
  const [tab, setTab]     = useState('view');
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState([emptySection()]);
  const [saving, setSaving]     = useState(false);

  // Layout state
  const [activeSection, setActiveSection] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);
  const [step, setStep] = useState(0);

  // Edit state
  const [editingSection, setEditingSection] = useState(null);

  const applyFetchedData = useCallback((d) => {
    setData(d);
    if (d && d.content && d.content.length > 0) {
      const firstSection = d.content[0];
      setActiveSection(firstSection);
      setActiveTopic(Array.isArray(firstSection.content) ? firstSection.content[0] : null);
    } else {
      setActiveSection(null);
      setActiveTopic(null);
    }
    setLoading(false);
  }, []);

  const fetchData = useCallback(() => {
    setLoading(true);
    fetch(`${BASE}/webapis`)
      .then(r => r.ok ? r.json() : null)
      .then(applyFetchedData)
      .catch(() => setLoading(false));
  }, [applyFetchedData]);

  useEffect(() => {
    if (tab !== 'view') return;
    const controller = new AbortController();
    fetch(`${BASE}/webapis`, { signal: controller.signal })
      .then(r => r.ok ? r.json() : null)
      .then(applyFetchedData)
      .catch(err => {
        if (err.name !== 'AbortError') setLoading(false);
      });
    return () => controller.abort();
  }, [tab, applyFetchedData]);

  const handleAdd = async e => {
    e.preventDefault(); setSaving(true);
    try {
      for (const section of sections) {
        const payload = { ...section, estimatedReadingTime: Number(section.estimatedReadingTime) || 0 };
        const res = await fetch(`${BASE}/admin/webapis`, {
          method: 'POST', headers: getAdminHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed');
      }
      toast.success('Saved!', `${sections.length} section(s) added`);
      setSections([emptySection()]);
    } catch (err) { toast.error('Error', err.message); }
    finally { setSaving(false); }
  };

  const handleEditSave = async updatedSection => {
    try {
      if (!data) return;

      const updatedContent = data.content.map(sec =>
        (sec.id && sec.id === updatedSection.id) || (sec._id && sec._id === updatedSection._id)
          ? updatedSection
          : sec
      );

      const res = await fetch(`${BASE}/admin/webapis`, {
        method: 'PUT',
        headers: getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ content: updatedContent }),
      });

      if (!res.ok) throw new Error((await res.json()).error || 'Failed to update');

      toast.success('Updated!', 'Section updated successfully.');
      setEditingSection(null);
      fetchData();
    } catch (err) {
      toast.error('Error', err.message);
    }
  };

  const handleDeleteSection = async (sectionId) => {
    if (!window.confirm("Are you sure you want to delete this entire section?")) return;
    try {
      const res = await fetch(`${BASE}/admin/webapis/${encodeURIComponent(sectionId)}`, {
        method: 'DELETE',
        headers: getAdminHeaders(),
      });

      if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete');

      toast.success('Deleted', 'Section removed.');
      fetchData();
    } catch (err) {
      toast.error('Error', err.message);
    }
  };

  const updSection  = (si, f, v) => setSections(p => p.map((s, i) => i === si ? { ...s, [f]: v } : s));
  const updContent  = (si, ci, f, v) => setSections(p => p.map((s, i) => i !== si ? s : { ...s, content: s.content.map((c, j) => j === ci ? { ...c, [f]: v } : c) }));
  const addSection  = () => setSections(p => [...p, emptySection()]);
  const remSection  = si => setSections(p => p.filter((_, i) => i !== si));
  const addContent  = si => setSections(p => p.map((s, i) => i !== si ? s : { ...s, content: [...s.content, emptyContent()] }));
  const remContent  = (si, ci) => setSections(p => p.map((s, i) => i !== si ? s : { ...s, content: s.content.filter((_, j) => j !== ci) }));

  const steps = activeTopic
    ? [
        { title: "🧠 What is it?",    content: simplify(activeTopic.content || activeTopic.body) },
        { title: "⚡ Why it matters", content: "This concept is widely used in real-world applications for communication between frontend and backend." },
        { title: "💻 Example",        content: activeTopic.example || "No example available", code: true },
        { title: "🎯 Real Use",       content: "Used in apps like Instagram, dashboards, e-commerce, and APIs." },
      ]
    : [];

  return (
    <>
      <div className="admin-page-header">
        <h1>Web APIs</h1>
        <p>Browse existing Web API sections and add new content blocks.</p>
      </div>

      <div className="admin-tabs">
        <button className={`admin-tab${tab === 'view' ? ' active' : ''}`} onClick={() => { setLoading(true); setTab('view'); }}>📖 View Content</button>
        <button className={`admin-tab${tab === 'add'  ? ' active' : ''}`} onClick={() => setTab('add')}>➕ Add New Section</button>
      </div>

      {tab === 'view' && (
        <div className="webapis-page" style={{ height: '70vh', minHeight: '600px', marginTop: '20px', position: 'relative' }}>
          {loading && !data && <div style={{ padding: 40, color: '#8b949e' }}>Loading Web APIs…</div>}
          
          {!loading && data && activeSection && (
            <>
              {/* SIDEBAR */}
              <aside className="webapis-sidebar">
                {data.content.map((sec, i) => (
                  <div key={i} style={{ position: 'relative', marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4>{sec.title}</h4>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '12px' }} onClick={() => setEditingSection(sec)}>✏️</button>
                        <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '12px' }} onClick={() => handleDeleteSection(sec.id || sec._id)}>🗑️</button>
                      </div>
                    </div>
                    {Array.isArray(sec.content) ? (
                      sec.content.map((topic, j) => (
                        <p
                          key={j}
                          className={activeTopic?.title === (topic.title || topic.heading) ? "active" : ""}
                          onClick={() => { setActiveSection(sec); setActiveTopic(topic); setStep(0); }}
                        >
                          {topic.title || topic.heading}
                        </p>
                      ))
                    ) : (
                      <p
                        className={activeSection?.id === sec.id && !activeTopic ? "active" : ""}
                        onClick={() => { setActiveSection(sec); setActiveTopic(null); setStep(0); }}
                      >
                        {sec.title}
                      </p>
                    )}
                  </div>
                ))}
              </aside>

              {/* MAIN */}
              <main className="webapis-main" style={{ position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h1>{activeSection.title}</h1>
                  <button className="btn-edit" onClick={() => setEditingSection(activeSection)}>✏️ Edit Section</button>
                </div>

                {!activeTopic && (
                  <div className="webapis-step-box">
                    <h3>📘 Overview</h3>
                    <p>{activeSection.content}</p>
                  </div>
                )}

                {activeTopic && (
                  <>
                    <h2>{activeTopic.title || activeTopic.heading}</h2>
                    <div className="webapis-step-box">
                      <h3>{steps[step].title}</h3>
                      {steps[step].code
                        ? <pre className="webapis-code">{steps[step].content}</pre>
                        : <p>{steps[step].content}</p>}
                    </div>
                    <div className="webapis-controls">
                      <button disabled={step === 0}              onClick={() => setStep(step - 1)}>⬅ Prev</button>
                      <button disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next ➡</button>
                    </div>
                  </>
                )}
              </main>
            </>
          )}
        </div>
      )}

      {tab === 'add' && (
        <form onSubmit={handleAdd}>
          {sections.map((sec, si) => (
            <div key={si} className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div className="admin-card-title" style={{ margin: 0 }}>API Section #{si + 1}</div>
                {sections.length > 1 && <button type="button" className="btn-danger" onClick={() => remSection(si)}>✕ Remove</button>}
              </div>
              <div className="form-grid">
                <Field label="ID"    name="id"    value={sec.id}    onChange={e => updSection(si, 'id',    e.target.value)} placeholder="e.g. fetch-api" />
                <Field label="Title" name="title" value={sec.title} onChange={e => updSection(si, 'title', e.target.value)} placeholder="e.g. Fetch API" />
                <Field label="Summary" name="summary" type="textarea" value={sec.summary} onChange={e => updSection(si, 'summary', e.target.value)} className="span-full" />
                <div className="form-field">
                  <label>Difficulty</label>
                  <select value={sec.difficulty} onChange={e => updSection(si, 'difficulty', e.target.value)}>
                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <Field label="Est. Reading Time (mins)" name="estimatedReadingTime" type="number" value={sec.estimatedReadingTime} onChange={e => updSection(si, 'estimatedReadingTime', e.target.value)} placeholder="5" />
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
              <div className="admin-card-title" style={{ fontSize: '0.9rem' }}>Content Blocks</div>
              {sec.content.map((block, ci) => (
                <div key={ci} className="item-builder">
                  <div className="item-builder-header">
                    <span className="item-number">BLOCK #{ci + 1}</span>
                    {sec.content.length > 1 && <button type="button" className="btn-danger" onClick={() => remContent(si, ci)}>✕</button>}
                  </div>
                  <div className="form-grid full">
                    <Field label="Heading" name="heading" value={block.heading} onChange={e => updContent(si, ci, 'heading', e.target.value)} placeholder="e.g. Making a Request" />
                    <Field label="Body / Code" name="body" type="textarea" value={block.body} onChange={e => updContent(si, ci, 'body', e.target.value)} placeholder="Content, code, or explanation…" />
                  </div>
                </div>
              ))}
              <button type="button" className="add-item-btn" onClick={() => addContent(si)}>+ Add Content Block</button>
            </div>
          ))}
          <button type="button" className="add-item-btn" style={{ marginBottom: 24 }} onClick={addSection}>+ Add API Section</button>
          <div className="btn-row">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? '⏳ Saving…' : '💾 Save to Database'}</button>
          </div>
        </form>
      )}

      {editingSection && (
        <EditModal section={editingSection} onClose={() => setEditingSection(null)}
          onSave={handleEditSave}
        />
      )}
    </>
  );
}
