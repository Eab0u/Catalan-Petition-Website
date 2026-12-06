import React from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import AnimatedContent from "../components/AnimatedContent";

type ResultStatus = "success" | "cancelled" | "error";

const ERROR_MESSAGES: Record<string, string> = {
  ja_signat: "Ja hem registrat una signatura amb aquest NIF/NIE. Cada persona pot signar una sola vegada.",
  sessio_expirada: "La sessió ha expirat. Torna a intentar-ho.",
  sessio_invalida: "Sessió invàlida. Torna a intentar-ho.",
  consent_required: "Has d'acceptar el tractament de dades per signar.",
  dades_requerides: "Falten dades obligatòries del formulari.",
  dni_no_coincideix: "El DNI/NIE introduït no coincideix amb el del teu idCAT Mòbil.",
  massa_peticions: "S'han realitzat massa intents des d'aquesta adreça IP. Torna-ho a provar d'aquí a una hora.",
  params_invalids: "Paràmetres invàlids rebuts del servei de signatura.",
  signatura_fallida: "El servei de signatura ha retornat un error.",
  server_error: "Error intern del servidor. Torna a intentar-ho en uns minuts.",
};

function SuccessView({ onHome }: { onHome: () => void }) {
  return (
    <div className="text-center space-y-6">
      <div className="text-6xl text-white">✓</div>
      <h1 className="text-3xl md:text-4xl font-vastago font-bold text-white">
        Signatura registrada!
      </h1>
      <p className="text-lg text-gray-300 max-w-md mx-auto leading-relaxed">
        Gràcies per signar la ILP Llei Electoral Catalana. La teva signatura
        electrònica ha estat verificada i registrada correctament.
      </p>
      <p className="text-sm text-gray-500">
        Rebràs una confirmació per correu electrònic si has facilitat la teva
        adreça en el procés d'idCAT Mòbil.
      </p>
      <button onClick={onHome} className="mt-4 cursor-pointer shrink-0 whitespace-nowrap rounded-2xl px-8 py-4 text-base font-semibold text-white border border-white/30 bg-white/10 backdrop-blur-xl shadow-lg transition-all duration-300 hover:scale-105 hover:bg-white/20">
        Tornar a la pàgina principal
      </button>
    </div>
  );
}

function CancelledView({ onRetry, onHome }: { onRetry: () => void; onHome: () => void }) {
  return (
    <div className="text-center space-y-6">
      <div className="text-6xl text-white">↩</div>
      <h1 className="text-3xl md:text-4xl font-vastago font-bold text-white">
        Signatura cancel·lada
      </h1>
      <p className="text-lg text-gray-300 max-w-md mx-auto leading-relaxed">
        Has cancel·lat el procés de signatura. Pots tornar a intentar-ho quan
        vulguis.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button onClick={onRetry} className="cursor-pointer whitespace-nowrap rounded-2xl px-8 py-4 text-base font-semibold text-black bg-white hover:bg-neutral-200 transition-colors duration-150 shadow-lg">
          Tornar a signar
        </button>
        <button onClick={onHome} className="cursor-pointer shrink-0 whitespace-nowrap rounded-2xl px-8 py-4 text-base font-semibold text-white border border-white/30 bg-white/10 transition-all duration-300 hover:scale-105">
          Pàgina principal
        </button>
      </div>
    </div>
  );
}

function ErrorView({
  message,
  onRetry,
  onHome,
}: {
  message: string;
  onRetry: () => void;
  onHome: () => void;
}) {
  const isRetryable = !["ja_signat", "consent_required"].includes(message);

  return (
    <div className="text-center space-y-6">
      <div className="text-6xl text-white">✗</div>
      <h1 className="text-3xl md:text-4xl font-vastago font-bold text-white">
        Error en la signatura
      </h1>
      <p className="text-lg text-gray-300 max-w-md mx-auto leading-relaxed">
        {ERROR_MESSAGES[message] ?? "S'ha produït un error inesperat."}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {isRetryable && (
          <button onClick={onRetry} className="cursor-pointer whitespace-nowrap rounded-2xl px-8 py-4 text-base font-semibold text-black bg-white hover:bg-neutral-200 transition-colors duration-150 shadow-lg">
            Tornar a intentar
          </button>
        )}
        <button onClick={onHome} className="cursor-pointer shrink-0 whitespace-nowrap rounded-2xl px-8 py-4 text-base font-semibold text-white border border-white/30 bg-white/10 backdrop-blur-xl shadow-lg transition-all duration-300 hover:scale-105">
          Pàgina principal
        </button>
      </div>
    </div>
  );
}

export default function SignResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const status = (searchParams.get("status") ?? "error") as ResultStatus;
  const message = searchParams.get("message") ?? "server_error";

  const goHome = () => navigate("/");
  const goSign = () => navigate("/sign");

  return (
    <main className="relative min-h-dvh w-full flex items-center justify-center px-4 bg-black">
      <div className="relative z-10 w-full max-w-lg p-8 rounded-2xl border border-white/10 bg-white/5">
        <AnimatedContent distance={40} direction="vertical" duration={0.8}>
          {status === "success" && <SuccessView onHome={goHome} />}
          {status === "cancelled" && <CancelledView onRetry={goSign} onHome={goHome} />}
          {status === "error" && (
            <ErrorView message={message} onRetry={goSign} onHome={goHome} />
          )}
        </AnimatedContent>
      </div>
    </main>
  );
}
