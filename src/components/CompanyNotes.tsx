import { useMemo, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, GENERAL_TOPIC, NOTE_TOPICS, type CompanyNote } from '../db';
import { LIMITS } from '../validation';
import { useConfirm } from './Confirm';
import { Notes } from './Notes';
import { formatDate } from '../utils';

/** Notas de una empresa, con filtro por tema. Las fijadas salen arriba. */
export function CompanyNotesSection({ company }: { company: string }) {
  const ask = useConfirm();
  const [editing, setEditing] = useState<CompanyNote | 'new' | null>(null);
  const [topic, setTopic] = useState<string>('');
  // La información general tiene su propio campo: aquí solo salen las notas por tema
  const notes = useLiveQuery(
    () => db.companyNotes.where('company').equals(company).filter((n) => n.topic !== GENERAL_TOPIC).toArray(),
    [company],
  );

  const topics = useMemo(() => {
    const used = new Set((notes ?? []).map((n) => n.topic).filter(Boolean));
    return [...new Set([...NOTE_TOPICS, ...used])];
  }, [notes]);

  if (!notes) return null;
  const visible = notes
    .filter((n) => !topic || n.topic === topic)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);

  async function remove(n: CompanyNote) {
    if (await ask(`Se borrará la nota «${n.topic || 'Sin tema'}».`)) await db.companyNotes.delete(n.id);
  }

  return (
    <section className="company-notes" aria-labelledby="notas-empresa">
      <div className="section-head">
        <h2 id="notas-empresa">Notas</h2>
        <button className="btn primary small" onClick={() => setEditing('new')}>＋ Nueva nota</button>
      </div>

      {notes.length > 0 && (
        <div className="topic-filter" role="group" aria-label="Filtrar por tema">
          <button aria-pressed={topic === ''} onClick={() => setTopic('')}>Todas <span className="count">{notes.length}</span></button>
          {topics.filter((t) => notes.some((n) => n.topic === t)).map((t) => (
            <button key={t} aria-pressed={topic === t} onClick={() => setTopic(t)}>
              {t} <span className="count">{notes.filter((n) => n.topic === t).length}</span>
            </button>
          ))}
        </div>
      )}

      {editing && (
        <NoteEditor
          company={company}
          note={editing === 'new' ? undefined : editing}
          topics={topics}
          onDone={() => setEditing(null)}
        />
      )}

      {notes.length === 0 && !editing && (
        <p className="empty">Todavía no hay notas. Crea una, por ejemplo, con el tema «Objetivo» o «Competencia e inspiración».</p>
      )}
      {notes.length > 0 && visible.length === 0 && <p className="empty">No hay notas con ese tema.</p>}

      <ul className="note-list">
        {visible.map((n) => (
          <li key={n.id} className={'note-card' + (n.pinned ? ' pinned' : '')}>
            {editing && typeof editing !== 'string' && editing.id === n.id ? null : (
              <>
                <div className="note-head">
                  <span className="badge topic">{n.topic || 'Sin tema'}</span>
                  {n.pinned && <span className="badge pin"><span aria-hidden="true">📌</span> Fijada</span>}
                  <span className="muted small">Actualizada el {formatDate(new Date(n.updatedAt).toISOString().slice(0, 10))}</span>
                  <span className="spacer" />
                  <button className="btn ghost small" onClick={() => setEditing(n)} aria-label={`Editar la nota ${n.topic}`}>Editar</button>
                  <button className="btn danger-ghost small" onClick={() => remove(n)} aria-label={`Borrar la nota ${n.topic}`}>Borrar</button>
                </div>
                {n.body.trim() ? <Notes text={n.body} /> : <p className="muted small">Sin texto.</p>}
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function NoteEditor({ company, note, topics, onDone }: {
  company: string;
  note?: CompanyNote;
  topics: string[];
  onDone: () => void;
}) {
  const [topic, setTopic] = useState(note?.topic ?? '');
  const [body, setBody] = useState(note?.body ?? '');
  const [pinned, setPinned] = useState(note?.pinned ?? false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    const t = topic.trim().slice(0, LIMITS.topic);
    if (!t) { setError('Escribe un tema para la nota.'); return; }
    const now = Date.now();
    const data = { company, topic: t, body, pinned, updatedAt: now };
    if (note) await db.companyNotes.update(note.id, data);
    else await db.companyNotes.add({ ...data, createdAt: now } as CompanyNote);
    onDone();
  }

  return (
    <form className="card note-editor form" onSubmit={submit} aria-label={note ? 'Editar nota' : 'Nueva nota'}>
      <div className="form-row">
        <label>
          Tema
          <input value={topic} onChange={(e) => { setTopic(e.target.value); setError(''); }} maxLength={LIMITS.topic}
            list="note-topics" placeholder="Ej. Competencia e inspiración" autoFocus required />
          <datalist id="note-topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
        </label>
        <label className="check-row align-end">
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
          Fijar arriba
        </label>
      </div>
      <label>
        Notas
        <textarea rows={8} value={body} maxLength={LIMITS.notes} onChange={(e) => setBody(e.target.value)}
          placeholder={'Escribe aquí.\n\n# Apartado\n- Punto\n- **Importante**\n[ ] Pendiente'} />
      </label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onDone}>Cancelar</button>
        <button type="submit" className="btn primary">Guardar</button>
      </div>
    </form>
  );
}
