import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Scale } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 relative z-10">
      <div className="glass w-full max-w-md p-10 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-500 to-transparent"></div>
        
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 bg-white flex items-center justify-center rounded-sm mb-6">
            <div className="w-6 h-6 border-2 border-black"></div>
          </div>
          <h1 className="text-2xl font-bold tracking-tighter uppercase">Join Network</h1>
          <p className="text-white/40 mt-3 text-center text-[10px] font-mono uppercase tracking-widest">
            Initialize New Legal Analysis Node
          </p>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg mb-6 text-[10px] font-mono uppercase tracking-widest text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-2">Operator Name</label>
            <input
              type="text"
              required
              className="w-full bg-white/5 px-4 py-3 border border-white/10 rounded-lg focus:border-brand-500 outline-none transition-all text-sm placeholder:text-white/10"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-2">Identifier (Email)</label>
            <input
              type="email"
              required
              className="w-full bg-white/5 px-4 py-3 border border-white/10 rounded-lg focus:border-brand-500 outline-none transition-all text-sm placeholder:text-white/10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@intelligence.in"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-2">Access Key (Password)</label>
            <input
              type="password"
              required
              className="w-full bg-white/5 px-4 py-3 border border-white/10 rounded-lg focus:border-brand-500 outline-none transition-all text-sm placeholder:text-white/10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-white text-black hover:bg-brand-500 hover:text-white font-bold py-3 px-4 rounded-lg transition-all uppercase tracking-widest text-xs"
          >
            Create Node
          </button>
        </form>

        <p className="mt-8 text-center text-[10px] font-mono text-white/30 uppercase tracking-widest">
          Existing operator?{' '}
          <Link to="/login" className="text-brand-500 font-bold hover:text-white transition-colors">
            Access Terminal
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
