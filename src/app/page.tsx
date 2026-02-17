'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Home() {
  const [selectedRole, setSelectedRole] = useState<'farmer' | 'dealer' | 'consumer' | null>(null);

  const roles = [
    {
      id: 'farmer',
      title: 'Farmer',
      description: 'Bid your crops and get AI-based crop advisory',
      icon: '🌾',
    },
    {
      id: 'dealer',
      title: 'Dealer',
      description: 'Buy from farmers and sell to consumers',
      icon: '🏪',
    },
    {
      id: 'consumer',
      title: 'Consumer',
      description: 'Browse and buy fresh produce',
      icon: '🛒',
    },
  ] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-green-900 mb-4">FarmFrenzy</h1>
          <p className="text-xl text-gray-700 mb-2">Connecting Farmers, Dealers, and Consumers</p>
          <p className="text-gray-600">Select your role to get started</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={`p-8 rounded-xl transition-all transform hover:scale-105 ${
                selectedRole === role.id
                  ? 'bg-green-600 text-white shadow-xl border-2 border-green-700'
                  : 'bg-white text-gray-900 shadow-lg border-2 border-transparent hover:shadow-xl'
              }`}
            >
              <div className="text-5xl mb-4">{role.icon}</div>
              <h2 className="text-2xl font-bold mb-3">{role.title}</h2>
              <p className={selectedRole === role.id ? 'text-green-100' : 'text-gray-600'}>
                {role.description}
              </p>
            </button>
          ))}
        </div>

        {selectedRole && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={`/auth/login?role=${selectedRole}`}
              className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition text-center"
            >
              Sign In
            </Link>
            <Link
              href={`/auth/signup?role=${selectedRole}`}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition text-center"
            >
              Sign Up
            </Link>
          </div>
        )}

        {!selectedRole && (
          <div className="text-center text-gray-500">
            <p>👆 Select a role above to continue</p>
          </div>
        )}
      </div>
    </div>
  );
}
