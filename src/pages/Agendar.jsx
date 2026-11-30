import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import CustomSelect from "../components/CustomSelect";
import api from "../services/api";

const SERVICOS_INFO = [
  { name: "Consultas & Exames", duracao: "45 min", valor: "R$ 120,00" },
  { name: "Estética, Banho & Tosa", duracao: "60 min", valor: "R$ 75,00" },
  { name: "Cirurgias & Especialidades", duracao: "90 min", valor: "R$ 250,00" },
];

export default function Agendar() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const serviceParam = searchParams.get("service") || "";
  const petIdParam = searchParams.get("petId") || "";
  const remarcarId = searchParams.get("remarcarId") || "";

  const [serviceName, setServiceName] = useState(
    SERVICOS_INFO.some((s) => s.name === serviceParam) ? serviceParam : SERVICOS_INFO[0].name
  );
  const [pets, setPets] = useState([]);
  const [petId, setPetId] = useState(petIdParam);
  const [date, setDate] = useState("");
  const [availableTimes, setAvailableTimes] = useState([]);
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  const servicoAtual = SERVICOS_INFO.find((s) => s.name === serviceName) || SERVICOS_INFO[0];
  const hoje = new Date().toISOString().split("T")[0];

  useEffect(() => {
    api
      .get("/pets")
      .then(({ data }) => {
        const lista = Array.isArray(data) ? data : data.pets || [];
        setPets(lista);
        if (petIdParam && lista.some((p) => p._id === petIdParam)) {
          setPetId(petIdParam);
        } else if (lista.length > 0) {
          setPetId(lista[0]._id || lista[0].id);
        }
      })
      .catch(() => setErro("Não foi possível carregar seus pets."));
  }, [petIdParam]);

  useEffect(() => {
    if (!date || !serviceName) return;

    setCarregandoHorarios(true);
    setTime("");
    setErro("");

    api
      .get("/appointments/available", {
        params: { date, serviceName },
      })
      .then(({ data }) => {
        const slots = Array.isArray(data) ? data : data.availableSlots || data.slots || [];
        setAvailableTimes(slots);
      })
      .catch((err) => {
        setAvailableTimes([]);
        setErro(err.response?.data?.message || "Erro ao buscar horários disponíveis.");
      })
      .finally(() => setCarregandoHorarios(false));
  }, [date, serviceName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!petId || !date || !time) {
      setErro("Preencha o pet, a data e o horário desejado.");
      return;
    }

    setEnviando(true);
    setErro("");

    try {
      // 1. Cria o novo agendamento
      await api.post("/appointments", {
        petId,
        serviceName,
        date,
        time,
        notes,
      });

      // 2. Se for remarcação, cancela automaticamente o horário anterior
      if (remarcarId) {
        await api.patch(`/appointments/${remarcarId}/status`, { status: "Cancelado" });
      }

      navigate("/dashboard");
    } catch (err) {
      setErro(
        err.response?.data?.resposta ||
          err.response?.data?.message ||
          "Erro ao confirmar agendamento. Tente outro horário."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12">
        <div className="bg-pet-dark p-3.5 rounded-[28px] shadow-md">
          <div className="bg-white rounded-[20px] p-8 space-y-6">
            <div>
              <h1 className="font-display text-3xl font-extrabold text-pet-dark">
                {remarcarId ? "Remarcar Horário" : "Agendar Horário"}
              </h1>
              <p className="text-sm text-slate-600 font-medium">
                {remarcarId
                  ? "Escolha a nova data e horário; o agendamento anterior será substituído automaticamente"
                  : "Escolha o serviço, seu pet e um horário livre na PetHome Piedade"}
              </p>
            </div>

            {erro && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {erro}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <CustomSelect
                  label="Serviço Desejado"
                  value={serviceName}
                  onChange={(val) => setServiceName(val)}
                  options={SERVICOS_INFO.map((s) => ({ value: s.name, label: s.name }))}
                />
                <p className="mt-1.5 text-xs font-bold text-pet-teal">
                  Duração estimada: {servicoAtual.duracao} • Valor informativo: {servicoAtual.valor}
                </p>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-extrabold text-pet-dark uppercase">
                    Selecione o Pet
                  </label>
                  <Link to="/meus-pets" className="text-xs font-extrabold text-pet-teal hover:underline">
                    + Gerenciar / Cadastrar Pet
                  </Link>
                </div>
                {pets.length === 0 ? (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                    Você ainda não possui pets cadastrados.{" "}
                    <Link to="/meus-pets" className="underline">
                      Cadastre um pet antes de agendar.
                    </Link>
                  </div>
                ) : (
                  <CustomSelect
                    value={petId}
                    onChange={(val) => setPetId(val)}
                    options={pets.map((pet) => ({
                      value: pet._id || pet.id,
                      label: `${pet.name} (${pet.species} - ${pet.size})`,
                    }))}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                    Data
                  </label>
                  <input
                    type="date"
                    required
                    min={hoje}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                  />
                </div>

                <CustomSelect
                  label="Horário Livre (08h às 19h)"
                  disabled={!date || carregandoHorarios}
                  value={time}
                  onChange={(val) => setTime(val)}
                  placeholder={
                    carregandoHorarios
                      ? "Buscando horários..."
                      : !date
                      ? "Escolha a data primeiro"
                      : availableTimes.length === 0
                      ? "Nenhum horário livre"
                      : "Selecione o horário"
                  }
                  options={availableTimes.map((slot) => ({ value: slot, label: slot }))}
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                  Observações (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Pet agitado, alergia a algum produto, sintomas..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={enviando || pets.length === 0}
                className="w-full py-3.5 rounded-2xl bg-pet-teal hover:bg-pet-teal-hover text-white font-extrabold text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {enviando
                  ? "Salvando..."
                  : remarcarId
                  ? "Confirmar Nova Data e Horário"
                  : "Confirmar Agendamento"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}