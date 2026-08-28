'use client'

import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans relative overflow-hidden flex flex-col justify-between p-6 md:p-12">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none"></div>

      <div className="max-w-5xl mx-auto w-full flex-grow flex flex-col justify-center py-10 relative z-10">

        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-500/20">
              💡
            </div>
            <div>
              <span className="font-bold text-xl tracking-wide bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                CAA + RA
              </span>
              <span className="text-xs block text-indigo-400 font-semibold uppercase tracking-widest">
                Realidad Aumentada
              </span>
            </div>
          </div>
        </header>

        {/* <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-none bg-gradient-to-r from-white via-indigo-200 to-emerald-200 bg-clip-text text-transparent">
            Aprende y Comunícate con Realidad Aumentada
          </h1>
          <p className="text-gray-400 text-lg md:text-xl leading-relaxed">
            Una plataforma interactiva diseñada para la Comunicación Aumentativa y Alternativa (CAA).
            Prepara las tarjetas, enfócalas con la cámara y mira los pictogramas cobrar vida a través de videos explicativos.
          </p>
        </div> */}

        {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md hover:border-slate-700/80 transition-colors">
            <div className="text-3xl mb-4 w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400 font-bold">
              1
            </div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-indigo-300">
              📥 Descarga
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Selecciona y descarga los pictogramas oficiales en un archivo PDF uniforme y listo para imprimir.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md hover:border-slate-700/80 transition-colors">
            <div className="text-3xl mb-4 w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 text-purple-400 font-bold">
              2
            </div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-purple-300">
              ✂️ Prepara
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Imprime y recorta las tarjetas. Distribúyelas en el espacio de aprendizaje o úsalas como apoyo visual.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md hover:border-slate-700/80 transition-colors">
            <div className="text-3xl mb-4 w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400 font-bold">
              3
            </div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-emerald-300">
              ✨ Escanea
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Abre la cámara de realidad aumentada, apunta a cualquier tarjeta y visualiza el video explicativo de la acción.
            </p>
          </div>
        </div> */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          <Link href="/cards" className="group">
            <div className="h-full bg-gradient-to-br from-indigo-950/30 via-slate-900/40 to-slate-950/50 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-xl transition-all duration-300 group-hover:scale-[1.02] group-hover:border-indigo-500/30 group-hover:shadow-indigo-500/10 flex flex-col justify-between">
              <div>
                <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-6 group-hover:bg-indigo-500/20 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black mb-3 text-indigo-200">
                  Tarjetas de Pictogramas
                </h2>
                <p className="text-gray-400 leading-relaxed text-sm mb-8">
                  Configura el formato de impresión A4, selecciona las acciones y descarga los marcadores oficiales listos para imprimir.
                </p>
              </div>
              <div className="flex items-center gap-2 font-bold text-indigo-400 group-hover:text-indigo-300 transition-colors">
                Configurar y Descargar PDF
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          </Link>

          <Link href="/ar" className="group">
            <div className="h-full bg-gradient-to-br from-emerald-950/30 via-slate-900/40 to-slate-950/50 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-xl transition-all duration-300 group-hover:scale-[1.02] group-hover:border-emerald-500/30 group-hover:shadow-emerald-500/10 flex flex-col justify-between">
              <div>
                <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-6 group-hover:bg-emerald-500/20 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black mb-3 text-emerald-200">
                  Cámara Realidad Aumentada
                </h2>
                <p className="text-gray-400 leading-relaxed text-sm mb-8">
                  Abre la cámara web o del móvil e interactúa en tiempo real con las tarjetas físicas impresas.
                </p>
              </div>
              <div className="flex items-center gap-2 font-bold text-emerald-400 group-hover:text-emerald-300 transition-colors">
                Iniciar Experiencia AR
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          </Link>

        </div>

      </div>

      <footer className="text-center py-6 border-t border-slate-900/60 relative z-10">
        <p className="text-xs text-gray-500">
          Proyecto CAA + Realidad Aumentada — Diseñado para el aprendizaje inclusivo.
        </p>
      </footer>
    </main>
  )
}
