import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import CustomSelect from "../components/CustomSelect";
import ConfirmModal from "../components/ConfirmModal";
import api from "../services/api";

const FORM_INICIAL = {
  name: "",
  species: "Cachorro",
  breed: "",
  size: "Médio",
  age: "",
  weight: "",
  notes: "",
};

const ESPECIES_OPTIONS = [
  { value: "Cachorro", label: "Cachorro" },
  { value: "Gato", label: "Gato" },
  { value: "Ave", label: "Ave" },
  { value: "Roedor", label: "Roedor" },
  { value: "Outro", label: "Outro" },
];

const PORTES_OPTIONS = [
  { value: "Pequeno", label: "Pequeno" },
  { value: "Médio", label: "Médio" },
  { value: "Grande", label: "Grande" },
];

export default function MeusPets() {
  const [pets, setPets] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [petParaExcluir, setPetParaExcluir] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const carregarPets = async () => {
    try {
      const { data } = await api.get("/pets");
      setPets(Array.isArray(data) ? data : data.pets || []);
    } catch {
      setErro("Erro ao carregar sua lista de pets.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarPets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setSalvando(true);

    const payload = {
      name: form.name.trim(),
      species: form.species,
      breed: form.breed.trim() || "SRD",
      size: form.size,
      ...(form.age !== "" && { age: Number(form.age) }),
      ...(form.weight !== "" && { weight: Number(form.weight) }),
      notes: form.notes.trim(),
    };

    try {
      if (editandoId) {
        await api.patch(`/pets/${editandoId}`, payload);
        setSucesso("Pet atualizado com sucesso!");
      } else {
        await api.post("/pets", payload);
        setSucesso("Pet cadastrado com sucesso!");
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      carregarPets();
    } catch (err) {
      setErro(err.response?.data?.message || "Erro ao salvar os dados do pet.");
    } finally {
      setSalvando(false);
    }
  };

  const iniciarEdicao = (pet) => {
    setEditandoId(pet._id);
    setForm({
      name: pet.name || "",
      species: pet.species || "Cachorro",
      breed: pet.breed || "",
      size: pet.size || "Médio",
      age: pet.age ?? "",
      weight: pet.weight ?? "",
      notes: pet.notes || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmarExclusaoPet = async () => {
    if (!petParaExcluir) return;
    const { _id } = petParaExcluir;

    try {
      // 1. Cancela agendamentos ativos vinculados a este pet para não deixar horários órfãos
      const { data: agendamentos } = await api.get("/appointments");
      const listaAgendamentos = Array.isArray(agendamentos) ? agendamentos : [];
      const vinculados = listaAgendamentos.filter(
        (ag) => (ag.pet?._id || ag.pet) === _id && ag.status === "Agendado"
      );

      await Promise.all(
        vinculados.map((ag) => api.patch(`/appointments/${ag._id}/status`, { status: "Cancelado" }))
      );

      // 2. Exclui o pet
      await api.delete(`/pets/${_id}`);
      setSucesso("Pet removido e agendamentos futuros liberados com sucesso.");
      carregarPets();
    } catch {
      setErro("Não foi possível excluir o pet.");
    } finally {
      setPetParaExcluir(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <ConfirmModal
        aberto={Boolean(petParaExcluir)}
        titulo="Remover Pet"
        mensagem={`Tem certeza que deseja remover ${petParaExcluir?.name}? Os agendamentos futuros deste pet também serão cancelados automaticamente.`}
        textoConfirmar="Sim, Remover Pet"
        onConfirmar={confirmarExclusaoPet}
        onCancelar={() => setPetParaExcluir(null)}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-pet-dark">Meus Pets</h1>
            <p className="text-sm text-slate-600 font-medium">
              Cadastre e gerencie os animais vinculados à sua conta
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/dashboard"
              className="px-4 py-2.5 rounded-xl border-2 border-pet-dark text-pet-dark font-extrabold text-xs hover:bg-pet-dark hover:text-white transition-colors"
            >
              ← Meus Agendamentos
            </Link>
            <Link
              to="/agendar"
              className="px-5 py-2.5 rounded-xl bg-pet-teal hover:bg-pet-teal-hover text-white font-extrabold text-xs transition-colors"
            >
              + Agendar Horário
            </Link>
          </div>
        </div>

        <div className="bg-pet-dark p-3.5 rounded-[28px]">
          <div className="bg-white rounded-[20px] p-6 md:p-8 space-y-5">
            <h2 className="text-lg font-extrabold text-pet-dark">
              {editandoId ? "Editar Dados do Pet" : "Cadastrar Novo Pet"}
            </h2>

            {erro && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {erro}
              </div>
            )}
            {sucesso && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                {sucesso}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                    Nome do Pet *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Thor"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                  />
                </div>

                <CustomSelect
                  label="Espécie *"
                  value={form.species}
                  onChange={(val) => setForm({ ...form, species: val })}
                  options={ESPECIES_OPTIONS}
                />

                <CustomSelect
                  label="Porte"
                  value={form.size}
                  onChange={(val) => setForm({ ...form, size: val })}
                  options={PORTES_OPTIONS}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                    Raça (Padrão: SRD)
                  </label>
                  <input
                    type="text"
                    value={form.breed}
                    onChange={(e) => setForm({ ...form, breed: e.target.value })}
                    placeholder="Ex: Golden Retriever"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                    Idade (Anos)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="Ex: 3"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                    Peso (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    placeholder="Ex: 12.5"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                  Observações Médicas / Alergias
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ex: Alérgico a shampoo comum"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-6 py-3 rounded-xl bg-pet-teal hover:bg-pet-teal-hover text-white font-extrabold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {salvando ? "Salvando..." : editandoId ? "Salvar Alterações" : "Cadastrar Pet"}
                </button>
                {editandoId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoId(null);
                      setForm(FORM_INICIAL);
                    }}
                    className="px-5 py-3 rounded-xl bg-slate-200 text-slate-700 font-extrabold text-xs cursor-pointer"
                  >
                    Cancelar Edição
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {carregando ? (
          <p className="text-center text-sm font-bold text-slate-500">Carregando seus pets...</p>
        ) : pets.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-3xl border border-slate-200">
            <p className="text-sm font-bold text-slate-500">Nenhum pet cadastrado ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pets.map((pet) => (
              <div key={pet._id} className="bg-pet-dark p-3 rounded-[24px]">
                <div className="bg-white rounded-[18px] p-6 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-extrabold text-pet-dark">{pet.name}</h3>
                      <p className="text-xs font-bold text-pet-teal">
                        {pet.species} • {pet.breed || "SRD"} • Porte {pet.size}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => iniciarEdicao(pet)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-pet-dark text-xs font-extrabold cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setPetParaExcluir(pet)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-extrabold cursor-pointer"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                    {pet.age !== undefined && pet.age !== null && <p>Idade: {pet.age} ano(s)</p>}
                    {pet.weight !== undefined && pet.weight !== null && <p>Peso: {pet.weight} kg</p>}
                    {pet.notes && <p className="italic text-slate-500">Obs: {pet.notes}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}