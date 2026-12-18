import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DISCOVERY_HINTS, DISCOVERY_QUESTIONS, GENERAL_TOPIC, db, seedDiscoveryQuestions, type CompanyNote, type CompanyQuestion } from '../db';
import { LIMITS } from '../validation';
import { useConfirm } from './Confirm';

/** Campo de texto general de la empresa (se guarda solo). */
export function GeneralInfo({ company }: { company: string }) {
  const rows = useLiveQuery(
    () => db.companyNotes.where('company').equals(company).filter((n) => n.topic === GENERAL_TOPIC).toArray(),
    [company],
  );
  const [text, setText] = useState('');
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<string | null>(null);

  useEffect(() => {
    if (rows !== undefined && !loaded) { setText(rows[0]?.body ?? ''); setLoaded(true); }
  }, [rows, loaded]);

  async function save(value: string) {
    const cur = await db.companyNotes.where('company').equals(company).filter((n) => n.topic === GENERAL_TOPIC).first();
    const now = Date.now();
    if (cur) await db.companyNotes.update(cur.id, { body: value, updatedAt: now });
    else await db.companyNotes.add({ company, topic: GENERAL_TOPIC, body: value, pinned: true, createdAt: now, updatedAt: now } as CompanyNote);
  }

  // Guardado con pequeño retardo, y al salir de la página se guarda lo pendiente
  useEffect(() => () => {
    window.clearTimeout(timer.current);
    if (pending.current !== null) save(pending.current);
    pending.current = null;
  }, [company]); // eslint-disable-line react-hooks/exhaustive-deps

  function onChange(v: string) {
    setText(v);
    pending.current = v;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { const p = pending.current; pending.current = null; if (p !== null) save(p); }, 600);
  }

  return (
    <section className="card general-info" aria-labelledby="info-general">
      <h2 id="info-general">Información general</h2>
      <p className="muted small">Texto libre sobre la empresa. Se guarda solo.</p>
      <label className="sr-only" htmlFor="info-general-text">Información general de la empresa</label>
      <textarea id="info-general-text" rows={6} maxLength={LIMITS.notes} value={text} onChange={(e) => onChange(e.target.value)}
        placeholder="Escribe aquí todo lo que sepáis de la empresa: a qué se dedica, contexto, personas de contacto…" />
    </section>
  );
}

