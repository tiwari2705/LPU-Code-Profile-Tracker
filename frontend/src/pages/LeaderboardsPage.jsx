import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function LeaderboardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const type = searchParams.get('type') || 'overall';

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE_URL}/api/public/leaderboards?type=${type}`);
        if (!res.ok) throw new Error('Failed to fetch leaderboards');
        const json = await res.json();
        setRows(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [type]);

  const handleTypeChange = (e) => {
    setSearchParams({ type: e.target.value });
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3">Leaderboards</h1>
        <select className="form-select w-auto" value={type} onChange={handleTypeChange}>
          <option value="overall">Overall LPU</option>
          <option value="course">Course-wise</option>
          <option value="section">Section-wise</option>
        </select>
      </div>

      {loading && <div className="text-center py-4">Loading leaderboards...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="card bg-black border-secondary rounded-4">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-dark table-striped mb-0 align-middle">
                <thead>
                  <tr>
                    <th style={{ width: 80 }}>Rank</th>
                    <th>Student</th>
                    <th>Course / Section</th>
                    <th>Batch</th>
                    <th>Total Solved</th>
                    <th>Placement Score</th>
                    <th>Last Active</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => {
                    const s = row.student_profiles;
                    return (
                      <tr key={`${row.student_id}-${idx}`}>
                        <td>{row.rank}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            {s.profile_photo_url && (
                              <img
                                src={s.profile_photo_url}
                                alt={s.full_name}
                                className="rounded-circle me-2"
                                style={{ width: 32, height: 32, objectFit: 'cover' }}
                              />
                            )}
                            <div>
                              <Link to={`/u/${s.username}`} className="link-light text-decoration-none">
                                {s.full_name}
                              </Link>
                              <div className="small text-secondary">@{s.username}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="small">
                            {s.course}
                            <div className="text-secondary">{s.section}</div>
                          </div>
                        </td>
                        <td>{s.batch_year}</td>
                        <td>{row.total_solved}</td>
                        <td>{row.placement_score}</td>
                        <td className="small text-secondary">
                          {row.recent_activity_at ? new Date(row.recent_activity_at).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-4 text-secondary">
                        No leaderboard data available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeaderboardsPage;

