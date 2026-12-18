import Dexie, { type EntityTable } from 'dexie';
import { BackupSchema } from './validation';

export interface Project {
  id: number;
  name: string;
  company: string;
  color: string;
  description: string;
  archived: boolean;
  createdAt: number;
}

export interface Meeting {
  id: number;
  projectId: number;
  date: string; // YYYY-MM-DD
  title: string;
  attendees: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: number;
  projectId: number;
  meetingId: number | null;
  title: string;
  dueDate: string; // YYYY-MM-DD o ''
  done: 0 | 1;
  createdAt: number;
}

export type DeliverableStatus = 'pendiente' | 'en_curso' | 'entregado';

export interface Deliverable {
  id: number;
  projectId: number;
  title: string;
  dueDate: string; // YYYY-MM-DD
  status: DeliverableStatus;
  notes: string;
  createdAt: number;
}

/** Pregunta de la plantilla que se responde en cada reunión. */
export type QuestionKind = 'sino' | 'unica' | 'opciones' | 'texto';

export interface Question {
  id: number;
  text: string;
  kind: QuestionKind;
  /** sino: opciones que se despliegan si la respuesta es «Sí». unica/opciones: lista para elegir. */
  options: string[];
  /** Si tiene valor, es una subpregunta que solo aparece cuando esa pregunta se responde «Sí». */
  parentId?: number | null;
  order: number;
  archived: boolean;
  createdAt: number;
}

export type Choice = '' | 'si' | 'no' | 'nose';

export interface Answer {
  id: number;
  meetingId: number;
  questionId: number;
  projectId: number;
  choice: Choice;
  selected: string[];
  text: string;
  updatedAt: number;
}

export const CHOICE_LABEL: Record<Exclude<Choice, ''>, string> = { si: 'Sí', no: 'No', nose: 'Por confirmar' };

export const KIND_LABEL: Record<QuestionKind, string> = {
  sino: 'Sí / No (con opciones si es «Sí»)',
  unica: 'Una sola opción',
  opciones: 'Varias opciones para marcar',
  texto: 'Respuesta libre',
};

