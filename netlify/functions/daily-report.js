import { GoogleGenerativeAI } from "@google/generative-ai"; 
import process from "process";

export default async (req) => {
  // 1. Cek Metode Request (Hanya terima POST)
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    // 2. Ambil data dari Frontend
    // Karena req.body di Netlify Functions bisa berupa stream, kita perlu parse
    const bodyText = await req.text();
    const { userProfile, foodLogs } = JSON.parse(bodyText);

    // 3. Siapkan Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 4. Buat Prompt Rahasia (Instruksi untuk AI)
    const prompt = `
      Peran: Kamu adalah ahli nutrisi pribadi untuk aplikasi "Weigro".
      
      Profil User:
      - Tinggi: ${userProfile.height} cm
      - Berat Awal: ${userProfile.startWeight} kg
      - Target: ${userProfile.goal === 'gain' ? 'Menaikkan Berat Badan' : 'Menurunkan Berat Badan'}
      
      Data Konsumsi Hari Ini:
      ${foodLogs.map(log => `- ${log}`).join('\n')}
      
      Tugas:
      Analisa daftar makanan di atas. Berikan estimasi total kalori dan saran singkat.
      
      Output WAJIB format JSON murni tanpa markdown (jangan pakai \`\`\`json):
      {
        "totalCalories": 0,
        "proteinAnalysis": "Singkat (Rendah/Sedang/Tinggi)",
        "sugarAnalysis": "Singkat (Aman/Berlebih)",
        "verdict": "Kalimat kesimpulan ramah (Max 15 kata)",
        "advice": "Saran aksi konkret untuk besok (Max 15 kata)"
      }
    `;

    // 5. Kirim ke Gemini
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Bersihkan format jika AI bandel ngasih markdown
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();

    // 6. Kirim Balik ke Frontend
    return new Response(cleanedText, {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
};