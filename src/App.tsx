import { useState } from "react";
import { quantumPlan } from "./data/planData";
import QuantumTesseract from "./components/QuantumTesseract";
import QuantumSimulator from "./components/QuantumSimulator";
import AIAdvisor from "./components/AIAdvisor";
import { SimState } from "./types";
import { 
  Atom, 
  Layers, 
  HelpCircle, 
  Compass, 
  Clock, 
  AlertTriangle, 
  BookOpen, 
  CheckCircle,
  Binary,
  GitCommit,
  Sparkles,
  RefreshCw
} from "lucide-react";

export default function App() {
  // Dimensional configuration state (shared between tesseract, simulator and AI consult)
  const [dimProjection, setDimProjection] = useState<number>(11);

  // Simulation state
  const [simState, setSimState] = useState<SimState>({
    numQudits: 6,
    quditLevels: 4, // 4-level ququats
    coherenceTimeRatio: 3.5,
    errorRate: 0.02,
    dimensionalProjection: dimProjection
  });

  // Keep simulator's dim projection in sync
  const handleDimChange = (val: number) => {
    setDimProjection(val);
    setSimState(prev => ({
      ...prev,
      dimensionalProjection: val
    }));
  };

  // Phase selection state for step-by-step plan explorer
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState<number>(0);
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);

  const activePhase = quantumPlan[selectedPhaseIdx];
  const activeStep = activePhase.steps[selectedStepIdx] || activePhase.steps[0];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 quantum-grid flex flex-col selection:bg-teal-500 selection:text-gray-950">
      
      {/* Upper Glowing Navigation Panel */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50 px-4 md:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-teal-500/15 border border-teal-500/30 text-teal-400 font-bold shadow-sm shadow-teal-500/20">
            <Atom className="w-6 h-6 animate-spin" style={{ animationDuration: "12s" }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-bold text-lg md:text-xl text-teal-400 tracking-tight glow-text-teal">
                Квантовый Архитектор Хранилищ
              </h1>
              <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-md px-1.5 py-0.5 font-mono select-none">
                v1.1-Supra
              </span>
            </div>
            <p className="font-sans text-xs text-gray-400 mt-0.5">
              Интерактивный симулятор, планировщик и ИИ-анализатор облачной памяти высших измерений
            </p>
          </div>
        </div>

        {/* Global dimensions sliders in header */}
        <div className="flex items-center gap-4 bg-gray-900/60 border border-gray-800 rounded-lg p-2 px-3">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-gray-400 flex items-center gap-1">
              <Compass className="w-3 h-3 text-teal-400" />
              РАЗМЕРНОСТЬ ПРОСТРАНСТВА (M-THEORY):
            </span>
            <span className="text-xs font-mono text-white font-bold text-right">
              {dimProjection} измерений Калаби-Яу
            </span>
          </div>
          <input
            type="range"
            min="3"
            max="11"
            step="1"
            value={dimProjection}
            onChange={(e) => handleDimChange(parseInt(e.target.value))}
            className="w-24 md:w-32 accent-teal-500 bg-gray-800 h-1 rounded cursor-pointer"
          />
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Simulation Tools (Grid Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Tesseract visualization canvas */}
          <QuantumTesseract dimProjection={dimProjection} />

          {/* Interactive mathematical simulator state */}
          <QuantumSimulator simState={simState} setSimState={setSimState} />
          
        </div>

        {/* Right Column: Master Step-by-Step Plan Explorer & AI Engine (Grid Span 7) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* The Core 5-Phase Quantum Storage Creation Plan */}
          <div id="quantum-plan-card" className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-5 glow-teal">
            <div className="flex items-center gap-2.5 mb-4 justify-between border-b border-gray-900 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-teal-400" />
                <h3 className="font-sans font-semibold text-lg text-teal-400">
                  План Создания Квантового Хранилища
                </h3>
              </div>
              <span className="text-xs font-mono text-gray-500">
                4-ФАЗНАЯ КАРТА ДОРОГ
              </span>
            </div>

            {/* Phase Selector Tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-gray-900 select-none scrollbar-thin">
              {quantumPlan.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedPhaseIdx(idx);
                    setSelectedStepIdx(0); // reset active step in phase
                  }}
                  className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-all duration-200 ${
                    selectedPhaseIdx === idx
                      ? "bg-teal-500/10 border border-teal-500/40 text-teal-300"
                      : "bg-transparent border border-transparent text-gray-400 hover:text-white"
                  }`}
                >
                  <span className="font-mono block text-[10px] text-teal-500">Фаза {p.phaseNumber}</span>
                  <span className="font-sans font-semibold truncate max-w-[130px] block">{p.phaseName.split(" ")[0]}...</span>
                </button>
              ))}
            </div>

            {/* Active Phase summary */}
            <div className="bg-teal-950/5 border border-teal-900/10 rounded-lg p-3 my-4">
              <h4 className="text-xs font-mono text-teal-400 uppercase tracking-wide">Главная Цель Фазы {activePhase.phaseNumber}:</h4>
              <p className="text-xs text-gray-300 leading-relaxed mt-1 font-sans">{activePhase.goal}</p>
            </div>

            {/* Split layout: Substeps of Phase and details */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              
              {/* Left inner Col: Step Buttons */}
              <div className="md:col-span-4 flex flex-col gap-1.5 border-r border-gray-900 pr-2">
                <span className="text-[10px] font-mono text-gray-500 font-bold tracking-wider uppercase mb-1">
                  Шаги фазы:
                </span>
                {activePhase.steps.map((st, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => setSelectedStepIdx(sIdx)}
                    className={`text-left p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                      selectedStepIdx === sIdx
                        ? "bg-purple-600/15 border-purple-500/60 text-purple-300 glow-purple"
                        : "bg-gray-900/40 border-gray-800/40 text-gray-400 hover:border-gray-700/60 hover:text-gray-200"
                    }`}
                  >
                    <div className="font-mono text-[9px] text-gray-500 uppercase">{st.codename}</div>
                    <div className="font-sans font-medium mt-0.5 mt-1 line-clamp-2">{st.title}</div>
                  </button>
                ))}
              </div>

              {/* Right inner Col: Active Step Details view */}
              <div className="md:col-span-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 font-semibold uppercase">
                      {activeStep.codename}
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      activeStep.difficulty === "Высокая" 
                        ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                        : activeStep.difficulty === "Экстремальная"
                        ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                        : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                    }`}>
                      Сложность: {activeStep.difficulty}
                    </span>
                  </div>

                  <h3 className="font-sans font-bold text-sm text-white mb-2 leading-tight">
                    {activeStep.title}
                  </h3>

                  {/* Scientific proof snippet */}
                  <div className="bg-gray-900/60 border border-gray-850 p-3 rounded-lg mb-3">
                    <span className="text-[9px] font-mono font-bold text-teal-400 uppercase tracking-widest flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      Научное Обоснование Человечества:
                    </span>
                    <p className="text-[11px] text-gray-300 leading-normal mt-1 italic">
                      «{activeStep.scientificBasis}»
                    </p>
                  </div>

                  {/* Detailed Description */}
                  <div className="mb-4">
                    <h5 className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">
                      Описание технологии:
                    </h5>
                    <p className="text-xs text-gray-400 leading-relaxed font-sans">
                      {activeStep.description}
                    </p>
                  </div>

                  {/* Multi-dimensional aspect highlight */}
                  <div className="bg-teal-950/10 border border-teal-900/30 rounded-lg p-2 px-3 mb-4 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-teal-400 flex-shrink-0 animate-pulse" />
                    <p className="text-[11px] text-teal-300 font-mono italic">
                      <strong>Проекция высших размерностей: </strong> {activeStep.dimensionAspect}
                    </p>
                  </div>

                  {/* Subtasks checklist */}
                  <div>
                    <h5 className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2">
                      Инженерные задачи для реализации (Checklist):
                    </h5>
                    <div className="space-y-2">
                      {activeStep.tasks.map((task, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start bg-gray-900/30 border border-gray-900 p-2 rounded">
                          <CheckCircle className="w-3.5 h-3.5 text-teal-400 mt-0.5 flex-shrink-0" />
                          <span className="text-xs text-gray-300 leading-normal font-sans">
                            {task}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Duration tracker */}
                <div className="mt-5 border-t border-gray-900 pt-3 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1.5 font-mono">
                    <Clock className="w-4 h-4 text-purple-400" />
                    <span>Срок фазы: <strong className="text-purple-300">{activeStep.duration}</strong></span>
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[10px]">
                    <GitCommit className="w-3.5 h-3.5 text-teal-500 animate-pulse" />
                    <span>Статус: Готов к теоретическому пре-рендерингу</span>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* AI Quantum Advisor Chat Module */}
          <AIAdvisor dimProjection={dimProjection} />

        </div>
      </main>

      {/* Footer holding clean credits with no unsolicited logs/clutter */}
      <footer className="border-t border-gray-950 bg-gray-950 py-5 text-center text-[11px] text-gray-600 font-mono mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Проект Квантового Сверхпроводящего Облака. Разработано на основе обобщенной физической парадигмы.</p>
          <div className="flex gap-4">
            <span className="text-gray-500">Шкала: 10^-35м (Планковская)</span>
            <span className="text-teal-500/60 font-semibold">• СВЯЗЬ АКТИВНА</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
