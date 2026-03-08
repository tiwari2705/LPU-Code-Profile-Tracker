import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, BarElement);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function PublicProfilePage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE_URL}/api/public/profiles/${username}`);
        if (!res.ok) {
          throw new Error('Profile not found');
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [username]);

  if (loading) {
    return <div className="text-center py-5">Loading profile...</div>;
  }

  if (error || !data) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">Profile not found or unavailable.</div>
      </div>
    );
  }

  const { profile, codingProfiles, codingStats } = data;

  const totalSolved = codingStats.reduce((sum, s) => sum + (s.total_solved || 0), 0);
  const totalEasy = codingStats.reduce((sum, s) => sum + (s.easy_solved || 0), 0);
  const totalMedium = codingStats.reduce((sum, s) => sum + (s.medium_solved || 0), 0);
  const totalHard = codingStats.reduce((sum, s) => sum + (s.hard_solved || 0), 0);

  // Aggregate topic breakdown across all platforms
  const topicCounts = {};
  codingStats.forEach((s) => {
    if (s.topic_breakdown) {
      Object.entries(s.topic_breakdown).forEach(([topic, count]) => {
        topicCounts[topic] = (topicCounts[topic] || 0) + Number(count || 0);
      });
    }
  });
  const topicLabels = Object.keys(topicCounts);
  const topicValues = Object.values(topicCounts);

  const difficultyData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      {
        data: [totalEasy, totalMedium, totalHard],
        backgroundColor: ['#28a745', '#ffc107', '#dc3545']
      }
    ]
  };

  const platformLabels = codingStats.map((s) => s.platform.toUpperCase());
  const platformSolved = codingStats.map((s) => s.total_solved || 0);
  const platformData = {
    labels: platformLabels,
    datasets: [
      {
        label: 'Problems Solved',
        data: platformSolved,
        backgroundColor: '#0d6efd'
      }
    ]
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        {/* Left sidebar – profile + platforms, Codolio-style */}
        <div className="col-lg-3">
          <div className="card bg-black border-secondary rounded-4 sidebar-profile-card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="form-check form-switch small">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="publicProfileToggle"
                    checked={profile.is_public}
                    readOnly
                  />
                  <label className="form-check-label ms-1" htmlFor="publicProfileToggle">
                    Public Profile
                  </label>
                </div>
              </div>
              <div className="text-center mb-3">
                {profile.profile_photo_url ? (
                  <img
                    src={profile.profile_photo_url}
                    alt={profile.full_name}
                    className="rounded-circle border border-secondary"
                    style={{ width: 112, height: 112, objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                    style={{ width: 112, height: 112 }}
                  >
                    <span className="fs-2 fw-bold text-dark">
                      {profile.full_name?.charAt(0).toUpperCase() || profile.username?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <h2 className="h5 mt-3 mb-1">{profile.full_name}</h2>
                <div className="text-secondary small mb-1">@{profile.username}</div>
                <span className="badge bg-secondary-subtle text-light small mb-2">Student</span>
                <div className="small text-secondary mb-1">{profile.university}</div>
                <div className="small text-secondary">
                  {profile.course} · {profile.section} · {profile.batch_year}
                </div>
              </div>
              {profile.bio && <p className="small text-light mb-3 text-center">{profile.bio}</p>}

              <hr className="border-secondary" />

              <div className="small text-secondary text-uppercase mb-2">Problem Solving Stats</div>
              {codingProfiles.length === 0 && (
                <div className="text-secondary small">No verified platforms yet.</div>
              )}
              <div className="d-flex flex-column gap-2">
                {codingProfiles.map((p) => {
                  const stat = codingStats.find((s) => s.platform === p.platform);
                  return (
                    <div key={p.id} className="d-flex justify-content-between align-items-center small">
                      <div>
                        <span className="fw-semibold text-light text-capitalize">{p.platform}</span>
                        <div className="text-secondary">@{p.handle}</div>
                      </div>
                      <div className="text-end">
                        <div className="text-success fw-semibold">
                          {stat?.total_solved ?? 0}
                          <span className="text-secondary ms-1">qs</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Main content – cards + charts */}
        <div className="col-lg-9">
          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <div className="card bg-black border-secondary rounded-4 h-100 profile-stat-card">
                <div className="card-body">
                  <div className="small text-secondary text-uppercase mb-1">Total Questions</div>
                  <div className="display-6 fw-semibold">{totalSolved}</div>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-black border-secondary rounded-4 h-100 profile-stat-card">
                <div className="card-body">
                  <div className="small text-secondary text-uppercase mb-1">Total Active Days</div>
                  <div className="display-6 fw-semibold">
                    {codingStats.reduce((sum, s) => sum + (s.active_days || 0), 0)}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-black border-secondary rounded-4 h-100 profile-stat-card">
                <div className="card-body">
                  <div className="small text-secondary text-uppercase mb-1">Max Streak</div>
                  <div className="display-6 fw-semibold">
                    {Math.max(...codingStats.map((s) => s.longest_streak || 0), 0)}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card bg-black border-secondary rounded-4 h-100 profile-stat-card">
                <div className="card-body">
                  <div className="small text-secondary text-uppercase mb-1">Placement Score</div>
                  <div className="display-6 fw-semibold">{data.placement_score ?? '—'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-lg-6">
              <div className="card bg-black border-secondary rounded-4 h-100">
                <div className="card-body">
                  <h3 className="h6 mb-3">Problems Solved – Difficulty</h3>
                  <Pie data={difficultyData} />
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="card bg-black border-secondary rounded-4 h-100">
                <div className="card-body">
                  <h3 className="h6 mb-3">Platform-wise Problems</h3>
                  <Bar data={platformData} />
                </div>
              </div>
            </div>
          </div>

          {topicLabels.length > 0 && (
            <div className="card bg-black border-secondary rounded-4 mt-3">
              <div className="card-body">
                <h3 className="h6 mb-3">DSA Topic Analysis</h3>
                <Bar
                  data={{
                    labels: topicLabels,
                    datasets: [
                      {
                        label: 'Questions solved',
                        data: topicValues,
                        backgroundColor: '#0d6efd'
                      }
                    ]
                  }}
                  options={{
                    indexAxis: 'y',
                    plugins: { legend: { display: false } },
                    scales: { x: { ticks: { color: '#adb5bd' } }, y: { ticks: { color: '#adb5bd' } } }
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PublicProfilePage;

