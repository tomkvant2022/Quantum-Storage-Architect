import React, { useRef, useEffect, useState } from "react";
import { Sliders, RotateCw, Sparkles, HelpCircle } from "lucide-react";

interface QuantumTesseractProps {
  dimProjection: number;
}

export default function QuantumTesseract({ dimProjection }: QuantumTesseractProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [speedXY, setSpeedXY] = useState<number>(0.01);
  const [speedZW, setSpeedZW] = useState<number>(0.015);
  const [hoverNode, setHoverNode] = useState<string | null>(null);
  const [showHelper, setShowHelper] = useState<boolean>(true);

  // States for mouse rotation control
  const [angleX, setAngleX] = useState<number>(0);
  const [angleY, setAngleY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  // 16 Vertices of 4D hypercube/tesseract
  const vertices: number[][] = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        for (let w = -1; w <= 1; w += 2) {
          vertices.push([x, y, z, w]);
        }
      }
    }
  }

  // Edges connecting vertices with Hammin distance of 1
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      let diffCount = 0;
      for (let k = 0; k < 4; k++) {
        if (vertices[i][k] !== vertices[j][k]) diffCount++;
      }
      if (diffCount === 1) {
        edges.push([i, j]);
      }
    }
  }

  // Handle Dragging
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMousePos.x;
    const deltaY = e.clientY - lastMousePos.y;
    setAngleX((prev) => prev + deltaX * 0.005);
    setAngleY((prev) => prev + deltaY * 0.005);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, [isDragging]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let angleXY = 0;
    let angleZW = 0;

    const render = () => {
      // Clear canvas
      ctx.fillStyle = "#0c1020";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw experimental laser targets
      ctx.strokeStyle = "rgba(20, 184, 166, 0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Hologram status lines
      ctx.strokeStyle = "rgba(147, 51, 234, 0.09)";
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();

      // Advanced text overlay
      ctx.fillStyle = "rgba(20, 184, 166, 0.6)";
      ctx.font = "9px monospace";
      ctx.fillText(`HYPER-SPACE CONFIG: ${dimProjection}D_PROJ_ACTIVE`, 12, 20);
      ctx.fillText(`XY-ROT: ${(angleXY % (Math.PI * 2)).toFixed(3)} rad`, 12, 34);
      ctx.fillText(`ZW-ROT: ${(angleZW % (Math.PI * 2)).toFixed(3)} rad`, 12, 48);
      ctx.fillText("STATUS: ENTANGLED_COHERENT", canvas.width - 150, 20);

      // Rotate vectors
      const rotated: number[][] = vertices.map((v) => {
        let [x, y, z, w] = v;

        // 1. Rotate in XY plane
        const cosXY = Math.cos(angleXY);
        const sinXY = Math.sin(angleXY);
        const x1 = x * cosXY - y * sinXY;
        const y1 = x * sinXY + y * cosXY;
        x = x1;
        y = y1;

        // 2. Rotate in ZW plane
        const cosZW = Math.cos(angleZW);
        const sinZW = Math.sin(angleZW);
        const z1 = z * cosZW - w * sinZW;
        const w1 = z * sinZW + w * cosZW;
        z = z1;
        w = w1;

        // 3. User mouse rotation (simulate X-axis and Y-axis rotations in 3D projection)
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);

        // Y rotation
        const x3 = x * cosY - z * sinY;
        const z3 = x * sinY + z * cosY;
        x = x3;
        z = z3;

        // X rotation
        const y4 = y * cosX - z * sinX;
        const z4 = y * sinX + z * cosX;
        y = y4;
        z = z4;

        return [x, y, z, w];
      });

      // 4D to 3D perspective projection
      // W represents depth in 4th dimension. Move tesseract in W to avoid divide by zero.
      const wOffset = 2.0;
      const scale4D = 1.0;

      const projected3D: number[][] = rotated.map((v) => {
        const [x, y, z, w] = v;
        const factor = scale4D / (wOffset - w * 0.4); // Projection depth factor based on W
        return [
          x * factor,
          y * factor,
          z * factor,
          w // Keep w for coloring
        ];
      });

      // 3D to 2D screen projection
      const screenCoords: { x: number; y: number; w: number; originalIdx: number }[] = [];
      const viewScale = Math.min(canvas.width, canvas.height) * 0.35;
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      projected3D.forEach((v, idx) => {
        const [x, y, z, w] = v;
        // Orthographic/Perspective screen projection
        const depthFactor = 4.0 / (4.0 - z);
        screenCoords.push({
          x: centerX + x * viewScale * depthFactor,
          y: centerY + y * viewScale * depthFactor,
          w: w,
          originalIdx: idx
        });
      });

      // Draw quantum links (Edges)
      edges.forEach(([u, v]) => {
        const p1 = screenCoords[u];
        const p2 = screenCoords[v];

        // Edge styling: Entangled links glow brighter depending on dimensionality depth
        const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        const color1 = p1.w > 0 ? "rgba(20, 184, 166, 0.7)" : "rgba(147, 51, 234, 0.5)";
        const color2 = p2.w > 0 ? "rgba(20, 184, 166, 0.7)" : "rgba(147, 51, 234, 0.5)";
        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = p1.w > 0 && p2.w > 0 ? 1.8 : 0.8;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });

      // Draw quantum nodes (Vertices)
      screenCoords.forEach((p, idx) => {
        const isHovered = hoverNode === `node-${idx}`;

        // Color based on W (Hyper-height)
        const radius = isHovered ? 8 : (p.w > 0 ? 5 : 3.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);

        if (p.w > 0) {
          // 'Near' hyper-plane
          ctx.fillStyle = isHovered ? "#38bdf8" : "#14b8a6";
          ctx.shadowBlur = isHovered ? 15 : 6;
          ctx.shadowColor = "#14b8a6";
        } else {
          // 'Far' hyper-plane
          ctx.fillStyle = isHovered ? "#d8b4fe" : "#a855f7";
          ctx.shadowBlur = isHovered ? 15 : 3;
          ctx.shadowColor = "#a855f7";
        }

        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Add index descriptors
        if (isHovered || canvas.width > 350) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
          ctx.font = "8px monospace";
          ctx.fillText(`|ψ_${idx}⟩`, p.x + 8, p.y - 4);
        }
      });

      // Advance rotation angles
      angleXY += speedXY;
      angleZW += speedZW;

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [speedXY, speedZW, angleX, angleY, hoverNode, dimProjection]);

  // Handle canvas mouse move to check for node hover
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Detect closest node
    const viewScale = Math.min(canvas.width, canvas.height) * 0.35;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    let closestIdx: number | null = null;
    let minDistance = 15; // pixels threshold

    // Reconstruct vertex positions
    const angleXY = 0; // relative simulation placeholder matching rendered state roughly
    const rotated = vertices.map((v) => {
      let [vx, vy, vz, vw] = v;
      // Approximate rendering angles
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const x3 = vx * cosY - vz * sinY;
      const vz3 = vx * sinY + vz * cosY;
      const vy4 = vy * cosX - vz3 * sinX;
      return [x3, vy4];
    });

    rotated.forEach((v, idx) => {
      const rx = centerX + v[0] * viewScale * 0.9; // Approximate scale
      const ry = centerY + v[1] * viewScale * 0.9;
      const dist = Math.sqrt((x - rx) ** 2 + (y - ry) ** 2);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    if (closestIdx !== null) {
      setHoverNode(`node-${closestIdx}`);
    } else {
      setHoverNode(null);
    }
  };

  return (
    <div id="quantum-tesseract-card" className="flex flex-col bg-gray-950/60 border border-gray-800/80 rounded-xl p-5 glow-teal">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-sans font-semibold text-lg text-teal-400 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-400 animate-pulse" />
            4D-Гиперкуб (Тессеракт) Проекции
          </h3>
          <p className="font-sans text-xs text-gray-400 mt-0.5">
            Физическая модель межузловой запутанности через {dimProjection}-е измерение
          </p>
        </div>
        <button
          onClick={() => setShowHelper(!showHelper)}
          className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 transition-colors"
          title="Справка"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {showHelper && (
        <div className="bg-teal-950/20 border border-teal-800/40 rounded-lg p-3 mb-4 text-xs text-teal-300 leading-relaxed">
          <strong>💡 Как взаимодействовать со вторым измерением:</strong> Кликните левой кнопкой мыши по холсту и потяните, чтобы повернуть куб в 3D пространстве. Ползунки ниже контролируют скорость вращения по скрытым плоскостям 4-го измерения (<span className="font-mono text-pink-400">XY</span> и <span className="font-mono text-teal-400">ZW</span> плоскости).
        </div>
      )}

      {/* Canvas container */}
      <div className="relative w-full aspect-square md:aspect-[4/3] bg-gray-950 border border-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={480}
          height={320}
          onMouseDown={handleMouseDown}
          onMouseMove={(e) => {
            handleMouseMove(e);
            handleCanvasMouseMove(e);
          }}
          onMouseUp={handleMouseUp}
          className="w-full h-full cursor-grab active:cursor-grabbing block"
        />
        <div className="absolute bottom-3 right-3 flex flex-col gap-1 text-[9px] font-mono bg-gray-950/80 border border-gray-800 rounded p-2 text-gray-400 select-none">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-500 inline-block shadow shadow-teal-500" />
            <span>Гиперплоскость +W (+1.0)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-500 inline-block shadow shadow-purple-500" />
            <span>Гиперплоскость -W (-1.0)</span>
          </div>
        </div>
      </div>

      {/* Rotation speed controllers */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gray-900/50 border border-gray-800/40 rounded-lg p-3">
          <label className="text-xs font-mono text-gray-300 flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-purple-400" />
              Вращение XY (Собственное):
            </span>
            <span className="text-purple-400 font-semibold">{(speedXY * 100).toFixed(1)}Hz</span>
          </label>
          <input
            type="range"
            min="0"
            max="0.05"
            step="0.001"
            value={speedXY}
            onChange={(e) => setSpeedXY(parseFloat(e.target.value))}
            className="w-full accent-purple-500 bg-gray-800 h-1 rounded-lg cursor-pointer"
          />
          <div className="text-[10px] text-gray-500 font-mono mt-1 text-right">Физическая плоскость</div>
        </div>

        <div className="bg-gray-900/50 border border-gray-800/40 rounded-lg p-3">
          <label className="text-xs font-mono text-gray-300 flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 text-teal-400" />
              Вращение ZW (Трансмерное):
            </span>
            <span className="text-teal-400 font-semibold">{(speedZW * 100).toFixed(1)}Hz</span>
          </label>
          <input
            type="range"
            min="0"
            max="0.05"
            step="0.001"
            value={speedZW}
            onChange={(e) => setSpeedZW(parseFloat(e.target.value))}
            className="w-full accent-teal-500 bg-gray-800 h-1 rounded-lg cursor-pointer"
          />
          <div className="text-[10px] text-gray-500 font-mono mt-1 text-right">Супрадеревянное пересечение</div>
        </div>
      </div>
    </div>
  );
}