/** Preguntas para el cliente, una a una. */
export function ClientQuestions({ company }: { company: string }) {
  const ask = useConfirm();
  const rows = useLiveQuery(() => db.companyQuestions.where('company').equals(company).sortBy('order'), [company]);
  const [index, setIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const [list, setList] = useState(false);

  if (!rows) return null;

  if (rows.length === 0) {
    return (
      <section className="card client-questions" aria-labelledby="preguntas-cliente">
        <h2 id="preguntas-cliente">Preguntas para el cliente</h2>
        <p className="muted">Todavía no hay preguntas. Puedes cargar las de descubrimiento para una web (las podrás editar) o escribir las tuyas.</p>
        <div className="form-actions">
          <button className="btn primary" onClick={() => seedDiscoveryQuestions(company)}>Cargar preguntas de descubrimiento</button>
          <button className="btn ghost" onClick={() => setAdding(true)}>Escribir una pregunta</button>
        </div>
        {adding && <AddQuestion company={company} order={1} onDone={() => setAdding(false)} />}
        <p className="muted small">Son {DISCOVERY_QUESTIONS.length} preguntas.</p>
      </section>
    );
  }

  const i = Math.min(index, rows.length - 1);
  const q = rows[i];
  const answered = rows.filter((r) => r.answer.trim()).length;
  const last = rows[rows.length - 1].order;

  async function remove() {
    if (await ask(`Se borrará la pregunta «${q.question}».`)) {
      await db.companyQuestions.delete(q.id);
      setIndex(Math.max(0, i - 1));
    }
  }

  return (
    <section className="card client-questions" aria-labelledby="preguntas-cliente">
      <div className="section-head">
        <h2 id="preguntas-cliente">Preguntas para el cliente</h2>
        <span className={'progress-pill' + (answered === rows.length ? ' full' : '')}>{answered}/{rows.length} respondidas</span>
      </div>

      <div className="stepper" role="group" aria-label="Pregunta actual">
        <p className="muted small" aria-live="polite">Pregunta {i + 1} de {rows.length}</p>
        <h3 className="q-big">{q.question}</h3>
        <AnswerField key={q.id} row={q} hints={DISCOVERY_HINTS[q.question] ?? []} />
      </div>

      <div className="stepper-nav">
        <button className="btn ghost" onClick={() => setIndex(Math.max(0, i - 1))} disabled={i === 0}>← Anterior</button>
        <button className="btn ghost small" onClick={remove} aria-label="Borrar esta pregunta">Borrar</button>
        <span className="spacer" />
        <button className="btn primary" onClick={() => setIndex(Math.min(rows.length - 1, i + 1))} disabled={i === rows.length - 1}>Siguiente →</button>
      </div>

      <button className="link-btn" onClick={() => setList((v) => !v)} aria-expanded={list}>
        {list ? 'Ocultar lista de preguntas' : 'Ver todas las preguntas'}
      </button>
      {list && (
        <ol className="q-jump">
          {rows.map((r, n) => (
            <li key={r.id}>
              <button className={'link-btn' + (n === i ? ' current' : '')} onClick={() => { setIndex(n); setList(false); }}>
                <span aria-hidden="true">{r.answer.trim() ? '✓ ' : ''}</span>{r.question}
              </button>
            </li>
          ))}
        </ol>
      )}

      {adding
        ? <AddQuestion company={company} order={last + 1} onDone={() => setAdding(false)} />
        : <button className="link-btn" onClick={() => setAdding(true)}>＋ Añadir una pregunta</button>}
    </section>
  );
}

function AnswerField({ row, hints }: { row: CompanyQuestion; hints: string[] }) {
  const [text, setText] = useState(row.answer);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<string | null>(null);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    if (pending.current !== null) db.companyQuestions.update(row.id, { answer: pending.current, updatedAt: Date.now() });
  }, [row.id]);

  function onChange(v: string) {
    setText(v);
    pending.current = v;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const p = pending.current; pending.current = null;
      if (p !== null) db.companyQuestions.update(row.id, { answer: p, updatedAt: Date.now() });
    }, 500);
  }

  return (
    <div className="answer-block">
      {hints.length > 0 && (
        <div className="hints">
          <p className="muted small">Ejemplos para orientar. Pulsa uno para añadirlo a la respuesta:</p>
          <div className="hint-chips">
            {hints.map((h) => (
              <button type="button" key={h} className="opt-chip hint" onClick={() => onChange(text.trim() ? `${text.trimEnd()}\n${h}` : h)}>
                {h}
              </button>
            ))}
          </div>
        </div>
      )}
      <label className="answer-label">
        <span className="sr-only">Respuesta del cliente</span>
        <textarea rows={4} maxLength={LIMITS.description} value={text} onChange={(e) => onChange(e.target.value)}
          placeholder="Lo que responda el cliente…" />
      </label>
    </div>
  );
}

function AddQuestion({ company, order, onDone }: { company: string; order: number; onDone: () => void }) {
  const [text, setText] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim().slice(0, LIMITS.shortText);
    if (!q) return;
    const now = Date.now();
    await db.companyQuestions.add({ company, question: q, answer: '', order, createdAt: now, updatedAt: now } as CompanyQuestion);
    onDone();
  }
  return (
    <form className="form add-question" onSubmit={submit}>
      <label>
        Nueva pregunta
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={LIMITS.shortText} autoFocus placeholder="Escribe la pregunta…" required />
      </label>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onDone}>Cancelar</button>
        <button type="submit" className="btn primary">Añadir</button>
      </div>
    </form>
  );
}
