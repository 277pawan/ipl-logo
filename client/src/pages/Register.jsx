import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  return (
    <div>
      <AuthForm
        mode="register"
        error={error}
        onSubmit={async ({ name, email, password }) => {
          setError('');
          try {
            await register(name, email, password);
            navigate('/');
          } catch (err) {
            setError(err.message);
          }
        }}
      />
      <p className="mt-4 text-center text-sm text-slate-400">
        Already have an account? <Link to="/login" className="text-amber-400 hover:underline">Login</Link>
      </p>
    </div>
  );
}