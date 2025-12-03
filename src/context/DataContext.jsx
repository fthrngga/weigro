import React, { createContext, useState, useEffect, useContext } from 'react';

// Nama kunci untuk penyimpanan di LocalStorage
const STORAGE_KEYS = {
  USER: 'weigro_user',
  TODAY: 'weigro_today_draft',
  HISTORY: 'weigro_history'
};

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  // --- STATE ---
  const [user, setUser] = useState(null);
  const [todayData, setTodayData] = useState({ date: null, logs: [], weight: null });
  const [history, setHistory] = useState([]);
  const [isProcessingAI, setIsProcessingAI] = useState(false);

  // --- INITIALIZATION ---
  useEffect(() => {
    // KITA PINDAHKAN FUNGSI INI KE DALAM USEEFFECT AGAR 'CLEAN'
    const loadData = async () => {
      const localUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER));
      const localToday = JSON.parse(localStorage.getItem(STORAGE_KEYS.TODAY));
      const localHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];

      if (localUser) setUser(localUser);
      if (localHistory) setHistory(localHistory);

      // CEK MIDNIGHT SHIFT
      const currentDate = new Date().toISOString().split('T')[0];

      if (localToday && localToday.date !== currentDate) {
        console.log("Hari baru terdeteksi! Memproses data kemarin...");
        // Kita panggil fungsi helper yang didefinisikan di luar atau di dalam sini
        // Untuk useEffect, kita bisa langsung proses logic di sini atau panggil fungsi luar
        // Agar rapi, kita panggil fungsi processYesterdayData yang kita definisikan lewat useCallback atau refs
        // TAPI, untuk simplifikasi fase ini, kita jalankan logikanya langsung di sini:
        
        // --- LOGIKA PROSES AI DI SINI ---
        if (localToday.logs && localToday.logs.length > 0) {
           // Set flag processing
           // Note: Karena kita di dalam useEffect onMount, state update aman
           setIsProcessingAI(true);
           try {
             // Simulasi Fetch ke Netlify Function (Kita buat fetch real nanti saat UI sudah jadi)
             // Untuk sekarang kita biarkan logic fetch ada di function terpisah agar useEffect tidak kepanjangan
             await processYesterdayData(localToday, localHistory, localUser);
           } catch (e) {
             console.error(e);
           } finally {
             setIsProcessingAI(false);
           }
        }

        // Reset hari ini
        const newDay = { date: currentDate, logs: [], weight: null };
        setTodayData(newDay);
        localStorage.setItem(STORAGE_KEYS.TODAY, JSON.stringify(newDay));
      } else {
        const current = localToday || { date: currentDate, logs: [], weight: null };
        setTodayData(current);
      }
    };

    loadData();
  }, []); // Dependency array kosong artinya hanya jalan sekali saat aplikasi dibuka

  // --- FUNGSI PROSES AI (Dipisahkan agar rapi) ---
  const processYesterdayData = async (yesterdayDraft, currentHistory, currentUser) => {
    try {
      const response = await fetch('/.netlify/functions/daily-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: currentUser,
          foodLogs: yesterdayDraft.logs
        })
      });

      const aiResult = await response.json();
      const newHistoryEntry = {
        date: yesterdayDraft.date,
        logs: yesterdayDraft.logs,
        weight: yesterdayDraft.weight,
        summary: aiResult
      };

      const updatedHistory = [newHistoryEntry, ...currentHistory];
      setHistory(updatedHistory);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Gagal memproses AI:", error);
      // Fallback jika error
      const failedEntry = { ...yesterdayDraft, summary: { verdict: "Gagal koneksi", advice: "Cek internet." } };
      const updatedHistory = [failedEntry, ...currentHistory];
      setHistory(updatedHistory);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));
    }
  };

  // --- ACTIONS ---
  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
  };

  const addFoodLog = (foodText) => {
    const newLogs = [...todayData.logs, foodText];
    const updatedToday = { ...todayData, logs: newLogs };
    setTodayData(updatedToday);
    localStorage.setItem(STORAGE_KEYS.TODAY, JSON.stringify(updatedToday));
  };

  const updateDailyWeight = (weight) => {
    const updatedToday = { ...todayData, weight: parseFloat(weight) };
    setTodayData(updatedToday);
    localStorage.setItem(STORAGE_KEYS.TODAY, JSON.stringify(updatedToday));
  };

  return (
    <DataContext.Provider value={{
      user,
      todayData,
      history,
      isProcessingAI,
      updateUser,
      addFoodLog,
      updateDailyWeight
    }}>
      {children}
    </DataContext.Provider>
  );
};

// PERBAIKAN MERAH: Tambahkan komentar eslint-disable ini
// eslint-disable-next-line react-refresh/only-export-components
export const useData = () => useContext(DataContext);