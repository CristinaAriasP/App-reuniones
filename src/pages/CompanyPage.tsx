import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { CompanyNotesSection } from '../components/CompanyNotes';
import { ClientQuestions, GeneralInfo } from '../components/CompanyQuestions';

/** Página de una empresa: sus proyectos y sus notas (objetivo, competencia, ideas…). */
export function CompanyPage() {
  const company = useParams().name ?? '';
  const projects = useLiveQuery(() => db.projects.where('company').equals(company).toArray(), [company]);

  if (!projects) return null;
  return (
    <div className="page">
      <div className="project-head company-head">
        <div>
          <p className="eyebrow">Empresa</p>
          <h1>{company}</h1>
        </div>
      </div>

      <section className="card">
        <h2>Proyectos</h2>
        {projects.length === 0 ? (
          <p className="empty">Esta empresa no tiene proyectos.</p>
        ) : (
          <ul className="list">
            {projects.map((p) => (
              <li key={p.id} className="list-row">
                <span className="dot" style={{ background: p.color }} />
                <Link to={`/proyecto/${p.id}`} className="row-title grow">{p.name}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <GeneralInfo company={company} />

      <ClientQuestions company={company} />

      <CompanyNotesSection company={company} />
    </div>
  );
}
