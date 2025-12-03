import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Target, Activity, User, Ruler, Weight } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function Onboarding() {
  const { updateUser } = useData();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', age: '', gender: 'male',
    height: 160, start_weight: 50, goal: 'lose'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => setStep(step + 1);
  
  const handleFinish = () => {
    // Hitung BMI Awal
    const heightM = formData.height / 100;
    const bmi = (formData.start_weight / (heightM * heightM)).toFixed(1);
    
    // Simpan ke Context (Global)
    updateUser({ ...formData, bmi_initial: bmi });
  };

  // Variasi Animasi
  const slideVariants = {
    hidden: { x: 50, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { duration: 0.4, type: "spring" } },
    exit: { x: -50, opacity: 0, transition: { duration: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black text-white flex items-center justify-center p-6 overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-purple-500 rounded-full blur-[100px] opacity-30"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-30"></div>

      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode='wait'>
          
          {/* STEP 1: GOAL SELECTION */}
          {step === 1 && (
            <motion.div key="step1" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
              <h1 className="text-3xl font-bold mb-2">Hai! 👋</h1>
              <p className="text-gray-300 mb-8">Apa fokus utama kamu saat ini?</p>
              
              <div className="space-y-4">
                {['lose', 'gain'].map((g) => (
                  <button
                    key={g}
                    onClick={() => { setFormData({...formData, goal: g}); handleNext(); }}
                    className="w-full p-6 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/10 hover:bg-white/20 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${g === 'lose' ? 'bg-orange-500' : 'bg-green-500'}`}>
                        <Target size={24} className="text-white" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-bold text-lg">{g === 'lose' ? 'Turun Berat Badan' : 'Naik Berat Badan'}</h3>
                        <p className="text-sm text-gray-400">Saya ingin badan lebih ideal</p>
                      </div>
                    </div>
                    <ChevronRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 2: PERSONAL DATA */}
          {step === 2 && (
            <motion.div key="step2" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
              <h1 className="text-3xl font-bold mb-2">Kenalan Dulu</h1>
              <p className="text-gray-300 mb-8">Agar AI bisa menghitung nutrisi dengan tepat.</p>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Nama Panggilan</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-gray-500" size={20} />
                    <input 
                      name="name" value={formData.name} onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-12 focus:outline-none focus:border-purple-500 transition-colors"
                      placeholder="Alex"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm text-gray-400 mb-2">Umur</label>
                    <input 
                      name="age" type="number" value={formData.age} onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-center focus:outline-none focus:border-purple-500"
                      placeholder="20"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm text-gray-400 mb-2">Gender</label>
                    <select 
                      name="gender" value={formData.gender} onChange={handleChange}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-center focus:outline-none focus:border-purple-500 text-white [&>option]:text-black"
                    >
                      <option value="male">Pria</option>
                      <option value="female">Wanita</option>
                    </select>
                  </div>
                </div>

                <button 
                  onClick={handleNext} disabled={!formData.name || !formData.age}
                  className="w-full mt-4 bg-purple-600 hover:bg-purple-700 p-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Lanjut <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: METRICS */}
          {step === 3 && (
            <motion.div key="step3" variants={slideVariants} initial="hidden" animate="visible" exit="exit">
               <h1 className="text-3xl font-bold mb-2">Data Fisik</h1>
               <p className="text-gray-300 mb-8">Geser slider untuk menyesuaikan.</p>

               <div className="space-y-8">
                 {/* Height Slider */}
                 <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Ruler size={20} /> Tinggi
                      </div>
                      <span className="text-2xl font-bold text-purple-400">{formData.height} <span className="text-sm text-gray-500">cm</span></span>
                    </div>
                    <input 
                      type="range" min="100" max="220" 
                      name="height" value={formData.height} onChange={handleChange}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                 </div>

                 {/* Weight Slider */}
                 <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Weight size={20} /> Berat Saat Ini
                      </div>
                      <span className="text-2xl font-bold text-blue-400">{formData.start_weight} <span className="text-sm text-gray-500">kg</span></span>
                    </div>
                    <input 
                      type="range" min="30" max="150" 
                      name="start_weight" value={formData.start_weight} onChange={handleChange}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                 </div>

                 <button 
                  onClick={handleFinish}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 p-4 rounded-xl font-bold text-lg shadow-lg shadow-purple-500/30 transition-all"
                >
                  Mulai Perjalanan 🚀
                </button>
               </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}