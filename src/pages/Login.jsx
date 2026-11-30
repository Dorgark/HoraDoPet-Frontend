import { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Login() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get("mode") === "register");
  const [form, setForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    senha: "",
  });
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from?.pathname || "/dashboard";

  useEffect(() => {
    setIsRegister(searchParams.get("mode") === "register");
    setErro("");
    setSucesso("");
  }, [searchParams]);

  // Regras de senha forte
  const regrasSenha = {
    minLength: form.senha.length >= 6,
    uppercase: /[A-Z]/.test(form.senha),
    number: /[0-9]/.test(form.senha),
    special: /[^A-Za-z0-9]/.test(form.senha),
  };
  const senhaValida = Object.values(regrasSenha).every(Boolean);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validarCadastro = () => {
    if (form.nome.trim().length < 3 || !/^[A-Za-zÀ-ÿ\s]+$/.test(form.nome.trim())) {
      return "Informe um nome válido (mínimo 3 letras, apenas letras).";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      return "Informe um endereço de e-mail válido.";
    }
    const digits = form.telefone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 11) {
      return "Informe um telefone válido com DDD (10 ou 11 dígitos).";
    }
    if (!senhaValida) {
      return "A senha precisa ter no mínimo 6 caracteres, 1 letra maiúscula, 1 número e 1 caractere especial.";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setSucesso("");

    if (isRegister) {
      const erroValidacao = validarCadastro();
      if (erroValidacao) {
        setErro(erroValidacao);
        return;
      }
    }

    setCarregando(true);

    try {
      const emailNormalizado = form.email.trim().toLowerCase();

      // 1. Se for cadastro, cria o usuário no back-end primeiro (campo de telefone é "number")
      if (isRegister) {
        await api.post("/auth/register", {
          name: form.nome.trim(),
          email: emailNormalizado,
          password: form.senha,
          number: form.telefone.trim(),
        });
      }

      // 2. Faz o login (direto ou logo após o cadastro) para obter token + user
      const { data } = await api.post("/auth/login", {
        email: emailNormalizado,
        password: form.senha,
      });

      localStorage.setItem("@HoraDoPet:token", data.token);
      localStorage.setItem("@HoraDoPet:user", JSON.stringify(data.user));

      // 3. Redireciona conforme a role ("admin" vs "user")
      if (data.user?.role === "admin" && !location.state?.from) {
        navigate("/admin", { replace: true });
      } else {
        navigate(destino, { replace: true });
      }
    } catch (err) {
      setErro(
        err.response?.data?.resposta ||
          err.response?.data?.erro ||
          err.response?.data?.message ||
          "Usuário não cadastrado, senha incorreta ou servidor iniciando. Tente novamente."
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-pet-dark p-3.5 rounded-[28px] shadow-md">
          <div className="bg-white rounded-[20px] p-8 space-y-6">
            <div className="text-center space-y-1">
              <h1 className="font-display text-3xl font-extrabold text-pet-dark">
                {isRegister ? "Criar Conta" : "Área do Tutor"}
              </h1>
              <p className="text-sm text-slate-600 font-medium">
                {isRegister
                  ? "Cadastre-se para agendar consultas sem filas"
                  : "Acesse seus pets e horários marcados"}
              </p>
            </div>

            {erro && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center">
                {erro}
              </div>
            )}

            {sucesso && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
                {sucesso}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <>
                  <div>
                    <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      name="nome"
                      required
                      value={form.nome}
                      onChange={handleChange}
                      placeholder="Ex: Maria Giulia"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                      WhatsApp / Telefone
                    </label>
                    <input
                      type="tel"
                      name="telefone"
                      required
                      value={form.telefone}
                      onChange={handleChange}
                      placeholder="(81) 99999-0000"
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="tutor@email.com"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-pet-dark uppercase mb-1">
                  Senha
                </label>
                <input
                  type="password"
                  name="senha"
                  required
                  value={form.senha}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-pet-teal focus:outline-none text-sm font-medium"
                />

                {/* Checklist visual de senha forte no cadastro */}
                {isRegister && (
                  <ul className="mt-2.5 space-y-1 text-[11px] font-semibold">
                    <li className={regrasSenha.minLength ? "text-emerald-600" : "text-slate-400"}>
                      {regrasSenha.minLength ? "✓" : "•"} Mínimo de 6 caracteres
                    </li>
                    <li className={regrasSenha.uppercase ? "text-emerald-600" : "text-slate-400"}>
                      {regrasSenha.uppercase ? "✓" : "•"} Pelo menos 1 letra maiúscula
                    </li>
                    <li className={regrasSenha.number ? "text-emerald-600" : "text-slate-400"}>
                      {regrasSenha.number ? "✓" : "•"} Pelo menos 1 número
                    </li>
                    <li className={regrasSenha.special ? "text-emerald-600" : "text-slate-400"}>
                      {regrasSenha.special ? "✓" : "•"} Pelo menos 1 caractere especial (!@#$...)
                    </li>
                  </ul>
                )}
              </div>

              <button
                type="submit"
                disabled={carregando}
                className="w-full py-3.5 rounded-2xl bg-pet-teal hover:bg-pet-teal-hover text-white font-extrabold text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {carregando
                  ? "Carregando..."
                  : isRegister
                  ? "Finalizar Cadastro"
                  : "Entrar"}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setErro("");
                }}
                className="text-xs font-bold text-pet-teal hover:underline cursor-pointer"
              >
                {isRegister
                  ? "Já tem conta? Faça login"
                  : "Ainda não tem cadastro? Criar conta agora"}
              </button>

              <div>
                <Link to="/" className="text-xs font-semibold text-slate-400 hover:text-pet-dark">
                  ← Voltar para a página inicial
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}