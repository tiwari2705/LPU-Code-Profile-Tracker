import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth, supabase } from '../auth/AuthContext';

function Layout({ children }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const isDashboard = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin');

  return (
    <div className="min-vh-100 d-flex flex-column bg-dark text-light">
      <nav className="navbar navbar-expand-lg navbar-dark bg-black border-bottom border-secondary px-3">
        <Link className="navbar-brand fw-bold" to="/">
          LPU Coding Profiles
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/leaderboards">
                Leaderboards
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className="nav-link" to="/dashboard">
                  Student Dashboard
                </Link>
              </li>
            )}
            {isAdmin && (
              <li className="nav-item">
                <Link className="nav-link" to="/admin">
                  TPC Admin
                </Link>
              </li>
            )}
          </ul>
          <ul className="navbar-nav ms-auto">
            {!user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/auth/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary btn-sm" to="/auth/register">
                    Sign Up
                  </Link>
                </li>
              </>
            )}
            {user && (
              <>
                <li className="nav-item d-flex align-items-center me-3">
                  <span className="text-secondary small">
                    {user.email} {isAdmin ? '(TPC)' : '(Student)'}
                  </span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>

      <div className="flex-grow-1 d-flex">
        {isDashboard && (
          <aside className="d-none d-md-block bg-black border-end border-secondary" style={{ width: '220px' }}>
            <div className="p-3">
              {user && !isAdmin && (
                <>
                  <p className="text-uppercase text-secondary small mb-2">Student</p>
                  <ul className="nav nav-pills flex-column gap-1">
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/dashboard">
                        Overview
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/dashboard/profile">
                        Edit Profile
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/dashboard/platforms">
                        Coding Platforms
                      </Link>
                    </li>
                  </ul>
                </>
              )}
              {isAdmin && (
                <>
                  <p className="text-uppercase text-secondary small mt-4 mb-2">TPC / Admin</p>
                  <ul className="nav nav-pills flex-column gap-1">
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/admin">
                        Dashboard
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/admin/students">
                        Students
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/admin/leaderboards">
                        Leaderboards
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-start" to="/admin/analytics">
                        Analytics
                      </Link>
                    </li>
                  </ul>
                </>
              )}
            </div>
          </aside>
        )}
        <main className="flex-grow-1 p-3 p-md-4">{children}</main>
      </div>

      <footer className="bg-black border-top border-secondary text-center py-3 small text-secondary">
        © {new Date().getFullYear()} Lovely Professional University – Coding Profiles Platform
      </footer>
    </div>
  );
}

export default Layout;

