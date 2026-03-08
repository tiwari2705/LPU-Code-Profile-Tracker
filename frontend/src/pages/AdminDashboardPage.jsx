import React from 'react';

function AdminDashboardPage() {
  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">TPC Admin Dashboard</h1>
      <div className="row g-3">
        <div className="col-md-4">
          <div className="card bg-black border-secondary rounded-4">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-secondary mb-1">Active Students</h2>
              <div className="h3 mb-0">—</div>
              <p className="small text-secondary mb-0">Will show students with recent coding activity.</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-black border-secondary rounded-4">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-secondary mb-1">Average Placement Score</h2>
              <div className="h3 mb-0">—</div>
              <p className="small text-secondary mb-0">Aggregate score across all visible students.</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-black border-secondary rounded-4">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-secondary mb-1">At-Risk Students</h2>
              <div className="h3 mb-0">—</div>
              <p className="small text-secondary mb-0">Students with no activity in the last N days.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;

