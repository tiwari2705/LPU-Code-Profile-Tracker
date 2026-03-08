import React from 'react';
import { Link } from 'react-router-dom';

function LandingPage() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card bg-black text-light shadow-lg border-secondary rounded-4">
            <div className="card-body p-4 p-md-5">
              <h1 className="display-5 fw-bold mb-3 text-gradient">LPU Student Coding Profiles</h1>
              <p className="lead text-secondary">
                Unified coding profiles and placement-focused analytics for Lovely Professional University students and
                the Training & Placement Cell.
              </p>
              <div className="d-flex flex-wrap gap-2 mt-4">
                <Link to="/auth/register" className="btn btn-primary btn-lg">
                  Create Student Profile
                </Link>
                <Link to="/leaderboards" className="btn btn-outline-light btn-lg">
                  View Leaderboards
                </Link>
              </div>
              <hr className="border-secondary my-4" />
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="small text-secondary text-uppercase mb-1">Students</div>
                  <p className="mb-0 text-light">
                    Connect LeetCode, CodeChef, Codeforces, HackerRank, and GFG to build a verified coding portfolio.
                  </p>
                </div>
                <div className="col-md-4">
                  <div className="small text-secondary text-uppercase mb-1">TPC</div>
                  <p className="mb-0 text-light">
                    Discover, compare, and shortlist students using placement readiness scores and rich analytics.
                  </p>
                </div>
                <div className="col-md-4">
                  <div className="small text-secondary text-uppercase mb-1">Public</div>
                  <p className="mb-0 text-light">
                    Explore public coding profiles and leaderboards that highlight consistent, high-quality coding
                    practice.
                  </p>
                </div>
              </div>
              <p className="mt-4 small text-secondary">
                Note: GitHub integration and AI-based insights are considered future scope and are not part of this
                version.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;

