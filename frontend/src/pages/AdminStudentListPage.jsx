import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function AdminStudentListPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      const sessionStr = localStorage.getItem('sb-bqkptbxiberdtdktpoxg-auth-token');
      const session = sessionStr ? JSON.parse(sessionStr) : null;
      const token = session?.access_token || '';

      const res = await fetch(`${API_BASE_URL}/api/admin/students`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        setStudents(json);
      }
    }
    load();
  }, []);

  const filtered = students.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.full_name.toLowerCase().includes(q) ||
      s.username.toLowerCase().includes(q) ||
      s.registration_number.toLowerCase().includes(q)
    );
  });

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">Students</h1>
      <div className="card bg-black border-secondary rounded-4">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, username, or reg. no."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-dark table-striped mb-0 align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Registration No.</th>
                  <th>Course</th>
                  <th>Section</th>
                  <th>Batch</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>{s.full_name}</td>
                    <td>@{s.username}</td>
                    <td>{s.registration_number}</td>
                    <td>{s.course}</td>
                    <td>{s.section}</td>
                    <td>{s.batch_year}</td>
                    <td>
                      <Link to={`/admin/students/${s.id}`} className="btn btn-sm btn-outline-light">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-secondary">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminStudentListPage;

