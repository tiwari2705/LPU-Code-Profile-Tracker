import React, { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const PLATFORMS = ['leetcode', 'codechef', 'codeforces', 'hackerrank', 'gfg'];

function PlatformLinkingPage() {
  const [platforms, setPlatforms] = useState({});

  useEffect(() => {
    // In a full implementation, fetch existing coding_profiles here.
  }, []);

  const handleChange = (platform, value) => {
    setPlatforms((prev) => ({
      ...prev,
      [platform]: { ...(prev[platform] || {}), handle: value }
    }));
  };

  const handleSave = async (platform) => {
    const entry = platforms[platform];
    if (!entry?.handle) {
      alert('Please enter a username or profile URL');
      return;
    }

    const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const token = session?.access_token || '';

    try {
      const res = await fetch(`${API_BASE_URL}/api/profile/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ platform, profileUrl: entry.handle })
      });

      const json = await res.json();
      if (res.ok) {
        setPlatforms((prev) => ({
          ...prev,
          [platform]: { ...prev[platform], verification_code: json.verificationToken, instructions: json.instructions, is_verified: json.profile.is_verified }
        }));
      } else {
        alert(json.error || 'Failed to generate code');
      }
    } catch (err) {
      alert('Connection error. Please try again.');
    }
  };

  const handleVerify = async (platform) => {
    const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const token = session?.access_token || '';

    const res = await fetch(`${API_BASE_URL}/api/profile/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ platform })
    });
    if (res.ok) {
      const json = await res.json();
      setPlatforms((prev) => ({
        ...prev,
        [platform]: { ...prev[platform], is_verified: json.profile.is_verified }
      }));
      alert(`${platform} profile verified successfully!`);
    } else {
      const err = await res.json();
      alert(err.error || 'Verification failed');
    }
  };

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">Coding Platforms</h1>
      <p className="text-secondary small mb-4">
        Link and verify your competitive programming profiles. Verification is done by placing a temporary code in your
        public profile bio or name – no passwords are ever requested.
      </p>
      <div className="row g-3">
        {PLATFORMS.map((platform) => {
          const entry = platforms[platform] || {};
          return (
            <div className="col-md-6 col-lg-4" key={platform}>
              <div className="card bg-black border-secondary rounded-4 h-100">
                <div className="card-body">
                  <h2 className="h6 text-uppercase mb-2">{platform}</h2>
                  <div className="mb-2">
                    <label className="form-label small">Username / Handle</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={entry.handle || ''}
                      onChange={(e) => handleChange(platform, e.target.value)}
                    />
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => handleSave(platform)}>
                    Save &amp; Generate Code
                  </button>
                  {entry.is_verified ? (
                    <div className="mt-3 badge bg-success">Verified</div>
                  ) : entry.verification_code ? (
                    <div className="mt-3 small">
                      <div className="text-secondary mb-1">Verification Code</div>
                      <code className="d-inline-block bg-dark px-2 py-1 rounded-3">{entry.verification_code}</code>
                      <p className="mt-2 text-secondary">
                        {entry.instructions ||
                          'Add this code to your profile bio or name, then click "Check Verification".'}
                      </p>
                      <button className="btn btn-outline-primary btn-sm mt-1" onClick={() => handleVerify(platform)}>
                        Check Verification
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PlatformLinkingPage;

