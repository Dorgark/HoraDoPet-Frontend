import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function AdminDashboard() {
  const [aba, setAba] = useState("agenda");
  const [agendamentos, setAgendamentos] = useState([]);
  const [mensagens, setMensagens] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarDados = async () => {
    setCarregando(true);
    try {
      const [resAgendamentos, resMensagens] = await Promise.all([
        api.get("/appointments/admin"),
        api.get("/contact"),
      ]);
      setAgendamentos(Array.isArray(resAgendamentos.data) ? resAgendamentos.data : []);
      setMensagens(Array.isArray(resMensagens.data) ? resMensagens.data : []);
    } catch {
      // Silencia caso uma das listas falhe
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const alterarStatusAgendamento = async (id, status) => {
    await api.patch(`/appointments/${id}/status`, { status });
    carregarDados();
  };

  const marcarMensagemLida = async (id) => {
    await api.patch(`/contact/${id}/read`);
    carregarDados();
  };

  const excluirMensagem = async (id) => {
    await api.delete(`/contact/${id}`);
    carregarDados();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-pet-dark">
              Painel Administrativo — PetHome Piedade
            </h1>
            <p className="text-sm text-slate-600 font-medium">
              Agenda geral da clínica e mensagens recebidas pelo Fale Conosco
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAba("agenda")}
              className={`px-5 py-2.5 rounded-xl font-extrabold text-xs cursor-pointer ${
                aba === "agenda" ? "bg-pet-teal text-white" : "bg-white border border-slate-200 text-pet-dark"
              }`}
            >
              Agenda Geral ({agendamentos.length})
            </button>
            <button
              type="button"
              onClick={() => setAba("mensagens")}
              className={`px-5 py-2.5 rounded-xl font-extrabold text-xs cursor-pointer ${
                aba === "mensagens" ? "bg-pet-teal text-white" : "bg-white border border-slate-200 text-pet-dark"
              }`}
            >
              Mensagens ({mensagens.filter((m) => !m.read).length} não lidas)
            </button>
          </div>
        </div>

        {carregando ? (
          <p className="text-center text-sm font-bold text-slate-500">Carregando dados da clínica...</p>
        ) : aba === "agenda" ? (
          <div className="bg-pet-dark p-3.5 rounded-[28px]">
            <div className="bg-white rounded-[20px] overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-pet-dark uppercase font-extrabold">
                    <th className="p-4">Data / Hora</th>
                    <th className="p-4">Serviço</th>
                    <th className="p-4">Tutor</th>
                    <th className="p-4">Pet</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {agendamentos.map((ag) => (
                    <tr key={ag._id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold">
                        {ag.date?.split("-").reverse().join("/")} • {ag.time}
                      </td>
                      <td className="p-4 font-bold text-pet-teal">{ag.serviceName}</td>
                      <td className="p-4">
                        <p className="font-bold text-pet-dark">{ag.user?.name}</p>
                        <p className="text-slate-400">{ag.user?.number || ag.user?.email}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-bold">{ag.pet?.name}</p>
                        <p className="text-slate-400">
                          {ag.pet?.species} ({ag.pet?.size})
                        </p>
                      </td>
                      <td className="p-4 font-extrabold">{ag.status}</td>
                      <td className="p-4 space-x-2">
                        {ag.status === "Agendado" && (
                          <>
                            <button
                              type="button"
                              onClick={() => alterarStatusAgendamento(ag._id, "Concluído")}
                              className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold cursor-pointer"
                            >
                              Concluir
                            </button>
                            <button
                              type="button"
                              onClick={() => alterarStatusAgendamento(ag._id, "Cancelado")}
                              className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 font-extrabold cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {mensagens.map((msg) => (
              <div
                key={msg._id}
                className={`p-6 rounded-2xl border-2 bg-white flex flex-wrap justify-between items-start gap-4 ${
                  msg.read ? "border-slate-200 opacity-75" : "border-pet-teal"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-pet-dark">{msg.name}</h3>
                    <span className="text-xs text-slate-400">({msg.email})</span>
                    {!msg.read && (
                      <span className="px-2 py-0.5 rounded-full bg-pet-teal text-white text-[10px] font-extrabold">
                        NOVA
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{msg.message}</p>
                </div>

                <div className="flex gap-2">
                  {!msg.read && (
                    <button
                      type="button"
                      onClick={() => marcarMensagemLida(msg._id)}
                      className="px-3 py-1.5 rounded-lg bg-teal-50 text-pet-teal text-xs font-extrabold cursor-pointer"
                    >
                      Marcar como lida
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => excluirMensagem(msg._id)}
                    className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-extrabold cursor-pointer"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}