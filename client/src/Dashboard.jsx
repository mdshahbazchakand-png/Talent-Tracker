import { useEffect, useState } from 'react';
import { api } from './api.js';

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard({ onLogout }) {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [filter, setFilter] = useState({ job: '', search: '' });
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // changes to reload data

  useEffect(() => {
    let ignore = false; // skip replies from outdated searches
    const query = new URLSearchParams(filter);
    Promise.all([api('/jobs'), api(`/candidates?${query}`)])
      .then(([j, c]) => {
        if (ignore) return;
        setJobs(j);
        setCandidates(c);
      })
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [filter, version]);

  // Run a change, then reload; returns true on success
  async function run(path, options) {
    setError('');
    try {
      await api(path, options);
      setVersion((v) => v + 1);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function add(e, path) {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    if (await run(path, { method: 'POST', body })) form.reset();
  }

  async function deleteJob(job) {
    if (!window.confirm(`Delete job "${job.title}"?`)) return;
    await run(`/jobs/${job._id}`, { method: 'DELETE' });
  }

  const shown = stage ? candidates.filter((c) => c.stage === stage) : candidates;

  return (
    <main>
      <header>
        <h1>Talent Tracker</h1>
        <button onClick={onLogout}>Log out</button>
      </header>
      {error && <p className="error">{error}</p>}

      <section className="counts">
        {STAGES.map((s) => (
          <button key={s} className={`count ${s} ${s === stage ? 'active' : ''}`} onClick={() => setStage(s === stage ? '' : s)}>
            <strong>{candidates.filter((c) => c.stage === s).length}</strong> {s}
          </button>
        ))}
      </section>

      <form onSubmit={(e) => add(e, '/jobs')}>
        <input name="title" placeholder="Job title" required />
        <input name="location" placeholder="Location" />
        <button>Add job</button>
      </form>

      <div className="jobs">
        {jobs.map((j) => (
          <div key={j._id}>
            <span>{j.title}</span>
            <button onClick={() => deleteJob(j)}>Delete job</button>
          </div>
        ))}
      </div>

      <form onSubmit={(e) => add(e, '/candidates')}>
        <input name="name" placeholder="Candidate name" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="phone" placeholder="Phone" />
        <select name="job" required>
          <option value="">Select job</option>
          {jobs.map((j) => <option key={j._id} value={j._id}>{j.title}</option>)}
        </select>
        <button>Add candidate</button>
      </form>

      <div className="filters">
        <input placeholder="Search by name" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        <select value={filter.job} onChange={(e) => setFilter({ ...filter, job: e.target.value })}>
          <option value="">All jobs</option>
          {jobs.map((j) => <option key={j._id} value={j._id}>{j.title}</option>)}
        </select>
      </div>

      <div className="table">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Job</th><th>Stage</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.job?.title}</td>
                <td>
                  <select className={`stage ${c.stage}`} value={c.stage} onChange={(e) => run(`/candidates/${c._id}`, { method: 'PUT', body: { stage: e.target.value } })}>
                    {STAGES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td><button onClick={() => run(`/candidates/${c._id}`, { method: 'DELETE' })}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p>No candidates found.</p>}
      </div>
    </main>
  );
}
