import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './Auth.module.css';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm]     = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      toast.success('Account created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>🎵 Moodify</div>
        <h1 className={styles.heading}>Create your account</h1>

        <form onSubmit={handle} className={styles.form}>
          <label className={styles.label}>Username</label>
          <input
            className={styles.input}
            type="text" required minLength={3} autoComplete="username"
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
          />
          <label className={styles.label}>Email</label>
          <input
            className={styles.input}
            type="email" required autoComplete="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
          <label className={styles.label}>Password</label>
          <input
            className={styles.input}
            type="password" required minLength={6} autoComplete="new-password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
          <button className={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Sign Up'}
          </button>
        </form>

        <p className={styles.switch}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
