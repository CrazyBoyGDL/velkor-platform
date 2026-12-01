import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Cctv, MonitorSmartphone, ShieldCheck } from 'lucide-react'
import intunePhoto from '@/assets/photos/identity-mfa-laptop-phone.jpg'
import networkPhoto from '@/assets/photos/network-patch-panel.jpg'
import cctvPhoto from '@/assets/photos/cctv-cameras.jpg'

export const metadata: Metadata = {
  title: 'Recursos Técnicos Gratuitos | Guías y Checklists IT',
  description:
    'Checklists y guías técnicas gratuitas: hardening Fortinet, implementación de Intune y evaluación de sistemas CCTV. Acceso inmediato sin costo.',
  alternates: { canonical: 'https://velkor.com.mx/recursos' },
  openGraph: {
    title: 'Recursos Técnicos Gratuitos | Velkor',
    description: 'Guías y checklists para equipos IT: Fortinet, Intune, CCTV.',
  },
}

const RESOURCES = [
  {
    href: '/recursos/intune-checklist',
    Icon: MonitorSmartphone,
    photo: intunePhoto,
    hex: '#5FB08A',
    eyebrow: 'IDENTIDAD & ACCESO',
    title: 'Lista de verificación: Implementación de Microsoft Intune',
    desc: 'Checklist de 30+ puntos para desplegar Intune correctamente: desde licencias hasta Autopilot y políticas de cumplimiento.',
    tags: ['Intune', 'Entra ID', 'Autopilot', 'MFA'],
    time: '10 min lectura',
  },
  {
    href: '/recursos/fortinet-hardening',
    Icon: ShieldCheck,
    photo: networkPhoto,
    hex: '#7FA6D6',
    eyebrow: 'REDES & CIBERSEGURIDAD',
    title: 'Guía de Hardening: Fortinet FortiGate',
    desc: 'Configuraciones esenciales para asegurar tu FortiGate: acceso administrativo, IPS, logging, VLAN segmentation y SSL inspection.',
    tags: ['FortiGate', 'Hardening', 'VLAN', 'IPS/IDS'],
    time: '12 min lectura',
  },
  {
    href: '/recursos/cctv-evaluacion',
    Icon: Cctv,
    photo: cctvPhoto,
    hex: '#6FB3CC',
    eyebrow: 'VIDEOVIGILANCIA IP',
    title: 'Guía de evaluación: Sistema CCTV IP empresarial',
    desc: 'Criterios técnicos para evaluar, dimensionar e implementar un sistema de videovigilancia IP: cámaras, NVR, red y analítica.',
    tags: ['Axis', 'NVR', 'PoE+', 'IA Analytics'],
    time: '8 min lectura',
  },
]

export default function RecursosPage() {
  return (
    <div className="min-h-screen py-16 px-4 sm:px-8">
      <div className="page-container [--page-measure:56rem]">

        {/* Header */}
        <div className="mb-14">
          <span className="label">Recursos técnicos</span>
          <h1 className="text-4xl sm:text-5xl font-semibold text-noc-white mt-3 mb-4 leading-tight">
            Guías técnicas<br />{' '}
            <span className="text-gradient-amber">sin registro previo</span>
          </h1>
          <p className="text-zinc-500 text-base max-w-xl leading-relaxed">
            Checklists y guías creadas por nuestros ingenieros para equipos IT que implementan infraestructura empresarial. Acceso inmediato, sin spam.
          </p>
        </div>

        {/* Resource cards */}
        <div className="space-y-5">
          {RESOURCES.map(({ href, hex, eyebrow, title, desc, tags, time, Icon, photo }) => (
            <Link
              key={href}
              href={href}
              className="block group card p-0 overflow-hidden hover:border-zinc-600 transition-all duration-300"
              style={{ borderLeftColor: hex, borderLeftWidth: 3 }}
            >
              <div className="sm:flex">
              <div className="relative h-40 sm:h-auto sm:w-56 flex-shrink-0 overflow-hidden">
                <Image src={photo} alt="" fill placeholder="blur" sizes="(min-width: 640px) 224px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                <span className="absolute left-4 bottom-4 sm:bottom-auto sm:top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0A1019]/85" style={{ color: hex }} aria-hidden="true">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
              </div>
              <div className="p-7 flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <span className="badge text-xs font-mono" style={{ color: hex, backgroundColor: hex + '18' }}>
                    {eyebrow}
                  </span>
                  <span className="text-zinc-400 text-xs font-mono">{time}</span>
                </div>
                <h2 className="text-noc-white font-semibold text-lg sm:text-xl mb-3 group-hover:text-white transition-colors leading-snug">
                  {title}
                </h2>
                <p className="text-zinc-500 text-sm leading-relaxed mb-5">{desc}</p>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {tags.map(t => (
                      <span key={t} className="text-xs font-mono text-zinc-400 bg-surface-raised px-2 py-0.5 rounded">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="text-sm font-semibold flex-shrink-0 transition-transform group-hover:translate-x-0.5" style={{ color: hex }}>
                    Acceder al recurso →
                  </span>
                </div>
              </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="mt-16 card p-10 text-center border-amber/20">
          <h3 className="text-xl font-semibold text-noc-white mb-3">¿Necesitas asesoría directa?</h3>
          <p className="text-zinc-500 text-sm mb-6 max-w-sm mx-auto leading-relaxed">
            Nuestros ingenieros pueden revisar tu caso específico y orientarte más allá de cualquier guía genérica.
          </p>
          <Link href="/assessments" className="btn-amber px-10 py-3.5 text-[15px]">
            Evaluación técnica →
          </Link>
        </div>
      </div>
    </div>
  )
}
