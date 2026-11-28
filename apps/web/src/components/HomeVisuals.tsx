import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Camera,
  Clock,
  FileCheck2,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Network,
  Router,
  ShieldCheck,
  Undo2,
  Users,
  type LucideIcon,
} from 'lucide-react'
import heroPhoto from '@/assets/photos/hero-datacenter-engineer.jpg'
import networkPhoto from '@/assets/photos/network-patch-panel.jpg'
import identityPhoto from '@/assets/photos/identity-mfa-laptop-phone.jpg'
import cctvPhoto from '@/assets/photos/cctv-cameras.jpg'
import teamPhoto from '@/assets/photos/team-working-session.jpg'

// Stock photography: Unsplash License (free commercial use). Source IDs are
// listed in docs/PHOTO_CREDITS.md.

export function HeroPhoto({ evidence }: { evidence: ReadonlyArray<{ label: string; value: string }> }) {
  return (
    <div className="hero-photo">
      <div className="hero-photo__frame">
        <Image
          src={heroPhoto}
          alt="Ingeniera revisando un centro de datos con una tableta"
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="hero-photo__img"
        />
      </div>
      <div className="hero-photo__card" aria-label="Controles de ejemplo">
        <div className="hero-photo__card-title">
          <ShieldCheck aria-hidden="true" size={16} />
          Controles que dejamos documentados
        </div>
        <ul>
          {evidence.map(item => (
            <li key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export const DECISION_ICONS: Record<string, LucideIcon> = {
  'Qué hacemos': ShieldCheck,
  'Para quién': Users,
  'Qué entregamos': FileCheck2,
  'Cómo empieza': ArrowRight,
}

const SERVICES = [
  {
    href: '/servicios/ciberseguridad',
    icon: Network,
    title: 'Redes y ciberseguridad',
    text: 'Segmentación, firewall y acceso remoto sin detener la operación.',
    photo: networkPhoto,
    alt: 'Panel de parcheo con cables de red conectados',
  },
  {
    href: '/servicios/identidad-acceso',
    icon: Fingerprint,
    title: 'Identidad y acceso',
    text: 'MFA, Microsoft 365, Entra ID e Intune para que solo entre quien debe.',
    photo: identityPhoto,
    alt: 'Persona usando laptop y teléfono para verificar su acceso',
  },
  {
    href: '/servicios/videovigilancia',
    icon: Camera,
    title: 'Videovigilancia IP',
    text: 'Cámaras, grabación y acceso remoto en una red separada y segura.',
    photo: cctvPhoto,
    alt: 'Muro con cámaras de seguridad',
  },
] as const

export function ServicesShowcase() {
  return (
    <section className="home-services px-4 sm:px-8" aria-labelledby="home-services-title">
      <div className="max-w-7xl mx-auto">
        <div className="home-services__head">
          <span className="label">Servicios</span>
          <h2 id="home-services-title" className="section-heading">Tres frentes, un mismo equipo.</h2>
        </div>
        <div className="home-services__grid">
          {SERVICES.map(service => {
            const Icon = service.icon
            return (
              <Link key={service.href} href={service.href} className="home-service-card group">
                <div className="home-service-card__media">
                  <Image
                    src={service.photo}
                    alt={service.alt}
                    placeholder="blur"
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                    className="home-service-card__img"
                  />
                </div>
                <div className="home-service-card__body">
                  <span className="home-service-card__icon" aria-hidden="true"><Icon size={20} /></span>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <span className="home-service-card__more">
                    Ver servicio <ArrowRight aria-hidden="true" size={16} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const TECHNOLOGIES = [
  { icon: Router, label: 'Fortinet / FortiGate' },
  { icon: KeyRound, label: 'Microsoft 365' },
  { icon: Fingerprint, label: 'Entra ID' },
  { icon: LockKeyhole, label: 'Intune' },
  { icon: Camera, label: 'CCTV IP / NVR' },
  { icon: Network, label: 'VLAN y VPN' },
] as const

const COMMITMENTS = [
  { icon: Clock, title: 'Respuesta en 1 día hábil', text: 'Revisamos tu caso y te proponemos el primer paso concreto.' },
  { icon: Undo2, title: 'Cambios con plan de regreso', text: 'Cada cambio en producción tiene ventana, responsable y rollback.' },
  { icon: LockKeyhole, title: 'Confidencialidad', text: 'Tu información y evidencia se manejan bajo acuerdo de confidencialidad.' },
] as const

export function TrustBand() {
  return (
    <section className="home-trust px-4 sm:px-8" aria-labelledby="home-trust-title">
      <div className="max-w-7xl mx-auto">
        <h2 id="home-trust-title" className="sr-only">Por qué trabajar con Velkor</h2>
        <div className="home-trust__commitments">
          {COMMITMENTS.map(item => {
            const Icon = item.icon
            return (
              <div key={item.title} className="home-trust__item">
                <span className="home-trust__icon" aria-hidden="true"><Icon size={20} /></span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </div>
            )
          })}
        </div>
        <div className="home-trust__tech">
          <span>Tecnologías que operamos</span>
          <ul>
            {TECHNOLOGIES.map(tech => {
              const Icon = tech.icon
              return (
                <li key={tech.label}><Icon aria-hidden="true" size={16} />{tech.label}</li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function TeamPhoto() {
  return (
    <figure className="home-team-photo">
      <Image
        src={teamPhoto}
        alt="Equipo de trabajo revisando un proyecto en laptops"
        placeholder="blur"
        sizes="(min-width: 1024px) 40vw, 100vw"
        className="home-team-photo__img"
      />
    </figure>
  )
}