/** Nota de una empresa (no de un proyecto): sirve para todos sus proyectos. */
export interface CompanyNote {
  id: number;
  company: string;
  topic: string;
  body: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

/** Pregunta para el cliente, se responde una a una. */
export interface CompanyQuestion {
  id: number;
  company: string;
  question: string;
  answer: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

/** Ejemplos de respuesta para orientar al cliente (no son datos de la empresa). */
export const DISCOVERY_HINTS: Record<string, string[]> = {
  '¿Qué es lo que buscáis con la web?': ['Que nos encuentren y nos llamen', 'Enseñar nuestros proyectos', 'Que nos pidan presupuesto', 'Tener presencia en internet, porque no la tenemos'],
  '¿A quién os dirigís? (particulares, empresas, promotoras, administraciones…)': ['Particulares que quieren reformar su casa', 'Empresas y comercios', 'Promotoras y constructoras', 'Administraciones públicas'],
  '¿Qué tipo de proyectos hacéis y cuáles queréis destacar?': ['Obra nueva de vivienda', 'Reformas integrales', 'Locales comerciales', 'Rehabilitación de edificios'],
  '¿Qué queréis que haga la gente al entrar: llamar, pedir presupuesto o ver proyectos?': ['Que nos llamen', 'Que pidan presupuesto por formulario', 'Que vean nuestros proyectos', 'Que nos escriban por WhatsApp'],
  '¿Tenéis imágenes de vuestros proyectos? ¿Son fotos profesionales? ¿Aparecen personas?': ['Sí, tenemos fotos de obras terminadas', 'Tenemos planos y renders, pero pocas fotos', 'No tenemos fotos: habría que hacer una sesión', 'Algunas fotos tienen personas: pediríamos permiso'],
  '¿Qué secciones os gustaría tener?': ['Inicio', 'Quiénes somos', 'Servicios', 'Proyectos', 'Proceso de trabajo', 'Contacto'],
  '¿Queréis formulario de contacto? ¿Qué datos le pedimos a quien escriba?': ['Sí: nombre, teléfono y tipo de proyecto', 'Sí, y que indique un presupuesto aproximado', 'No, preferimos que nos llamen'],
  '¿Qué datos de contacto queréis mostrar? (teléfono, email, dirección, horario, WhatsApp, redes)': ['Teléfono y email', 'Dirección y horario', 'WhatsApp', 'Enlace a Instagram o Facebook'],
  '¿Tenéis logo, colores y tipografías de marca?': ['Sí, tenemos logo', 'Tenemos logo, pero no colores definidos', 'No tenemos nada: que lo propongáis vosotros'],
  '¿Tenéis ya los textos escritos o los escribimos nosotros?': ['Los escribimos nosotros y os los pasamos', 'No tenemos tiempo: escribidlos vosotros', 'Tenemos textos de la web antigua que se pueden reutilizar'],
  '¿Tenéis web actual, dominio y hosting?': ['Sí, tenemos web y dominio', 'Tenemos web, pero queremos otra', 'No tenemos web ni dominio'],
  '¿Tenéis ya el bono kit digital? ¿Con qué agente digitalizador?': ['Sí, ya tenemos el bono y trabajamos con una agencia', 'Todavía no lo tenemos', 'No sabemos qué es'],
  '¿Quién actualizará la web después?': ['Nosotros mismos', 'La agencia, con un contrato de mantenimiento', 'Todavía no lo sabemos'],
  '¿Qué webs de otros estudios os gustan y cuáles no?': ['Nos gusta una web que vimos: la pasamos', 'No nos gusta una web de la competencia', 'No tenemos referencias'],
  '¿Usáis analítica, píxeles de redes o mapas? (para el banner de cookies)': ['No queremos estadísticas ni anuncios', 'Queremos ver cuánta gente entra', 'Pagamos anuncios y queremos medirlos'],
  'Datos legales: nombre o razón social, NIF/CIF, dirección, número de colegiado y colegio profesional': ['Nombre y apellidos, o razón social', 'NIF o CIF', 'Dirección y número de colegiado', 'Si no lo tienen a mano, lo pueden mandar después por email'],
};

/** Tema de la nota de información general de una empresa (un único campo de texto libre). */
export const GENERAL_TOPIC = 'Información general';

/** Preguntas de descubrimiento para una web de empresa (kit digital). Se pueden editar. */
export const DISCOVERY_QUESTIONS: string[] = [
  '¿Qué es lo que buscáis con la web?',
  '¿A quién os dirigís? (particulares, empresas, promotoras, administraciones…)',
  '¿Qué tipo de proyectos hacéis y cuáles queréis destacar?',
  '¿Qué queréis que haga la gente al entrar: llamar, pedir presupuesto o ver proyectos?',
  '¿Tenéis imágenes de vuestros proyectos? ¿Son fotos profesionales? ¿Aparecen personas?',
  '¿Qué secciones os gustaría tener?',
  '¿Queréis formulario de contacto? ¿Qué datos le pedimos a quien escriba?',
  '¿Qué datos de contacto queréis mostrar? (teléfono, email, dirección, horario, WhatsApp, redes)',
  '¿Tenéis logo, colores y tipografías de marca?',
  '¿Tenéis ya los textos escritos o los escribimos nosotros?',
  '¿Tenéis web actual, dominio y hosting?',
  '¿Tenéis ya el bono kit digital? ¿Con qué agente digitalizador?',
  '¿Quién actualizará la web después?',
  '¿Qué webs de otros estudios os gustan y cuáles no?',
  '¿Usáis analítica, píxeles de redes o mapas? (para el banner de cookies)',
  'Datos legales: nombre o razón social, NIF/CIF, dirección, número de colegiado y colegio profesional',
];

/** Temas sugeridos; cada nota puede tener el que quiera. */
export const NOTE_TOPICS = ['Objetivo', 'Competencia e inspiración', 'Ideas', 'Contactos', 'Otros'];

export const db = new Dexie('app-reuniones') as Dexie & {
  projects: EntityTable<Project, 'id'>;
  meetings: EntityTable<Meeting, 'id'>;
  tasks: EntityTable<Task, 'id'>;
  deliverables: EntityTable<Deliverable, 'id'>;
  questions: EntityTable<Question, 'id'>;
  answers: EntityTable<Answer, 'id'>;
  companyNotes: EntityTable<CompanyNote, 'id'>;
  companyQuestions: EntityTable<CompanyQuestion, 'id'>;
};

db.version(1).stores({
  projects: '++id, company, name, archived',
  meetings: '++id, projectId, date',
  tasks: '++id, projectId, meetingId, dueDate, done',
  deliverables: '++id, projectId, dueDate, status',
});

const DEFAULT_QUESTIONS: Omit<Question, 'id'>[] = [
  { text: '¿Necesita plataforma interna?', kind: 'sino', options: ['Inicio de sesión', 'Espacio cliente'], order: 1, archived: false, createdAt: 0 },
];

db.version(2).stores({
  questions: '++id, order',
  answers: '++id, meetingId, questionId, projectId, &[meetingId+questionId]',
}).upgrade(async (tx) => {
  await tx.table('questions').bulkAdd(DEFAULT_QUESTIONS);
});

// Preguntas añadidas más tarde a la plantilla por defecto
const QUESTIONS_V3: Omit<Question, 'id' | 'order'>[] = [
  { text: '¿La web va a tener newsletter?', kind: 'sino', options: [], archived: false, createdAt: 0 },
  { text: '¿La web va a tener apartado de blog o noticias?', kind: 'sino', options: ['Blog', 'Noticias'], archived: false, createdAt: 0 },
];

async function addMissingQuestions(table: Dexie.Table<Question, number>, list: Omit<Question, 'id' | 'order'>[]) {
  const existing = await table.toArray();
  const texts = new Set(existing.map((q) => q.text.trim().toLowerCase()));
  let order = existing.reduce((m, q) => Math.max(m, q.order), 0);
  for (const q of list) {
    if (!texts.has(q.text.toLowerCase())) await table.add({ ...q, order: ++order } as Question);
  }
}

db.version(3).stores({}).upgrade(async (tx) => {
  await addMissingQuestions(tx.table('questions'), QUESTIONS_V3);
});

const INTEGRADA = ['Integrada en la web', 'Externa (la web redirige)'];

/** v4: tienda online y plataformas con inicio de sesión, cada una con su subpregunta «¿dentro o fuera?». */
async function applyV4(table: Dexie.Table<Question, number>) {
  const all = await table.toArray();
  const find = (t: string) => all.find((q) => q.text.trim().toLowerCase() === t.toLowerCase());
  let order = all.reduce((m, q) => Math.max(m, q.order), 0);

  // La antigua «plataforma interna» pasa a ser «plataforma con inicio de sesión» (puede ser interna o externa)
  const platform = find('¿Necesita plataforma interna?') ?? find('¿Necesita una plataforma con inicio de sesión?');
  if (platform) {
    if (platform.text === '¿Necesita plataforma interna?') {
      const options = [...platform.options];
      for (const o of ['Espacio cliente', 'Plataforma de aprendizaje']) if (!options.includes(o)) options.push(o);
      await table.update(platform.id, { text: '¿Necesita una plataforma con inicio de sesión?', options });
    }
    if (!find('¿La plataforma va dentro de la web o es externa?')) {
      await table.add({ text: '¿La plataforma va dentro de la web o es externa?', kind: 'unica', options: INTEGRADA,
        parentId: platform.id, order: ++order, archived: false, createdAt: 0 } as Question);
    }
  }
  if (!find('¿La web va a tener tienda online?')) {
    const shopId = await table.add({ text: '¿La web va a tener tienda online?', kind: 'sino', options: [],
      parentId: null, order: ++order, archived: false, createdAt: 0 } as unknown as Question);
    await table.add({ text: '¿La tienda va dentro de la web o es externa?', kind: 'unica', options: INTEGRADA,
      parentId: shopId as number, order: ++order, archived: false, createdAt: 0 } as Question);
  }
}

db.version(4).stores({}).upgrade(async (tx) => {
  await applyV4(tx.table('questions'));
});

/** v5: tipografías y sus licencias. */
async function applyV5(table: Dexie.Table<Question, number>): Promise<number[]> {
  const all = await table.toArray();
  const exists = (t: string) => all.some((q) => q.text.trim().toLowerCase() === t.toLowerCase());
  if (exists('¿La web tiene que usar unas tipografías concretas?')) return [];
  let order = all.reduce((m, q) => Math.max(m, q.order), 0);
  const parentId = (await table.add({ text: '¿La web tiene que usar unas tipografías concretas?', kind: 'sino', options: [],
    parentId: null, order: ++order, archived: false, createdAt: 0 } as unknown as Question)) as number;
  const childId = (await table.add({ text: '¿Se tienen las licencias para usar esas tipografías en la web?', kind: 'unica',
    options: ['Sí, hay licencia para web', 'Hay que comprar la licencia', 'Son de uso libre (Google Fonts u otras)'],
    parentId, order: ++order, archived: false, createdAt: 0 } as unknown as Question)) as number;
  return [parentId, childId];
}

// ---------- Preguntas nuevas de la plantilla pendientes de subir a la cuenta ----------
// Cuando una actualización de la app añade preguntas por defecto, se apuntan aquí para que la
// sincronización las suba (si la cuenta no tiene ya una pregunta con el mismo texto).
const PENDING_KEY = 'reuniones.pendingQuestions';
export function getPendingQuestionIds(): number[] {
  try { return JSON.parse(localStorage.getItem(PENDING_KEY) ?? '[]'); } catch { return []; }
}
export function setPendingQuestionIds(ids: number[]) {
  try {
    if (ids.length) localStorage.setItem(PENDING_KEY, JSON.stringify(ids));
    else localStorage.removeItem(PENDING_KEY);
  } catch { /* sin almacenamiento */ }
}

db.version(5).stores({}).upgrade(async (tx) => {
  const added = await applyV5(tx.table('questions'));
  setPendingQuestionIds([...getPendingQuestionIds(), ...added]);
});

/** v6: notas por empresa. */
db.version(6).stores({
  companyNotes: '++id, company',
});

/** v7: preguntas para el cliente por empresa. */
db.version(7).stores({
  companyQuestions: '++id, company',
});

/** Añade las preguntas de descubrimiento a una empresa que aún no tiene ninguna. */
export async function seedDiscoveryQuestions(company: string) {
  await db.transaction('rw', db.companyQuestions, async () => {
    if (await db.companyQuestions.where('company').equals(company).count()) return;
    const now = Date.now();
    await db.companyQuestions.bulkAdd(DISCOVERY_QUESTIONS.map((question, i) => ({
      company, question, answer: '', order: i + 1, createdAt: now, updatedAt: now,
    }) as CompanyQuestion));
  });
}

db.on('populate', async (tx) => {
  await tx.table('questions').bulkAdd(DEFAULT_QUESTIONS);
  await addMissingQuestions(tx.table('questions'), QUESTIONS_V3);
  await applyV4(tx.table('questions'));
  await applyV5(tx.table('questions'));
});

/** Vuelve a crear la plantilla de preguntas por defecto (p. ej. tras cerrar sesión). */
export async function seedDefaultQuestions() {
  await db.transaction('rw', db.questions, async () => {
    if (await db.questions.count()) return;
    await db.questions.bulkAdd(DEFAULT_QUESTIONS as Question[]);
    const table = db.table('questions') as Dexie.Table<Question, number>;
    await addMissingQuestions(table, QUESTIONS_V3);
    await applyV4(table);
    await applyV5(table);
  });
}

// ---------- Identificadores y aviso de cambios (para la sincronización) ----------

export const TABLES = ['projects', 'meetings', 'tasks', 'deliverables', 'questions', 'answers', 'companyNotes', 'companyQuestions'] as const;
export type TableName = (typeof TABLES)[number];

/** Por encima de este valor, un id es de los nuevos (único entre dispositivos). */
export const UNIQUE_ID_MIN = 1e12;
let lastId = 0;
/**
 * Id numérico único entre dispositivos: milisegundos × 1000 + azar.
 * Así dos dispositivos que crean cosas a la vez (o sin conexión) no chocan.
 */
export function uniqueId(): number {
  const base = Date.now() * 1000 + Math.floor(Math.random() * 1000);
  lastId = Math.max(base, lastId + 1);
  return lastId;
}

export interface SyncTarget {
  push(table: TableName, obj: { id: number }): void;
  remove(table: TableName, id: number): void;
}
let syncTarget: SyncTarget | null = null;
export function setSyncTarget(t: SyncTarget | null) { syncTarget = t; }

/** Marca una transacción como «viene de la nube», para no volver a subirla. */
export const REMOTE_FLAG = '__fromRemote';
const isRemote = (tx: unknown) => !!(tx as Record<string, unknown> | undefined)?.[REMOTE_FLAG];

for (const name of TABLES) {
  const table = db.table(name);
  table.hook('creating', function (_pk, obj, tx) {
    if (obj.id == null) obj.id = uniqueId();
    const target = syncTarget;
    if (target && !isRemote(tx)) this.onsuccess = () => target.push(name, obj);
    return obj.id;
  });
  table.hook('updating', function (_mods, _pk, _obj, tx) {
    const target = syncTarget;
    if (target && !isRemote(tx)) this.onsuccess = (updated) => target.push(name, updated);
  });
  table.hook('deleting', function (pk, _obj, tx) {
    const target = syncTarget;
    if (target && !isRemote(tx)) this.onsuccess = () => target.remove(name, pk as number);
  });
}

/** Ejecuta cambios que vienen de la nube sin que se vuelvan a subir. */
export async function applyFromRemote(fn: () => Promise<void>) {
  await db.transaction('rw', TABLES.map((n) => db.table(n)), async (tx) => {
    (tx as unknown as Record<string, boolean>)[REMOTE_FLAG] = true;
    await fn();
  });
}

export interface QuestionNode { q: Question; children: Question[] }

/**
 * Agrupa las preguntas (ya ordenadas) en principales y subpreguntas.
 * Una subpregunta cuya pregunta principal ya no existe se muestra como principal.
 */
export function questionTree(questions: Question[]): QuestionNode[] {
  const ids = new Set(questions.map((q) => q.id));
  const top = questions.filter((q) => !q.parentId || !ids.has(q.parentId));
  return top.map((q) => ({ q, children: questions.filter((c) => c.parentId === q.id) }));
}

/** Una respuesta cuenta como contestada si tiene algo. */
export function isAnswered(a: Answer | undefined): boolean {
  return !!a && (a.choice !== '' || a.selected.length > 0 || a.text.trim() !== '');
}

export async function saveAnswer(meeting: { id: number; projectId: number }, questionId: number, patch: Partial<Pick<Answer, 'choice' | 'selected' | 'text'>>) {
  await db.transaction('rw', db.answers, async () => {
    const existing = await db.answers.where('[meetingId+questionId]').equals([meeting.id, questionId]).first();
    if (existing) {
      await db.answers.update(existing.id, { ...patch, projectId: meeting.projectId, updatedAt: Date.now() });
    } else {
      await db.answers.add({
        meetingId: meeting.id, questionId, projectId: meeting.projectId,
        choice: '', selected: [], text: '', ...patch, updatedAt: Date.now(),
      } as Answer);
    }
  });
}

/** Texto legible de una respuesta (para búsquedas y resúmenes). */
export function answerText(a: Answer): string {
  return [a.choice ? CHOICE_LABEL[a.choice] : '', a.selected.join(', '), a.text].filter(Boolean).join(' · ');
}

export const STATUS_LABEL: Record<DeliverableStatus, string> = {
  pendiente: 'Pendiente',
  en_curso: 'En curso',
  entregado: 'Entregado',
};

export const PROJECT_COLORS = [
  '#4f46e5', '#0891b2', '#059669', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#7c3aed', '#475569',
];

/** Nombre de cada color, para lectores de pantalla. */
export const COLOR_NAMES: Record<string, string> = {
  '#4f46e5': 'Añil', '#0891b2': 'Turquesa', '#059669': 'Verde', '#ca8a04': 'Mostaza', '#ea580c': 'Naranja',
  '#dc2626': 'Rojo', '#db2777': 'Rosa', '#7c3aed': 'Violeta', '#475569': 'Gris',
};

export async function deleteProject(id: number) {
  await db.transaction('rw', [db.projects, db.meetings, db.tasks, db.deliverables, db.answers], async () => {
    await db.answers.where('projectId').equals(id).delete();
    await db.meetings.where('projectId').equals(id).delete();
    await db.tasks.where('projectId').equals(id).delete();
    await db.deliverables.where('projectId').equals(id).delete();
    await db.projects.delete(id);
  });
}

export async function deleteMeeting(id: number) {
  await db.transaction('rw', [db.meetings, db.tasks, db.answers], async () => {
    await db.answers.where('meetingId').equals(id).delete();
    // Las tareas de la reunión se conservan en el proyecto, solo se desvinculan
    await db.tasks.where('meetingId').equals(id).modify({ meetingId: null });
    await db.meetings.delete(id);
  });
}

// ---- Copia de seguridad ----

export interface Backup {
  app: 'app-reuniones';
  version: 1 | 2 | 3;
  exportedAt: string;
  questions?: Question[];
  answers?: Answer[];
  companyNotes?: CompanyNote[];
  companyQuestions?: CompanyQuestion[];
  projects: Project[];
  meetings: Meeting[];
  tasks: Task[];
  deliverables: Deliverable[];
}

export async function exportBackup(): Promise<Backup> {
  const [projects, meetings, tasks, deliverables, questions, answers, companyNotes, companyQuestions] = await Promise.all([
    db.projects.toArray(),
    db.meetings.toArray(),
    db.tasks.toArray(),
    db.deliverables.toArray(),
    db.questions.toArray(),
    db.answers.toArray(),
    db.companyNotes.toArray(),
    db.companyQuestions.toArray(),
  ]);
  return { app: 'app-reuniones', version: 3, exportedAt: new Date().toISOString(), projects, meetings, tasks, deliverables, questions, answers, companyNotes, companyQuestions };
}

export async function importBackup(raw: unknown) {
  // Se comprueba todo el archivo antes de tocar nada: campos, tipos y tamaños
  const parsed = BackupSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error('El archivo no es una copia de seguridad válida de esta app, o está dañado. No se ha cambiado nada.');
  }
  const data = parsed.data as unknown as Backup;
  await db.transaction('rw', [db.projects, db.meetings, db.tasks, db.deliverables, db.questions, db.answers, db.companyNotes, db.companyQuestions], async () => {
    await Promise.all([db.projects.clear(), db.meetings.clear(), db.tasks.clear(), db.deliverables.clear(), db.answers.clear()]);
    // Las copias anteriores a las notas de empresa no las traen: en ese caso se conservan las actuales
    if (data.companyNotes) {
      await db.companyNotes.clear();
      await db.companyNotes.bulkAdd(data.companyNotes);
    }
    if (data.companyQuestions) {
      await db.companyQuestions.clear();
      await db.companyQuestions.bulkAdd(data.companyQuestions);
    }
    // Las copias antiguas no traen preguntas: se conserva la plantilla actual
    if (data.questions) {
      await db.questions.clear();
      await db.questions.bulkAdd(data.questions);
    }
    await db.answers.bulkAdd(data.answers ?? []);
    await db.projects.bulkAdd(data.projects);
    await db.meetings.bulkAdd(data.meetings ?? []);
    await db.tasks.bulkAdd(data.tasks ?? []);
    await db.deliverables.bulkAdd(data.deliverables ?? []);
  });
}
