import { useState, useMemo } from 'react';
import disciplinasData from './data/disciplinas.json';
import { BookOpen, CheckCircle2, History, X } from 'lucide-react';
import { motion } from 'framer-motion';

function App() {
  const [selectedId, setSelectedId] = useState(null);

  // Successores (quem depende da selecionada)
  const getSuccessors = (id, allData) => {
    const direct = allData.filter(d => d.prerequisitos && d.prerequisitos.includes(id));
    let successors = [...direct.map(d => d.id)];
    direct.forEach(d => {
      successors = [...successors, ...getSuccessors(d.id, allData)];
    });
    return [...new Set(successors)];
  };

  // Predecessores (pré-requisitos da selecionada)
  const getPredecessors = (id, allData) => {
    const disciplina = allData.find(d => d.id === id);
    if (!disciplina || !disciplina.prerequisitos) return [];
    let predecessors = [...disciplina.prerequisitos];
    disciplina.prerequisitos.forEach(preId => {
      predecessors = [...predecessors, ...getPredecessors(preId, allData)];
    });
    return [...new Set(predecessors)];
  };

  const successorsIds = useMemo(() => {
    if (!selectedId) return [];
    return getSuccessors(selectedId, disciplinasData);
  }, [selectedId]);

  const predecessorsIds = useMemo(() => {
    if (!selectedId) return [];
    return getPredecessors(selectedId, disciplinasData);
  }, [selectedId]);

  // Agrupar disciplinas por semestre
  const semestres = useMemo(() => {
    const grouped = {};
    for (let i = 1; i <= 10; i++) grouped[i] = [];
    
    disciplinasData.forEach(d => {
      const semNum = (d.ano - 1) * 2 + d.semestre;
      if (grouped[semNum]) grouped[semNum].push(d);
    });
    return grouped;
  }, []);

  const maxRows = useMemo(() => {
    return Math.max(...Object.values(semestres).map(s => s.length));
  }, [semestres]);

  const handleCellClick = (id) => {
    console.log("Clicked:", id);
    setSelectedId(prev => prev === id ? null : id);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900">
      {/* Header Fixo */}
      <header className="w-full bg-white border-b border-slate-300 p-4 sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-800 text-white rounded-lg">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-blue-900 leading-none">AGRONOMIA UNESP</h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Mapa de Dependências</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-800 text-white text-[10px] font-bold rounded">
              SELECIONADA
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500 text-white text-[10px] font-bold rounded">
              LIBERA (SUCESSORA)
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-yellow-400 text-slate-900 text-[10px] font-bold rounded">
              EXIGE (PRÉ-REQUISITO)
            </div>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6 overflow-auto">
        <div className="mx-auto bg-white border-2 border-slate-400 shadow-xl inline-block min-w-full">
          <table className="w-full border-collapse border border-slate-400">
            <thead>
              <tr className="bg-slate-200 border-b-2 border-slate-400">
                {[...Array(10)].map((_, i) => (
                  <th 
                    key={i} 
                    className="w-[180px] min-w-[180px] p-3 text-center border-r-2 border-slate-400 last:border-r-0"
                  >
                    <div className="text-blue-800 text-[9px] font-bold opacity-60">{Math.ceil((i+1)/2)}º ANO</div>
                    <div className="text-slate-900 text-xs font-black">{i + 1}º SEMESTRE</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...Array(maxRows)].map((_, rowIndex) => (
                <tr key={rowIndex} className="border-b border-slate-400 last:border-b-0">
                  {[...Array(10)].map((_, colIndex) => {
                    const semNum = colIndex + 1;
                    const d = semestres[semNum][rowIndex];
                    
                    if (!d) return (
                      <td key={colIndex} className="p-0 border-r border-slate-400 last:border-r-0 bg-slate-50"></td>
                    );

                    const isSelected = selectedId === d.id;
                    const isSuccessor = successorsIds.includes(d.id);
                    const isPredecessor = predecessorsIds.includes(d.id);

                    return (
                      <td 
                        key={colIndex} 
                        onClick={() => handleCellClick(d.id)}
                        className={`
                          p-0 border-r border-slate-400 last:border-r-0 cursor-pointer h-[120px] transition-colors
                          ${isSelected ? 'bg-blue-800 text-white' : 
                            isSuccessor ? 'bg-green-500 text-white' :
                            isPredecessor ? 'bg-yellow-400 text-slate-900' :
                            'bg-white hover:bg-blue-50'}
                        `}
                      >
                        <div className="w-full h-full flex flex-col justify-between p-3">
                          <div className="space-y-1">
                            <div className={`text-[8px] font-mono font-bold ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                              {d.id}
                            </div>
                            <div className="text-[11px] font-black leading-tight uppercase">
                              {d.nome}
                            </div>
                          </div>
                          
                          <div className={`flex items-center justify-between mt-auto pt-2 border-t ${isSelected ? 'border-white/20' : 'border-slate-100'}`}>
                            <span className="text-[9px] font-bold opacity-70">
                              {d.creditos}CR • {d.horas}H
                            </span>
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {selectedId && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-blue-900 text-white px-8 py-4 rounded-full shadow-2xl flex items-center gap-6 z-[100] border border-blue-400 min-w-[320px] justify-between">
          <div className="flex flex-col overflow-hidden">
            <span className="text-[8px] font-black uppercase text-blue-300">Selecionada</span>
            <span className="text-sm font-bold truncate">
              {disciplinasData.find(d => d.id === selectedId)?.nome}
            </span>
          </div>
          <button 
            onClick={() => setSelectedId(null)}
            className="p-2 hover:bg-white/10 rounded-full transition-all"
          >
            <X size={24} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
