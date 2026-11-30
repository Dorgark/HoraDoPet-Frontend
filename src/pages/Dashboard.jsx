import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
import api from "../services/api";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("@HoraDoPet:user") || "null");
  const [agendamentos, setAgendamentos] = useState([]);
  const [agendamentoParaCancelar, setAgendamentoParaCancelar] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregarAgendamentos = async () => {
    try {
      const { data } = await api.get("/appointments");
      const lista = Array.isArray(data) ? data : data.appointments || [];
      // Oculta registros órfãos caso algum pet tenha sido excluído anteriormente
      setAgendamentos(lista.filter((item) => item.pet !== null));
    } catch {
      setErro("Não foi possível carregar seu histórico de agendamentos.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarAgendamentos();
  }, []);

  const confirmarCancelamento = async () => {
    if (!agendamentoParaCancelar) return;
    try {
      await api.patch(`/appointments/${agendamentoParaCancelar._id}/status`, {
        status: "Cancelado",
      });
      carregarAgendamentos();
    } catch {
      setErro("Não foi possível cancelar o agendamento.");
    } finally {
      setAgendamentoParaCancelar(null);
    }
  };

  const badgeStatus = (status) => {
    if (status === "Concluído") return "bg-emerald-100 text-emerald-800";
    if (status === "Cancelado") return "bg-red-100 text-red-700";
    return "bg-teal-100 text-pet-teal";
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <ConfirmModal
        aberto={Boolean(agendamentoParaCancelar)}
        titulo="Cancelar Agendamento"
        mensagem={`Deseja cancelar o atendimento de ${agendamentoParaCancelar?.serviceName} para ${agendamentoParaCancelar?.pet?.name}? O horário voltará a ficar disponível na agenda da clínica.`}
        textoConfirmar="Sim, Cancelar Horário"
        onConfirmar={confirmarCancelamento}
        onCancelar={() => setAgendamentoParaCancelar(null)}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-pet-dark">
              Olá, {user?.name || "Tutor"}
            </h1>
            <p className="text-sm text-slate-600 font-medium">
              Acompanhe seus horários marcados na PetHome Piedade
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="px-4 py-2.5 rounded-xl bg-pet-orange text-white font-extrabold text-xs"
              >
                Painel Admin
              </Link>
            )}
            <Link
              to="/meus-pets"
              className="px-5 py-2.5 rounded-xl border-2 border-pet-dark text-pet-dark font-extrabold text-xs hover:bg-pet-dark hover:text-white transition-colors"
            >
              Meus Pets
            </Link>
            <Link
              to="/agendar"
              className="px-5 py-2.5 rounded-xl bg-pet-teal hover:bg-pet-teal-hover text-white font-extrabold text-xs transition-colors"
            >
              + Novo Agendamento
            </Link>
          </div>
        </div>

        {erro && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {erro}
          </div>
        )}

        {carregando ? (
          <p className="text-center text-sm font-bold text-slate-500">Carregando agendamentos...</p>
        ) : agendamentos.length === 0 ? (
          <div className="bg-pet-dark p-3.5 rounded-[28px]">
            <div className="bg-white rounded-[20px] p-10 text-center space-y-4">
              <p className="text-base font-extrabold text-pet-dark">
                Você ainda não tem agendamentos registrados.
              </p>
              <Link
                to="/agendar"
                className="inline-block px-7 py-3 rounded-2xl bg-pet-teal text-white font-extrabold text-xs"
              >
                Agendar Primeira Consulta
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {agendamentos.map((item) => (
              <div key={item._id} className="bg-pet-dark p-3 rounded-[24px]">
                <div className="bg-white rounded-[18px] p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-400">
                        {item.date?.split("-").reverse().join("/")} às {item.time}
                      </span>
                      <h3 className="text-lg font-extrabold text-pet-dark">{item.serviceName}</h3>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold ${badgeStatus(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 border-t border-slate-100 pt-3">
                    <p className="font-bold text-pet-dark">
                      Pet: {item.pet?.name || "Pet"} ({item.pet?.species} • {item.pet?.size})
                    </p>
                    <p>
                      Duração: {item.durationMinutes} min • Valor presencial: R${" "}
                      {Number(item.price || 0).toFixed(2).replace(".", ",")}
                    </p>
                    {item.notes && <p className="italic text-slate-500">Obs: {item.notes}</p>}
                  </div>

                  {item.status === "Agendado" && (
                    <div className="pt-2 flex gap-2">
                      <Link
                        to={`/agendar?service=${encodeURIComponent(item.serviceName)}&petId=${
                          item.pet?._id
                        }&remarcarId=${item._id}`}
                        className="flex-1 py-2.5 text-center rounded-xl bg-teal-50 hover:bg-teal-100 text-pet-teal font-extrabold text-xs transition-colors"
                      >
                        Remarcar
                      </Link>
                      <button
                        type="button"
                        onClick={() => setAgendamentoParaCancelar(item)}
                        className="flex-1 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-xs transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}