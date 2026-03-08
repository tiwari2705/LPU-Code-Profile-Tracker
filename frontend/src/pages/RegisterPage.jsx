import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../auth/AuthContext';

function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    registrationNumber: '',
    course: '',
    section: '',
    batchYear: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          registration_number: form.registrationNumber,
          course: form.course,
          section: form.section,
          batch_year: form.batchYear
        }
      }
    });

    setLoading(false);
    if (signUpError) {
      setError(signUpError.message);
    } else if (data.user) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card bg-black border-secondary rounded-4 shadow">
            <div className="card-body p-4 p-md-5">
              <h2 className="h4 mb-3 text-center">Student Registration</h2>
              {error && <div className="alert alert-danger">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Registration Number</label>
                    <input
                      type="text"
                      className="form-control"
                      name="registrationNumber"
                      value={form.registrationNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Course</label>
                    <input
                      type="text"
                      className="form-control"
                      name="course"
                      value={form.course}
                      onChange={handleChange}
                      placeholder="e.g. BTech CSE"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Section</label>
                    <input
                      type="text"
                      className="form-control"
                      name="section"
                      value={form.section}
                      onChange={handleChange}
                      placeholder="e.g. K19PD"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Batch / Year of Graduation</label>
                    <input
                      type="number"
                      className="form-control"
                      name="batchYear"
                      value={form.batchYear}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-control"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-100 mt-4" disabled={loading}>
                  {loading ? 'Creating account...' : 'Sign Up'}
                </button>
              </form>
              <p className="mt-3 small text-center text-secondary">
                Already have an account? <Link to="/auth/login">Login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;

