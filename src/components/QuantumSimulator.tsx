import { useState, Dispatch, SetStateAction } from "react";
import { SimState } from "../types";
import { Calculator, ShieldAlert, Cpu, Database, Thermometer } from "lucide-react";

interface QuantumSimulatorProps {
  simState: SimState;
  setSimState: Dispatch<SetStateAction<SimState>>;
}

export default function QuantumSimulator({ simState, setSimState }: QuantumSimulatorProps) {
  const [activeAmplitudes, setActiveAmplitudes] = useState<number[]>([]);

  // Calculate stats
  // Hilbert state space size d^N
  const rawDimension = Math.pow(simState.quditLevels, simState.numQudits);
  
  // Real equivalent information density (equivalent classically to store the full state vector)
  // Each complex amplitude requires 2 float64 = 16 bytes.
  const floatBytesPerStateIndex = 16;
  const classicalStorageBytes = rawDimension * floatBytesPerStateIndex;

  // Render nicely
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Б";
    const k = 1024;
    const sizes = ["Б", "КБ", "МБ", "ГБ", "ТБ", "ПБ", "ЭБ", "ЗБ", "ЙБ"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    if (i >= sizes.length) return "∞ (Супра-файловый масштаб)";
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Coherence lifetime (fictional and real-world topological estimates)
  // Higher levels, higher qubits lead to faster decay, but protected by dimensionProjection scale and coherence cooling
  const baseCoherence = 120; // seconds
  const errorDecayFactor = Math.exp(-simState.errorRate * 40);
  const dimensionalShieldFactor = Math.pow(simState.dimensionalProjection - 2, 1.8);
  const calculatedCoherence = (baseCoherence * simState.coherenceTimeRatio * dimensionalShieldFactor * errorDecayFactor) / Math.sqrt(simState.numQudits);

  const getCoherenceStatus = (sec: number) => {
    if (sec < 0.1) return { text: "Мгновенное декогерентность (Непригодно)", color: "text-red-400" };
    if (sec < 5) return { text: "Крайне нестабильно", color: "text-orange-400" };
    if (sec < 120) return { text: "Краткосрочное (Стандартная лаборатория)", color: "text-yellow-400" };
    if (sec < 10000) return { text: "Стабильное когерентное облако", color: "text-teal-400" };
    return { text: "Топологически вечное бессмертие во времени", color: "text-emerald-400" };
  };

  // State fidelity
  const fidelity = Math.max(0, Math.min(100, Math.round((1 - simState.errorRate * simState.numQudits * 0.1) * 100)));

  // Generate a random-looking but mock-consistent subset of wave amplitudes to show the wavefunction
  const stateVectorDisplaySymbols = [];
  const displayLimit = Math.min(rawDimension, 6);
  for (let i = 0; i < displayLimit; i++) {
    // Generate pseudorandom coefficients based on sliders
    const phase = (i * 1.5).toFixed(1);
    const mag = (1 / Math.sqrt(displayLimit) + (Math.sin(i + simState.quditLevels) * 0.05)).toFixed(3);
    const complexRepr = `${mag} e^(${phase}i)`;
    
    // Convert index to base-d representation
    let baseRepr = i.toString(simState.quditLevels);
    while (baseRepr.length < simState.numQudits) {
      baseRepr = "0" + baseRepr;
    }
    stateVectorDisplaySymbols.push({
      coeff: complexRepr,
      ket: `|${baseRepr}⟩`
    });
  }

  const handleSliderChange = (key: keyof SimState, val: number) => {
    setSimState(prev => ({
      ...prev,
      [key]: val
    }));
  };

  return (
    <div id="quantum-simulator-card" className="bg-gray-950/60 border border-gray-800/80 rounded-xl p-5 glow-purple">
      <div className="flex items-center gap-2.5 mb-4">
        <Calculator className="w-5 h-5 text-purple-400 animate-pulse" />
        <div>
          <h3 className="font-sans font-semibold text-lg text-purple-400">Симулятор Квантового Пространства</h3>
          <p className="font-sans text-xs text-gray-400 mt-0.5">
            Конфигурация размерных параметров и физический симулятор емкости волновой функции
          </p>
        </div>
      </div>

      {/* Physics Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="space-y-4 bg-gray-900/40 p-4 rounded-lg border border-gray-800/60">
          <div>
            <label className="text-xs font-mono text-gray-300 flex justify-between mb-1">
              <span>Количество Qudits (Квантовых узлов, N):</span>
              <span className="text-purple-400 font-bold">{simState.numQudits}</span>
            </label>
            <input
              type="range"
              min="2"
              max="16"
              step="1"
              value={simState.numQudits}
              onChange={(e) => handleSliderChange("numQudits", parseInt(e.target.value))}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none accent-purple-500 cursor-pointer"
            />
            <div className="text-[10px] text-gray-500 font-mono mt-1">Каждый узел квантового перепутывания</div>
          </div>

          <div>
            <label className="text-xs font-mono text-gray-300 flex justify-between mb-1">
              <span>Размерность одного узла (Кудит-уровни, d):</span>
              <span className="text-purple-400 font-bold">{simState.quditLevels} {simState.quditLevels === 2 ? "(Кубиты)" : simState.quditLevels === 3 ? "(Кутриты)" : "(Высокий Кудит)"}</span>
            </label>
            <input
              type="range"
              min="2"
              max="10"
              step="1"
              value={simState.quditLevels}
              onChange={(e) => handleSliderChange("quditLevels", parseInt(e.target.value))}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none accent-purple-500 cursor-pointer"
            />
            <div className="text-[10px] text-gray-500 font-mono mt-1">Возможность суперпозиции d ортогональных состояний</div>
          </div>
        </div>

        <div className="space-y-4 bg-gray-900/40 p-4 rounded-lg border border-gray-800/60">
          <div>
            <label className="text-xs font-mono text-gray-300 flex justify-between mb-1">
              <span>Криогенное охлаждение (Когерентность):</span>
              <span className="text-teal-400 font-bold">x{simState.coherenceTimeRatio.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min="0.1"
              max="10.0"
              step="0.1"
              value={simState.coherenceTimeRatio}
              onChange={(e) => handleSliderChange("coherenceTimeRatio", parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none accent-teal-500 cursor-pointer"
            />
            <div className="text-[10px] text-gray-500 font-mono mt-1">Уменьшающий делитель фононного шума окружающей среды</div>
          </div>

          <div>
            <label className="text-xs font-mono text-gray-300 flex justify-between mb-1">
              <span>Вероятность шума фазы гатов (Ошибка, ε):</span>
              <span className="text-red-400 font-bold">{(simState.errorRate * 100).toFixed(2)}%</span>
            </label>
            <input
              type="range"
              min="0.0001"
              max="0.200"
              step="0.005"
              value={simState.errorRate}
              onChange={(e) => handleSliderChange("errorRate", parseFloat(e.target.value))}
              className="w-full h-1 bg-gray-800 rounded-lg appearance-none accent-red-500 cursor-pointer"
            />
            <div className="text-[10px] text-gray-500 font-mono mt-1">Процент сдвигов фазы в единицу времени</div>
          </div>
        </div>
      </div>

      {/* Calculator Metrics Grid */}
      <h4 className="text-xs font-mono font-bold tracking-wider text-gray-400 uppercase mb-3">
        Эмерджентные Физические Свойства Хранилища
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-gray-900/80 border border-gray-800 rounded-lg p-3.5 flex items-start gap-3">
          <div className="p-2 rounded bg-purple-500/10 text-purple-400 mt-0.5">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-gray-400">Состояний в системе (d^N)</div>
            <div className="text-lg font-mono font-bold text-white mt-1">
              {rawDimension.toLocaleString()}
            </div>
            <div className="text-[10px] text-purple-300 font-mono mt-1">
              Размерность пространства Гильберта
            </div>
          </div>
        </div>

        <div className="bg-gray-900/80 border border-gray-800 rounded-lg p-3.5 flex items-start gap-3">
          <div className="p-2 rounded bg-teal-500/10 text-teal-400 mt-0.5">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-gray-400">Эквивалент классических данных</div>
            <div className="text-lg font-mono font-bold text-white mt-1">
              {formatBytes(classicalStorageBytes)}
            </div>
            <div className="text-[10px] text-teal-300 font-mono mt-1">
              Информационный объем волновой функции
            </div>
          </div>
        </div>

        <div className="bg-gray-900/80 border border-gray-800 rounded-lg p-3.5 flex items-start gap-3">
          <div className="p-2 rounded bg-teal-500/10 text-teal-400 mt-0.5">
            <Thermometer className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-gray-400">Время когерентности памяти (Т)</div>
            <div className="text-lg font-mono font-bold text-white mt-1">
              {calculatedCoherence.toFixed(2)} сек
            </div>
            <div className={`text-[10px] font-medium mt-1 ${getCoherenceStatus(calculatedCoherence).color}`}>
              {getCoherenceStatus(calculatedCoherence).text}
            </div>
          </div>
        </div>
      </div>

      {/* Advanced state visualizer layout */}
      <div className="bg-gray-950 border border-gray-900 rounded-lg p-4 font-mono">
        <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
          <span>Синтезированное Волновое Состояние Системы:</span>
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Точность волновой функции (Fidelity): {fidelity}%
          </span>
        </div>
        <div className="p-3 bg-gray-900/70 border border-gray-800/40 rounded text-center text-xs text-purple-300 overflow-x-auto whitespace-nowrap">
          <span className="text-white font-bold">|ψ_glob⟩ = </span>
          {stateVectorDisplaySymbols.map((s, idx) => (
            <span key={idx}>
              <span className="text-purple-400">({s.coeff})</span>
              <span className="text-teal-400 font-semibold">{s.ket}</span>
              {idx < stateVectorDisplaySymbols.length - 1 ? " + " : ""}
            </span>
          ))}
          {rawDimension > displayLimit && (
            <span className="text-gray-500 italic"> + ... [{rawDimension - displayLimit} других квантовых суперэкспоненциальных членов]</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-3 select-none">
          <ShieldAlert className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
          <p className="text-[10px] text-gray-500 leading-normal">
            Использование многомерной топологической прошивки (вплоть до {simState.dimensionalProjection}-D измерений) снижает восприимчивость узлов к локальному трехмерному пространственному перекрестному шуму в {Math.pow(simState.dimensionalProjection, 3).toFixed(0)} раз.
          </p>
        </div>
      </div>
    </div>
  );
}
