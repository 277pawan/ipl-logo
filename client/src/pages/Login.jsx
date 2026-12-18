import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  return (
    <div>
      <AuthForm
        mode="login"
        error={error}
        onSubmit={async ({ email, password }) => {
          setError('');
          try {
            await login(email, password);
            navigate('/');
          } catch (err) {
            setError(err.message);
          }
        }}
      />
      <p className="mt-4 text-center text-sm text-slate-400">
        No account? <Link to="/register" className="text-amber-400 hover:underline">Register</Link>
      </p>
    </div>
  );
}