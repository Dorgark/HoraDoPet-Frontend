import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ activeSection = "home" }) {
  const navigate = useNavigate();
  const token = localStorage.getItem("@HoraDoPet:token");
  const user = JSON.parse(localStorage.getItem("@HoraDoPet:user") || "null");

  const linkClass = (section) =>
    activeSection === section
      ? "text-pet-dark font-extrabold transition-colors"
      : "text-white font-bold hover:text-pet-dark transition-colors";

  const handleLogout = () => {
    localStorage.removeItem("@HoraDoPet:token");
    localStorage.removeItem("@HoraDoPet:user");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-pet-teal shadow-xs">
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between gap-4">
        {/* Logo Bragan */}
        <Link to="/" className="flex flex-col items-center leading-none select-none shrink-0">
          <span className="font-display text-2xl md:text-[26px] font-extrabold tracking-tight text-black">
            Hora do Pet
          </span>
          <span className="text-[11px] font-bold text-white tracking-wide mt-0.5">
            Clínica Veterinária
          </span>
        </Link>

        {/* Links das seções */}
        <nav className="hidden lg:flex items-center gap-8 text-[15px]">
          <a href="/#home" className={linkClass("home")}>
            Home
          </a>
          <a href="/#servicos" className={linkClass("servicos")}>
            Serviços
          </a>
          <a href="/#sobre" className={linkClass("sobre")}>
            Sobre nós
          </a>
          <a href="/#contato" className={linkClass("contato")}>
            Contato
          </a>
        </nav>

        {/* Área de Autenticação (Entrar / Criar Conta ou Usuário Logado) */}
        <div className="flex items-center gap-3">
          {token ? (
            <>
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl text-xs md:text-sm font-extrabold text-white hover:text-pet-dark transition-colors"
              >
                Olá, {user?.nome?.split(" ")[0] || "Tutor"}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-pet-dark hover:bg-slate-800 text-white font-extrabold text-xs md:text-sm transition-colors cursor-pointer"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login?mode=login"
                className="px-4 py-2 rounded-xl text-xs md:text-sm font-extrabold text-white border-2 border-white/80 hover:bg-white hover:text-pet-dark transition-colors"
              >
                Entrar
              </Link>
              <Link
                to="/login?mode=register"
                className="px-4 py-2.5 rounded-xl bg-pet-dark hover:bg-slate-800 text-white font-extrabold text-xs md:text-sm transition-colors"
              >
                Criar Conta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}