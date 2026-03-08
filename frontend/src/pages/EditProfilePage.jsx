import React, { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function EditProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      // Retrieve session from localStorage correctly or via supabase client
      const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
      const session = sessionStr ? JSON.parse(sessionStr) : null;
      const token = session?.access_token || '';

      const res = await fetch(`${API_BASE_URL}/api/me/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        setProfile(json.profile);
      } else if (res.status === 404) {
        // Fallback for users with missing profile records
        setProfile({
          username: '',
          registration_number: '',
          full_name: '',
          bio: '',
          course: '',
          section: '',
          batch_year: new Date().getFullYear(),
          is_public: true
        });
      }
      setLoading(false);
    }
    load();
  }, []);

  const handleChange = (e) => {
    setProfile((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTogglePublic = (e) => {
    setProfile((prev) => ({ ...prev, is_public: e.target.checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const token = session?.access_token || '';

    const res = await fetch(`${API_BASE_URL}/api/me/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        username: profile.username,
        registration_number: profile.registration_number,
        full_name: profile.full_name,
        bio: profile.bio,
        course: profile.course,
        section: profile.section,
        batch_year: profile.batch_year,
        is_public: profile.is_public
      })
    });
    setSaving(false);
    if (res.ok) {
      setMessage('Profile updated successfully.');
    } else {
      setMessage('Failed to update profile.');
    }
  };

  if (loading || !profile) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">Edit Profile</h1>
      {message && <div className="alert alert-info">{message}</div>}
      <form onSubmit={handleSubmit} className="card bg-black border-secondary rounded-4 p-4">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              name="full_name"
              value={profile.full_name || ''}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              name="username"
              value={profile.username || ''}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Registration Number</label>
            <input
              type="text"
              className="form-control"
              name="registration_number"
              value={profile.registration_number || ''}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Course</label>
            <input
              type="text"
              className="form-control"
              name="course"
              value={profile.course || ''}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Section</label>
            <input
              type="text"
              className="form-control"
              name="section"
              value={profile.section || ''}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Batch Year</label>
            <input
              type="number"
              className="form-control"
              name="batch_year"
              value={profile.batch_year || ''}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4 d-flex align-items-center">
            <div className="form-check mt-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="isPublic"
                checked={profile.is_public}
                onChange={handleTogglePublic}
              />
              <label className="form-check-label" htmlFor="isPublic">
                Make my profile public
              </label>
            </div>
          </div>
          <div className="col-12">
            <label className="form-label">Bio</label>
            <textarea
              className="form-control"
              rows="3"
              name="bio"
              value={profile.bio || ''}
              onChange={handleChange}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary mt-4" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export default EditProfilePage;

