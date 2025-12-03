import React from 'react';
import { useData } from './context/DataContext';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';

function App() {
  const { user, isProcessingAI } = useData();

  // 1. Tampilan Loading saat AI sedang berpikir (Midnight Shift)
  if (isProcessingAI) {
    return (
      <div className="min-h-screen bg-purple-900 flex flex-col items-center justify-center text-white p-6 text-center">
        <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold mb-2">Menyiapkan Hari Baru...</h2>
        <p className="text-purple-200">AI sedang menganalisa nutrisi kamu kemarin.</p>
      </div>
    );
  }

  // 2. Jika belum ada user, tampilkan Onboarding
  if (!user) {
    return <Onboarding />;
  }

  // 3. Jika sudah ada user, tampilkan Dashboard Utama
  return <Dashboard />;
}

export default App;