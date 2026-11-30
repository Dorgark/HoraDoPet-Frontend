export default function ConfirmModal({ aberto, titulo, mensagem, textoConfirmar = "Confirmar", onConfirmar, onCancelar }) {
  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs px-4">
      <div className="w-full max-w-md bg-pet-dark p-3 rounded-[28px] shadow-xl animate-fadeIn">
        <div className="bg-white rounded-[20px] p-6 md:p-7 space-y-5 text-center">
          <h3 className="font-display text-2xl font-extrabold text-pet-dark">{titulo}</h3>
          <p className="text-sm text-slate-600 font-medium leading-relaxed">{mensagem}</p>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancelar}
              className="flex-1 py-3 rounded-xl border-2 border-slate-200 hover:border-pet-dark text-pet-dark font-extrabold text-xs transition-colors cursor-pointer"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={onConfirmar}
              className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs transition-colors cursor-pointer"
            >
              {textoConfirmar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}