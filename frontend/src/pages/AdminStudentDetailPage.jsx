import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function AdminStudentDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    async function load() {
      const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
      const session = sessionStr ? JSON.parse(sessionStr) : null;
      const token = session?.access_token || '';

      const res = await fetch(`${API_BASE_URL}/api/admin/students/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    }
    load();
  }, [id]);

  if (!data) {
    return <div>Loading...</div>;
  }

  const { profile } = data;

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">Student Detail</h1>
      <div className="card bg-black border-secondary rounded-4">
        <div className="card-body">
          <h2 className="h5 mb-1">
            {profile.full_name} (@{profile.username})
          </h2>
          <div className="small text-secondary mb-2">
            Reg. No.: {profile.registration_number} · {profile.course} · {profile.section} · {profile.batch_year}
          </div>
          <p className="small text-secondary mb-0">
            This view is visible only to TPC admins and includes the private registration number.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminStudentDetailPage;

