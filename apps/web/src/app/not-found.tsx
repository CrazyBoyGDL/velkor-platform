import Link from 'next/link'
import { ArrowRight, BookOpen, Briefcase, Layers, MessageSquare } from 'lucide-react'

const DESTINOS = [
  { href: '/servicios', Icon: Layers, title: 'Servicios', desc: 'Redes, identidad y videovigilancia.' },
  { href: '/casos', Icon: Briefcase, title: 'Casos', desc: 'Proyectos reales con decisiones y resultados.' },
  { href: '/recursos', Icon: BookOpen, title: 'Guías técnicas', desc: 'Checklists de Fortinet, Intune y CCTV.' },
  { href: '/contacto', Icon: MessageSquare, title: 'Contacto', desc: 'Respuesta de un ingeniero en menos de 24 h.' },
]

export default function NotFound() {
  return (
    <div className="min-h-[70vh] py-16 px-4 sm:px-8">
      <div className="page-container [--page-measure:48rem]">
        <div>
          <span className="label">Error 404</span>
          <h1 className="text-4xl sm:text-5xl font-semibold text-noc-white mt-3 mb-4 leading-tight">
            Esta página no existe <span className="text-gradient-amber">o cambió de lugar.</span>
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed mb-8 max-w-xl">
            Revisa la dirección o elige a dónde quieres ir. Si llegaste desde un enlace nuestro, avísanos y lo corregimos.
          </p>

          <pre className="mb-10 overflow-x-auto rounded-lg border border-surface-border bg-surface-card p-4 text-sm leading-relaxed text-zinc-300" aria-label="Respuesta del servidor">
            <code>
              <span className="text-noc-green">GET</span> /ruta-solicitada{'\n'}
              <span className="text-noc-red">404</span> Not Found · sin redirección automática
            </code>
          </pre>

          <nav aria-label="Destinos sugeridos" className="grid sm:grid-cols-2 gap-3 mb-10">
            {DESTINOS.map(({ href, Icon, title, desc }) => (
              <Link key={href} href={href} className="card group flex items-start gap-4 p-5 hover:border-zinc-500 transition-colors">
                <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-[rgba(92,200,224,0.22)] bg-[rgba(92,200,224,0.08)] text-[#5CC8E0]" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <span className="flex-1">
                  <span className="flex items-center gap-1.5 font-semibold text-noc-white">
                    {title}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1 block text-sm text-zinc-400">{desc}</span>
                </span>
              </Link>
            ))}
          </nav>

          <Link href="/" className="btn-amber px-8 py-3">
            Volver al inicio →
          </Link>
        </div>
      </div>
    </div>
  )
}
