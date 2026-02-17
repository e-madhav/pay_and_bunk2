'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signupWithEmail, UserRole } from '@/lib/auth-actions';

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') as UserRole | null;

  const [form, setForm] = useState({
    username: '',
    email: '',
    pinCode: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600 font-medium">Invalid role</p>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    const res = await signupWithEmail({
      email: form.email,
      password: form.password,
      username: form.username,
      pinCode: form.pinCode,
      role,
    });

    if (!res.success) {
      setError(res.error ?? 'Signup failed');
      return;
    }

    router.push(`/${role}/dashboard`);
  } catch {
    setError('Unexpected error');
  } finally {
    setLoading(false); // 🔥 GUARANTEED
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">
          Create Account
        </h1>

        <p className="text-center text-sm text-gray-500">
          Signing up as <span className="font-medium">{role}</span>
        </p>

        <input
          name="username"
          placeholder="Username"
          className="w-full border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={handleChange}
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          className="w-full border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={handleChange}
        />

        <input
          name="pinCode"
          placeholder="PIN Code"
          className="w-full border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          className="w-full border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={handleChange}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          className="w-full border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onChange={handleChange}
        />

        {error && (
          <p className="text-sm text-red-600 text-center">{error}</p>
        )}

        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md font-medium hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <p className="text-sm text-center">
          Already have an account?{' '}
          <Link
            href={`/auth/login?role=${role}`}
            className="text-blue-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}