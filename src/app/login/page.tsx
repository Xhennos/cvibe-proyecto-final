import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Accede a tu perfil CVibe para recuperar tu CV y tus créditos.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const clerkEnabled = Boolean(clerkKey && process.env.CLERK_SECRET_KEY) && (process.env.NODE_ENV === "production" || !clerkKey?.startsWith("pk_live_"));

  if (!clerkEnabled) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-6 py-8">
        <Link href="/" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-widest hover:text-[#b0000a] focus-visible:outline-2 focus-visible:outline-[#e30613]">
          CVibe
        </Link>
        <section className="my-auto border-t-2 border-black pt-8 dark:border-[#737373]">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b0000a] dark:text-[#ff3b30]">Tu perfil</p>
          <h1 className="mt-4 text-4xl font-bold leading-none tracking-tighter">Acceso disponible en CVibe.</h1>
          <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">El entorno local usa claves de producción. Para iniciar sesión, abre cvibe.online o configura claves de desarrollo de Clerk en .env.local.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="login-page relative min-h-[100dvh] overflow-x-hidden bg-[#f4f1ed] px-3 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] dark:bg-[#0a0a0a] sm:min-h-screen sm:px-8 sm:py-10">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#e30613] opacity-10 blur-3xl dark:opacity-20" />
      <div className="mx-auto grid max-w-6xl items-center gap-6 sm:min-h-[calc(100vh-5rem)] sm:gap-8 lg:grid-cols-[1fr_440px] lg:gap-20">
        <section className="hidden lg:block">
           <Link href="/" className="inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-[0.22em] text-[#e30613]">CVibe</Link>
          <p className="mt-16 max-w-xl text-[clamp(3.5rem,7vw,6.8rem)] font-black leading-[0.86] tracking-[-0.08em] text-[#111111] dark:text-[#f5f5f5]">
            Tu mejor CV empieza aquí.
          </p>
          <div className="mt-14 grid max-w-xl grid-cols-2 gap-px border border-black bg-black dark:border-[#737373] dark:bg-[#737373]">
            {[
              ["01", "Recupera tu CV", "Guarda tu perfil y vuelve a usarlo en cada postulación."],
              ["02", "Adapta cada oferta", "Un CV distinto para lo que cada empresa busca."],
            ].map(([number, title, text]) => (
              <div key={number} className="bg-[#f4f1ed] p-5 dark:bg-[#111111]">
                <span className="text-2xl font-black text-[#e30613]">{number}</span>
                <h2 className="mt-8 text-sm font-bold uppercase tracking-wider text-[#111111] dark:text-[#f5f5f5]">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-[calc(100%-0.75rem)] min-w-0 max-w-md sm:w-full">
          <div className="mb-4 flex items-center sm:mb-6 lg:hidden">
          <Link href="/" className="text-xs font-bold uppercase tracking-[0.22em] text-[#e30613]">CVibe</Link>
          </div>
          <div className="mr-1.5 border border-black bg-white p-4 shadow-[6px_6px_0_#e30613] dark:border-[#737373] dark:bg-[#111111] dark:shadow-[6px_6px_0_#7f1d1d] sm:mr-0 sm:p-8 sm:shadow-[10px_10px_0_#e30613] sm:dark:shadow-[10px_10px_0_#7f1d1d]">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">Tu espacio de trabajo</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-[#111111] dark:text-[#f5f5f5] sm:mt-3 sm:text-3xl">Entra a tu perfil.</h1>
            <p className="mt-2 mb-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:mt-3 sm:mb-8">
              Recupera tu CV guardado, tus créditos y todo lo que ya has preparado para tus postulaciones.
            </p>
            <SignIn
              routing="hash"
              appearance={{
                variables: {
                  colorPrimary: "#E30613",
                  fontFamily: "var(--font-inter)",
                  borderRadius: "0px",
                },
                elements: {
                  rootBox: "w-full min-w-0",
                  cardBox: "w-full min-w-0",
                  card: "w-full min-w-0 border-0 bg-transparent p-0 shadow-none",
                  main: "w-full min-w-0",
                  headerTitle: "tracking-tight",
                  formButtonPrimary: "bg-black hover:bg-[#E30613] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]",
                  footerActionLink: "text-[#b0000a] dark:text-[#ff3b30]",
                  socialButtonsBlockButton: "rounded-none border-black dark:border-[#737373]",
                  formFieldInput: "rounded-none border-black dark:border-[#737373] dark:bg-[#0a0a0a]",
                },
              }}
            />
          </div>
          <p className="mt-4 text-center text-[10px] font-semibold uppercase tracking-widest text-neutral-500 sm:mt-6">
            Tus datos quedan asociados a tu cuenta de forma segura.
          </p>
        </section>
      </div>
    </main>
  );
}
