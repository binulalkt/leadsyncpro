import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Filter } from 'lucide-react';

export default function Login() {
  const { loginWithGoogle } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center flex-col items-center">
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center mb-4">
              <Filter className="mr-3 text-blue-600 w-10 h-10" /> LeadSync Pro
            </h1>
            <p className="text-slate-500 text-center text-sm font-medium">Your Ultimate Solo Sales Pipeline</p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl border border-slate-100 sm:rounded-2xl sm:px-10">
          <p className="text-center text-slate-800 font-bold text-lg mb-6">Gain Absolute Clarity On Your Deals</p>
          <button
            onClick={loginWithGoogle}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    </div>
  );
}
