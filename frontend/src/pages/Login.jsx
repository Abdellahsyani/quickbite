import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import api from '../api'; // Your axios setup

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    // 1. STOPS THE PAGE FROM REFRESHING!
    e.preventDefault();
    setError('');

    try {
      // 2. Call actual Express backend
      const response = await api.post('/auth/login', { email, password });

      // 3. Save the token and role EXACTLY as ProtectedRoute expects them
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', user.role); // Make sure your backend sends the role here!
      localStorage.setItem('restaurantId', user.restaurantId);

      // 4. Send them to the correct page based on their job title
      if (user.role === 'admin') {
        navigate('/AdminDashboard');
      } else if (user.role === 'moderator') {
        navigate('/moderator');
      } else {
        navigate('/kitchen');
      }

    } catch (err) {
      console.error("Login failed:", err);
      // Show the error message from the backend, or a generic one
      setError(err.response?.data?.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-surface rounded-3xl shadow-xl border border-line p-5 sm:p-8">

        <div className="w-16 h-16 bg-tint rounded-2xl flex items-center justify-center mb-6 shadow-inner">
          <Lock size={32} className="text-burgundy" />
        </div>

        <h2 className="font-heading text-3xl font-bold text-ink mb-2">Staff Portal</h2>
        <p className="text-muted font-medium mb-8">Sign in to access your dashboard.</p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">
            {error}
          </div>
        )}

        {/* The onSubmit MUST point to handleLogin */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-muted mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-subtle" size={20} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-paper border border-line rounded-xl outline-none focus:bg-surface focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 transition-all font-medium text-ink"
                placeholder="admin@restaurant.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-muted mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-subtle" size={20} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-paper border border-line rounded-xl outline-none focus:bg-surface focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 transition-all font-medium text-ink"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gold hover:bg-gold-hover text-ink font-bold py-3.5 rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 mt-2"
          >
            Sign In <ArrowRight size={18} />
          </button>
        </form>

      </div>
    </div>
  );
}
