'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icons } from './icons';
import { Dashboard } from './Dashboard';
import { Editor } from './Editor';
import { ResumeDoc } from './ResumeDoc';
import { TemplateGallery, StylePanel, ExportModal } from './Modals';
import { Resume, ResumePatch, TemplateId } from '@/lib/studio/types';
import {
  loadResumes, persistResumes, blankResume, duplicateResume, templateMeta,
} from '@/lib/studio/data';
import { exportPdf } from '@/lib/studio/export';

type View = 'dashboard' | 'editor';
type ModalKind = 'templates' | 'style' | 'export' | null;
export type Notify = (msg: string, undo?: () => void) => void;
export type SaveState = 'saved' | 'saving' | 'error';

export default function StudioApp() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalKind>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();
  const saveErrorRef = useRef(false);

  const notify: Notify = useCallback((msg, undo) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, undo });
    toastTimer.current = setTimeout(() => setToast(null), undo ? 6000 : 2400);
  }, []);

  useEffect(() => {
    setResumes(loadResumes());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const ok = persistResumes(resumes);
    if (!ok && !saveErrorRef.current) notify('Couldn’t save. This browser is blocking storage or it is full.');
    saveErrorRef.current = !ok;
    setSaveError(!ok);
  }, [resumes, ready, notify]);

  const active = resumes.find((r) => r.id === activeId);

  const patchResume = useCallback((id: string, patch: ResumePatch) => {
    setResumes((rs) => rs.map((r) =>
      r.id === id ? { ...r, ...(typeof patch === 'function' ? patch(r) : patch), updatedAt: Date.now() } : r
    ));
    setSaving(true);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaving(false), 700);
  }, []);

  const openResume = (id: string) => { setActiveId(id); setView('editor'); };

  const newResume = () => {
    const r = blankResume();
    setResumes((rs) => [r, ...rs]);
    openResume(r.id);
  };

  const duplicate = (id: string) => {
    const src = resumes.find((r) => r.id === id);
    if (!src) return;
    setResumes((rs) => [duplicateResume(src), ...rs]);
    notify('Duplicated');
  };

  const del = (id: string) => {
    const index = resumes.findIndex((r) => r.id === id);
    if (index < 0) return;
    const removed = resumes[index];
    setResumes((rs) => rs.filter((r) => r.id !== id));
    notify(`Deleted “${removed.title}”`, () =>
      setResumes((rs) => [...rs.slice(0, index), removed, ...rs.slice(index)])
    );
  };

  const exportFrom = (id: string) => { setActiveId(id); setModal('export'); };

  const savePdf = () => {
    if (!active) return;
    setModal(null);
    requestAnimationFrame(() => exportPdf(active));
  };

  const backToDashboard = () => { setView('dashboard'); notify('Saved to My Résumés'); };

  if (!ready) return <div className="studio app" />;

  const saveState: SaveState = saveError ? 'error' : saving ? 'saving' : 'saved';

  return (
    <div className="studio app">
      {view === 'editor' && active ? (
        <Editor resume={active}
          patch={(p) => patchResume(active.id, p)}
          notify={notify}
          onBack={backToDashboard}
          onExport={() => setModal('export')}
          onTemplates={() => setModal('templates')}
          onCustomize={() => setModal('style')}
          saveState={saveState} />
      ) : (
        <Dashboard resumes={resumes}
          onOpen={openResume} onNew={newResume}
          onDuplicate={duplicate} onDelete={del} onExport={exportFrom} />
      )}

      {modal === 'templates' && active && (
        <TemplateGallery resume={active}
          onClose={() => setModal(null)}
          onPick={(t: TemplateId) => { patchResume(active.id, { template: t }); setModal(null); notify(`${templateMeta(t).name} applied`); }} />
      )}
      {modal === 'style' && active && (
        <StylePanel resume={active}
          set={(p) => patchResume(active.id, p)}
          onClose={() => setModal(null)} />
      )}
      {modal === 'export' && active && (
        <ExportModal resume={active}
          set={(p) => patchResume(active.id, p)}
          onPdf={savePdf}
          onClose={() => setModal(null)} onToast={notify} />
      )}

      {toast && (
        <div className="toast" role="status">
          <Icons.check /> {toast.msg}
          {toast.undo && (
            <button className="toast-undo" onClick={() => { toast.undo?.(); setToast(null); }}>Undo</button>
          )}
        </div>
      )}

      {active && (
        <div className="print-root">
          <style>{`@page { size: ${active.paper === 'a4' ? 'A4' : 'letter'}; margin: 0; }`}</style>
          <ResumeDoc resume={active} links />
        </div>
      )}
    </div>
  );
}
