import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function StudentDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
        const session = sessionStr ? JSON.parse(sessionStr) : null;
        const token = session?.access_token || '';

        const res = await fetch(`${API_BASE_URL}/api/me/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (!res.ok) throw new Error('Failed to load dashboard');
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">Student Dashboard</h1>
      {loading && <div>Loading...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {data && (
        <>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <div className="card bg-black border-secondary rounded-4 h-100">
                <div className="card-body">
                  <h2 className="h5 mb-1">{data.profile.full_name}</h2>
                  <div className="small text-secondary">@{data.profile.username}</div>
                  <div className="small text-secondary">
                    {data.profile.course} · {data.profile.section} · {data.profile.batch_year}
                  </div>
                  <Link to={`/u/${data.profile.username}`} className="btn btn-outline-light btn-sm mt-3">
                    View Public Profile
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-8">
              <div className="card bg-black border-secondary rounded-4 h-100">
                <div className="card-body">
                  <h3 className="h6 mb-3">Quick Stats (placeholder)</h3>
                  <p className="text-secondary small">
                    This section will summarize your total problems solved, placement readiness score, and recent
                    activity once the sync jobs are configured.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default StudentDashboardPage;

