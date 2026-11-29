'use client'
import Link from 'next/link'
import PagePhoto from '@/components/PagePhoto'
import photo from '@/assets/photos/client-meeting.jpg'
import { motion } from 'framer-motion'
import { reveal as fadeUp } from '@/lib/motion'
import { TRUST } from '@/lib/config'

const STATS = [
  { val: '2016',  label: 'Experiencia en campo',   color: '#b07828' },
  { val: '50+',   label: 'Entornos revisados',     color: '#3a7858' },
  { val: '3',     label: 'Áreas de especialidad',  color: '#4878b0' },
  { val: '<48h',  label: 'Ruta inicial',           color: '#3d88a5' },
]

const VALUES = [
  {
    color: '#b07828',
    title: 'Respuesta inmediata',
    desc: 'Respuesta con contexto técnico. Cuando algo se escala, lo atiende alguien que puede leer la configuración y hablar con el responsable operativo.',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    color: '#4878b0',
    title: 'Seguridad por diseño',
    desc: 'Primero se corrigen accesos de mayor riesgo, cuentas compartidas y rutas externas. Después se madura la arquitectura sin detener operación.',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M9.661 2.237a.531.531 0 01.678 0 11.947 11.947 0 007.078 2.749.5.5 0 01.479.425c.069.52.104 1.05.104 1.589 0 5.162-3.26 9.563-7.834 11.256a.48.48 0 01-.332 0C5.26 16.563 2 12.162 2 7a11.8 11.8 0 01.104-1.589.5.5 0 01.48-.425 11.947 11.947 0 007.077-2.749z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    color: '#3a7858',
    title: 'Transparencia total',
    desc: 'Documentación de cambios, decisiones, excepciones y pendientes aceptados. El cliente sabe qué se tocó y qué falta revisar.',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path d="M15.5 2A1.5 1.5 0 0014 3.5v13a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0016.5 2h-1zM9.5 6A1.5 1.5 0 008 7.5v9A1.5 1.5 0 009.5 18h1a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0010.5 6h-1zM3.5 10A1.5 1.5 0 002 11.5v5A1.5 1.5 0 003.5 18h1A1.5 1.5 0 006 16.5v-5A1.5 1.5 0 004.5 10h-1z" />
      </svg>
    ),
  },
  {
    color: '#3d88a5',
    title: 'Resultados medibles',
    desc: 'Acordamos criterios de cierre antes de iniciar: evidencia, validación con usuarios y pendientes que quedan bajo dueño interno.',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M10 1a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0V1.75A.75.75 0 0110 1zM5.05 3.05a.75.75 0 011.06 0l1.062 1.06A.75.75 0 116.11 5.173L5.05 4.11a.75.75 0 010-1.06zm9.9 0a.75.75 0 010 1.06l-1.06 1.062a.75.75 0 01-1.062-1.061l1.061-1.06a.75.75 0 011.06 0zM3 8a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5H3.75A.75.75 0 013 8zm11 0a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5A.75.75 0 0114 8zm-6.828 2.172a.75.75 0 010 1.06L6.11 12.294a.75.75 0 01-1.06-1.06l1.06-1.062a.75.75 0 011.06 0zm3.656 0a.75.75 0 011.06 0l1.062 1.06a.75.75 0 11-1.061 1.062l-1.06-1.061a.75.75 0 010-1.061zM10 11a1 1 0 110 2 1 1 0 010-2z" clipRule="evenodd" />
      </svg>
    ),
  },
]

// Technology specializations — platforms we implement operationally
const CERTS = [
  { label: 'Fortinet FortiGate', color: '#4878b0' },
  { label: 'Microsoft 365',      color: '#3a7858' },
  { label: 'Intune & Entra ID',  color: '#3a7858' },
  { label: 'Axis · Hikvision',   color: '#3d88a5' },
  { label: 'Cisco · HP Aruba',   color: '#4878b0' },
]

export default function NosotrosPage() {
  return (
    <div className="min-h-screen py-16 px-4 sm:px-8">
      <div className="page-container [--page-measure:64rem]">

        {/* Header */}
        <motion.div {...fadeUp(0)} className="mb-12">
          <span className="label">Quiénes somos</span>
          <h1 className="text-4xl sm:text-5xl font-semibold text-noc-white mt-3 mb-6 leading-tight">
            El equipo que implementa,<br />{' '}
            <span className="text-gradient-amber">no solo asesora</span>
          </h1>
          <p className="text-zinc-400 text-lg leading-relaxed max-w-2xl">
            Desde 2016 trabajamos con redes, identidad, seguridad y soporte para empresas en México. Cada proyecto conserva un ingeniero responsable de principio a cierre, con decisiones y pendientes documentados.
          </p>
          <PagePhoto src={photo} alt="Reunión de trabajo entre consultor y cliente" priority />
        </motion.div>

        {/* Stats strip */}
        <motion.div {...fadeUp(0)} className="flex flex-wrap gap-10 mb-16 pt-2">
          {STATS.map(({ val, label, color }) => (
            <div key={label} className="flex flex-col gap-1">
              <div className="text-[2.2rem] font-semibold font-mono leading-none" style={{ color }}>{val}</div>
              <div className="text-zinc-600 text-xs mt-1">{label}</div>
            </div>
          ))}
        </motion.div>

        {/* Values */}
        <motion.div {...fadeUp(0)} className="mb-4">
          <span className="label block mb-6">Nuestros valores</span>
        </motion.div>
        <div className="mb-16" style={{ borderTop: '1px solid rgba(255,255,255,0.045)' }}>
          {VALUES.map(({ color, title, desc, icon }, i) => (
            <motion.div key={title} {...fadeUp(i * 0.010)}
              className="flex items-start gap-5 py-7"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.045)' }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: color + '12', color }}>
                {icon}
              </div>
              <div>
                <div className="text-zinc-100 font-semibold text-[15px] mb-2">{title}</div>
                <p className="text-zinc-500 text-sm leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Technology stack */}
        <motion.div {...fadeUp(0)} className="mb-16">
          <span className="label block mb-5">Stack operativo</span>
          <div className="flex flex-wrap gap-x-7 gap-y-4">
            {CERTS.map(({ label, color }) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="text-zinc-400 text-sm">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp(0)} className="operator-proof-section mb-16">
          <div>
            <span className="label block mb-4">Cómo cuidamos producción</span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-noc-white leading-tight mb-4">
              Señales verificables antes de tocar sistemas críticos.
            </h2>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-xl">
              Velkor trabaja con límites claros: alcance, responsables, rollback y evidencia.
              La confianza no depende de una promesa visual, sino de cómo se controla cada cambio.
            </p>
          </div>
          <div className="operator-proof-list">
            {[...TRUST.serviceBoundaries, ...TRUST.secureCommunications].map(item => (
              <div key={item} className="operator-proof-item">
                <span />
                <p>{item}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div {...fadeUp(0)} className="text-center border-t border-surface-border pt-14">
          <h3 className="text-2xl font-semibold text-noc-white mb-3">¿Listo para trabajar juntos?</h3>
          <p className="text-zinc-500 mb-6 max-w-sm mx-auto">
            Empecemos con una evaluación técnica acotada: contexto, riesgos reales y siguiente paso sin venta forzada.
          </p>
          <Link href="/assessments" className="btn-amber px-10 py-4 text-[15px]">
            Solicitar evaluación →
          </Link>
        </motion.div>

      </div>
    </div>
  )
}
