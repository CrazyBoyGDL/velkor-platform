'use client'
import Link from 'next/link'
import Logo from './Logo'
import { COMPANY, CONTACT, TRUST, SITE_DOMAIN, LEGAL } from '@/lib/config'
import ProtectedEmail from '@/components/ProtectedEmail'

const LINKS = {
  Servicios: [
    ['Redes empresariales',  '/servicios'],
    ['Ciberseguridad',        '/servicios/ciberseguridad'],
    ['Identidad & Acceso',    '/servicios/identidad-acceso'],
    ['CCTV & Vigilancia',     '/servicios/videovigilancia'],
  ],
  Método: [
    ['Metodología',           '/framework'],
    ['Framework operacional', '/framework/operational-framework'],
    ['Evidencia técnica',     '/framework/evidence'],
    ['Motor de contenido',    '/framework/content-engine'],
  ],
  Empresa: [
    ['Casos técnicos',        '/casos'],
    ['Nosotros',              '/nosotros'],
    ['Blog técnico',          '/blog'],
    ['Revisar escenario',     '/assessments'],
  ],
}

export default function Footer() {
  return (
    <footer
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #070709 0%, #050507 100%)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      {/* Topology grid */}
      <div className="absolute inset-0 bg-topology opacity-15 pointer-events-none" />

      {/* Top edge */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(100,116,139,0.18) 40%, rgba(100,116,139,0.18) 60%, transparent)',
        }}
      />

      <div className="relative z-10 max-w-[84rem] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">

          {/* Brand — 2 cols */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-5 group w-fit">
              <Logo className="w-8 h-8" animated={false} />
              <div className="leading-none">
                <div className="brand-lockup-title text-sm group-hover:text-zinc-300 transition-colors">VELKOR</div>
                <div className="brand-lockup-subtitle">SYSTEMS</div>
              </div>
            </Link>

            <p className="text-zinc-600 text-sm leading-relaxed max-w-xs mb-4">
              {COMPANY.description}
            </p>

            {/* Service regions */}
            <div className="mb-4">
              <div className="text-zinc-700 text-xs font-mono tracking-normal mb-2">COBERTURA</div>
              {TRUST.serviceRegions.slice(0, 2).map(r => (
                <div key={r} className="flex items-center gap-1.5 mb-1">
                  <span className="w-1 h-1 rounded-full bg-zinc-700 flex-shrink-0" />
                  <span className="text-zinc-700 text-xs font-mono">{r}</span>
                </div>
              ))}
            </div>

            {/* Operational status */}
            <div className="flex items-center gap-2 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-noc-green animate-pulse-slow" />
              <span className="text-zinc-600 text-xs font-mono tracking-normal">SOPORTE TÉCNICO ACTIVO</span>
            </div>

            <div className="mb-5">
              <div className="text-zinc-700 text-xs font-mono tracking-normal mb-2">OPERACIÓN</div>
              {TRUST.engagementModels.map(model => (
                <div key={model} className="flex items-start gap-1.5 mb-1">
                  <span className="w-1 h-1 rounded-full bg-zinc-700 flex-shrink-0 mt-1.5" />
                  <span className="text-zinc-700 text-xs font-mono leading-relaxed">{model}</span>
                </div>
              ))}
            </div>

            {/* Technology stack chips */}
            <div className="flex flex-wrap gap-2">
              {TRUST.technologies.map(({ label, color }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono text-zinc-600"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-5 text-xs font-mono text-zinc-700 leading-relaxed max-w-sm">
              Consultoría e implementación de tecnología para empresas.
            </div>

            <div className="mt-3 text-xs font-mono text-zinc-700 leading-relaxed max-w-sm">
              {TRUST.secureCommunications.join(' · ')}
            </div>
          </div>

          {/* Nav link groups — 3 cols */}
          {Object.entries(LINKS).map(([group, items]) => (
            <div key={group}>
              <h4 className="label text-xs mb-5">{group}</h4>
              <ul className="space-y-3">
                {items.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-zinc-400 hover:text-zinc-200 text-sm transition-colors flex items-center gap-1.5 group/link min-h-11 sm:min-h-0 py-1"
                    >
                      <span className="w-1 h-1 rounded-full bg-zinc-800 group-hover/link:bg-zinc-500 transition-colors" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact strip */}
        <div
          className="mt-12 pt-6 pb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
        >
          <div className="flex flex-wrap items-center gap-4">
            <ProtectedEmail className="text-zinc-400 hover:text-zinc-200 text-sm transition-colors flex items-center gap-1.5 min-h-11 sm:min-h-0">
              {address => (<><span className="w-1 h-1 rounded-full bg-zinc-700" />{address}</>)}
            </ProtectedEmail>
            {CONTACT.linkedin && (
              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-zinc-200 text-sm transition-colors flex items-center gap-1.5 min-h-11 sm:min-h-0"
              >
                <span className="w-1 h-1 rounded-full bg-zinc-700" />
                LinkedIn
              </a>
            )}
            <Link
              href={TRUST.responsibleDisclosure.href}
              className="text-zinc-400 hover:text-zinc-200 text-sm transition-colors flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <span className="w-1 h-1 rounded-full bg-zinc-700" />
              Reporte responsable
            </Link>
          </div>

          {/* Legal links */}
          <div className="flex flex-wrap items-center gap-x-4 text-zinc-400 text-xs">
            <Link href={LEGAL.privacyPolicyUrl} className="hover:text-zinc-200 transition-colors inline-flex items-center min-h-11 sm:min-h-0">
              Privacidad
            </Link>
            <span className="text-zinc-800">·</span>
            <Link href={LEGAL.termsOfServiceUrl} className="hover:text-zinc-200 transition-colors inline-flex items-center min-h-11 sm:min-h-0">
              Términos
            </Link>
            <span className="text-zinc-800">·</span>
            <Link href={LEGAL.cookiePolicyUrl} className="hover:text-zinc-200 transition-colors inline-flex items-center min-h-11 sm:min-h-0">
              Cookies
            </Link>
            <span className="text-zinc-800">·</span>
            <Link href="/contacto" className="hover:text-zinc-200 transition-colors inline-flex items-center min-h-11 sm:min-h-0">
              Contacto
            </Link>
          </div>
        </div>

        {/* Copyright + version */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <p className="text-zinc-700 text-xs font-mono">
            © {new Date().getFullYear()} {COMPANY.name} · Todos los derechos reservados · {COMPANY.region}
          </p>
          <div className="flex items-center gap-3 text-zinc-800 text-xs font-mono">
            <span>{SITE_DOMAIN}</span>
            <span>·</span>
            <span>{COMPANY.version}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
