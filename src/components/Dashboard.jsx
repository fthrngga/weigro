import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Plus, History, Utensils, Scale, ChevronDown } from 'lucide-react';

export default function Dashboard() {
  const { user, todayData, history, addFoodLog, updateDailyWeight } = useData();
  const [activeTab, setActiveTab] = useState('today'); // 'today' or 'history'
  const [inputText, setInputText] = useState('');
  const [showWeightModal, setShowWeightModal] = useState(!todayData.weight); // Muncul jika berat belum diisi

  const handleSend = () => {
    if (!inputText.trim()) return;
    addFoodLog(inputText);
    setInputText('');
  };

  const handleWeightSubmit = (e) => {
    e.preventDefault();
    const w = e.target.weight.value;
    if (w) {
      updateDailyWeight(w);
      setShowWeightModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-24 relative overflow-hidden">
      
      {/* HEADER */}
      <div className="bg-white p-6 rounded-b-3xl shadow-sm sticky top-0 z-10">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-gray-500 text-sm">Halo, {user.name} 👋</h2>
            <p className="text-xl font-bold text-gray-800">
              {activeTab === 'today' ? 'Jurnal Hari Ini' : 'Riwayat Nutrisi'}
            </p>
          </div>
          <div className="bg-gray-100 p-1 rounded-lg flex">
            <button 
              onClick={() => setActiveTab('today')}
              className={`p-2 rounded-md transition-all ${activeTab === 'today' ? 'bg-white shadow text-purple-600' : 'text-gray-400'}`}
            >
              <Utensils size={20} />
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`p-2 rounded-md transition-all ${activeTab === 'history' ? 'bg-white shadow text-purple-600' : 'text-gray-400'}`}
            >
              <History size={20} />
            </button>
          </div>
        </div>

        {/* STATUS BAR (Berat Badan & Goal) */}
        {activeTab === 'today' && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            <div className="bg-purple-50 px-4 py-2 rounded-xl flex items-center gap-2 border border-purple-100 min-w-max">
              <Scale size={16} className="text-purple-500"/>
              <span className="text-sm font-semibold text-purple-700">
                {todayData.weight ? `${todayData.weight} kg` : 'Belum timbang'}
              </span>
            </div>
            <div className="bg-blue-50 px-4 py-2 rounded-xl flex items-center gap-2 border border-blue-100 min-w-max">
              <span className="text-sm font-semibold text-blue-700">
                Target: {user.goal === 'lose' ? 'Turun BB' : 'Naik BB'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* CONTENT AREA */}
      <div className="p-4 max-w-md mx-auto">
        <AnimatePresence mode='wait'>
          
          {/* TAB: TODAY (Input Makanan) */}
          {activeTab === 'today' && (
            <motion.div 
              key="today"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {todayData.logs.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                  <Utensils size={48} className="mx-auto mb-2 text-gray-300" />
                  <p>Belum ada makanan tercatat hari ini.</p>
                  <p className="text-sm">Tulis apa yang kamu makan di bawah.</p>
                </div>
              ) : (
                todayData.logs.map((log, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-3"
                  >
                    <div className="bg-purple-100 p-2 rounded-full mt-1">
                      <Utensils size={16} className="text-purple-600" />
                    </div>
                    <p className="text-gray-700 leading-relaxed">{log}</p>
                  </motion.div>
                ))
              )}
              
              {/* Spacer agar konten tidak tertutup input bar */}
              <div className="h-20"></div>
            </motion.div>
          )}

          {/* TAB: HISTORY (Laporan AI) */}
          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {history.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                  <p>Belum ada riwayat. Laporan akan muncul besok!</p>
                </div>
              ) : (
                history.map((day, idx) => (
                  <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="bg-gray-50 p-3 border-b border-gray-100 flex justify-between">
                      <span className="font-bold text-gray-600">{day.date}</span>
                      <span className="text-sm text-gray-400">{day.weight ? `${day.weight} kg` : '-'}</span>
                    </div>
                    
                    {/* HASIL ANALISA AI */}
                    <div className="p-4 space-y-3">
                      {day.summary?.totalCalories ? (
                         <>
                           <div className="flex justify-between items-end">
                             <div>
                               <p className="text-xs text-gray-400 uppercase tracking-wider">Total Kalori</p>
                               <p className="text-3xl font-bold text-gray-800">{day.summary.totalCalories}</p>
                             </div>
                             <div className="text-right">
                               <span className={`px-2 py-1 rounded text-xs font-bold ${day.summary.sugarAnalysis?.includes('Aman') ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                 {day.summary.sugarAnalysis || 'Analisa Gula'}
                               </span>
                             </div>
                           </div>
                           
                           <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                              <p className="text-sm text-purple-800 font-medium">💡 {day.summary.verdict}</p>
                           </div>
                           
                           <div className="text-sm text-gray-600 italic">
                             "{day.summary.advice}"
                           </div>
                         </>
                      ) : (
                        <p className="text-sm text-red-400">Gagal memuat analisa AI (Offline/Error).</p>
                      )}
                    </div>
                    
                    {/* Toggle Detail Makanan */}
                    <details className="group px-4 pb-4">
                      <summary className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer list-none">
                        <ChevronDown size={14} className="group-open:rotate-180 transition-transform" />
                        Lihat detail makanan
                      </summary>
                      <ul className="mt-2 text-sm text-gray-500 pl-4 list-disc space-y-1">
                        {day.logs.map((l, i) => <li key={i}>{l}</li>)}
                      </ul>
                    </details>
                  </div>
                ))
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* INPUT BAR (Hanya muncul di Tab Today) */}
      {activeTab === 'today' && (
        <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 p-4 pb-6 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-md mx-auto flex gap-2">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Contoh: Makan nasi padang pake ayam..."
              className="flex-1 bg-gray-100 text-gray-900 placeholder-gray-400 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={!inputText}
              className="bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-xl disabled:opacity-50 disabled:scale-95 transition-all shadow-lg shadow-purple-500/30"
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      )}

      {/* MODAL BERAT BADAN (Jika belum isi hari ini) */}
      {showWeightModal && activeTab === 'today' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
          >
            <div className="text-center mb-6">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Scale className="text-purple-600" size={32} />
              </div>
              <h2 className="text-xl font-bold">Cek Berat Badan</h2>
              <p className="text-gray-500 text-sm">Mari pantau progress harianmu.</p>
            </div>
            
            <form onSubmit={handleWeightSubmit}>
              <div className="flex items-center justify-center gap-2 mb-6">
                <input 
                  type="number" step="0.1" name="weight" autoFocus
                  className="text-4xl font-bold text-center w-32 border-b-2 border-purple-200 focus:border-purple-600 focus:outline-none py-2 text-purple-900"
                  placeholder="00.0"
                />
                <span className="text-gray-400 font-medium pt-4">kg</span>
              </div>
              
              <div className="space-y-3">
                <button type="submit" className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition-colors">
                  Simpan
                </button>
                <button type="button" onClick={() => setShowWeightModal(false)} className="w-full py-3 text-gray-400 hover:text-gray-600 text-sm">
                  Lewati dulu
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}