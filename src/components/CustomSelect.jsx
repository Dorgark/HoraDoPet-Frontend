import { useState, useRef, useEffect } from "react";

export default function CustomSelect({ label, value, onChange, options, placeholder = "Selecione...", disabled = false }) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const fecharFora = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener("mousedown", fecharFora);
    return () => document.removeEventListener("mousedown", fecharFora);
  }, []);

  const selecionado = options.find((opt) => String(opt.value) === String(value));

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setAberto(!aberto)}
        className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal bg-white text-left text-sm font-medium flex items-center justify-between transition-colors disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer"
      >
        <span className={selecionado ? "text-pet-dark font-semibold" : "text-slate-400"}>
          {selecionado ? selecionado.label : placeholder}
        </span>
        <span className={`text-xs transition-transform ${aberto ? "rotate-180 text-pet-teal" : "text-slate-400"}`}>
          ▼
        </span>
      </button>

      {aberto && !disabled && (
        <ul className="absolute z-40 mt-1.5 w-full max-h-56 overflow-y-auto rounded-2xl border-2 border-pet-dark bg-white shadow-lg py-1.5">
          {options.map((opt) => {
            const ativo = String(opt.value) === String(value);
            return (
              <li
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setAberto(false);
                }}
                className={`px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between ${
                  ativo
                    ? "bg-pet-teal text-white font-extrabold"
                    : "text-pet-dark font-medium hover:bg-teal-50"
                }`}
              >
                <span>{opt.label}</span>
                {ativo && <span>✓</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}