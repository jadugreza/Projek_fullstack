import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [listTugas, setListTugas] = useState([]);
  const [inputTugas, setInputTugas] = useState("");
  const [prioritasInput, setPrioritasInput] = useState(2); // Default: Sedang
  const [filter, setFilter] = useState("semua");
  const [idEdit, setIdEdit] = useState(null);
  const [teksEdit, setTeksEdit] = useState("");
  const [notif, setNotif] = useState({ pesan: "", tipe: "" });

  const ambilData = () => {
    fetch('http://localhost:3001/api/tugas')
      .then(res => res.json())
      .then(data => setListTugas(data))
      .catch(err => console.log("Gagal ambil data"));
  }

  useEffect(() => { ambilData(); }, []);

  const tampilkanNotif = (pesan, tipe = "success") => {
    setNotif({ pesan, tipe });
    setTimeout(() => setNotif({ pesan: "", tipe: "" }), 3000);
  };

  const tambahTugas = () => {
    if (!inputTugas) return;
    fetch('http://localhost:3001/api/tugas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        nama_tugas: inputTugas, 
        prioritas: prioritasInput 
      })
    }).then(() => {
      ambilData();
      setInputTugas("");
      tampilkanNotif("Rencana baru ditambahkan! 🚀", "success");
    });
  }

  const toggleSelesai = (id, status) => {
    fetch(`http://localhost:3001/api/tugas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selesai: status === 0 ? 1 : 0 })
    }).then(() => ambilData());
  }

  const hapusTugas = (id) => {
    if (window.confirm("Hapus tugas ini?")) {
      fetch(`http://localhost:3001/api/tugas/${id}`, { method: 'DELETE' })
        .then(() => {
          ambilData();
          tampilkanNotif("Tugas dihapus", "error");
        });
    }
  }

  const simpanEdit = (id) => {
    fetch(`http://localhost:3001/api/tugas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama_tugas: teksEdit })
    }).then(() => {
      ambilData();
      setIdEdit(null);
      tampilkanNotif("Berhasil diubah", "info");
    });
  }

  const tugasTersaring = listTugas.filter((t) => {
    if (filter === "belum") return Number(t.selesai) === 0;
    if (filter === "sudah") return Number(t.selesai) === 1;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 flex justify-center items-start relative overflow-hidden text-slate-200">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-800/40 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl p-8 z-10 border border-slate-700/50 mt-10">
        
        <h1 className="text-3xl font-black text-center mb-8 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent italic">MyTask Priority</h1>

        {/* --- INPUT TUGAS --- */}
        <div className="space-y-4 mb-8">
          <div className="flex gap-2">
            <input 
              className="flex-1 bg-slate-900 border-2 border-slate-700 p-4 rounded-2xl outline-none focus:border-indigo-500 text-slate-100 text-sm" 
              value={inputTugas} 
              onChange={(e)=>setInputTugas(e.target.value)} 
              placeholder="Apa tugas selanjutnya?" 
            />
            <button onClick={tambahTugas} className="bg-indigo-600 hover:bg-indigo-500 text-white w-14 rounded-2xl font-bold text-2xl transition-all hover:scale-105 active:scale-95">+</button>
          </div>

          {/* PILIHAN PRIORITAS */}
          <div className="flex items-center justify-between gap-2 p-1 bg-slate-900 rounded-2xl border border-slate-700">
            {[
              { val: 1, label: 'Tinggi', color: 'bg-rose-500' },
              { val: 2, label: 'Sedang', color: 'bg-amber-500' },
              { val: 3, label: 'Rendah', color: 'bg-sky-500' }
            ].map((p) => (
              <button
                key={p.val}
                onClick={() => setPrioritasInput(p.val)}
                className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all ${
                  prioritasInput === p.val ? `${p.color} text-white shadow-lg` : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {p.label.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* --- LIST TUGAS --- */}
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
          <AnimatePresence mode='popLayout'>
            {tugasTersaring.map((t) => (
              <motion.div 
                key={t.id} 
                layout 
                initial={{opacity:0, x:-10}} 
                animate={{opacity:1, x:0}} 
                exit={{opacity:0, scale:0.8}} 
                className={`group flex items-center justify-between p-5 rounded-3xl border-l-8 transition-all ${
                  t.selesai === 1 
                  ? 'bg-slate-900/40 border-slate-700' 
                  : 'bg-slate-800 border-slate-700 shadow-lg' // Pakai bg-slate-800 agar kotak terlihat
}`}
              >
                {idEdit === t.id ? (
                  <div className="flex flex-1 gap-2">
                    <input className="flex-1 border-b-2 border-indigo-500 outline-none bg-transparent font-bold text-indigo-400" value={teksEdit} onChange={(e)=>setTeksEdit(e.target.value)} autoFocus />
                    <button onClick={()=>simpanEdit(t.id)} className="text-indigo-400 font-black text-xs">OK</button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col flex-1 cursor-pointer" onClick={()=>toggleSelesai(t.id, t.selesai)}>
                      <span className={`font-bold text-sm ${t.selesai === 1 ? 'text-slate-600 line-through' : 'text-white'}`}>
                        {t.nama_tugas}
                        </span>
                      <span className={`text-[9px] font-black uppercase tracking-widest mt-1 ${
                        t.prioritas === 1 ? 'text-rose-400' : t.prioritas === 3 ? 'text-sky-400' : 'text-amber-400'
                        }`}>
                          {t.prioritas === 1 ? '!!! High Priority' : t.prioritas === 3 ? 'Low Priority' : 'Medium Priority'}
                          </span>
                    </div>

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={()=>{setIdEdit(t.id); setTeksEdit(t.nama_tugas)}} className="text-indigo-400 hover:text-indigo-200 text-[10px] font-black">EDIT</button>
                      <button onClick={()=>hapusTugas(t.id)} className="text-rose-500 hover:text-rose-300 text-[10px] font-black">HAPUS</button>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Notifikasi */}
      <AnimatePresence>
        {notif.pesan && (
          <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0}} className="fixed bottom-10 bg-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-xl z-[9999]">
            {notif.pesan}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;