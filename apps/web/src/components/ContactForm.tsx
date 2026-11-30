'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { trackCTA, trackEvent } from '@/components/Analytics'
import { Events } from '@/lib/analyticsEvents'
import { getWhatsAppHref } from '@/lib/consultiveCta'
import ProtectedEmail from '@/components/ProtectedEmail'
import TurnstileWidget, { isTurnstileEnabled } from '@/components/TurnstileWidget'
import { useFormToken, FORM_TOKEN_EXPIRED } from '@/lib/useFormToken'

const SERVICES = [
  'Redes & Ciberseguridad',
  'Identidad & Acceso (Intune / Entra ID)',
  'Videovigilancia IP',
  'Microsoft 365 / Cloud',
  'Monitoreo y soporte',
  'Otro',
]

const WA_HREF = getWhatsAppHref('Hola, quiero contarles un escenario técnico y revisar el primer paso con Velkor.')

type Status = 'idle' | 'loading' | 'done' | 'fallback' | 'error'
type FieldKey = 'name' | 'email' | 'company' | 'phone' | 'message'

type ContactFieldConfig = {
  key: Exclude<FieldKey, 'message'>
  id: string
  name: 'name' | 'email' | 'company' | 'phone'
  label: string
  type: 'text' | 'email' | 'tel'
  value: string
  setter: (value: string) => void
  placeholder: string
  required: boolean
  autoComplete: string
  inputMode?: 'text' | 'email' | 'tel'
  enterKeyHint?: 'next' | 'done'
}

export default function ContactForm() {
  const renderedAtRef = useRef(Date.now())
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [company, setCompany] = useState('')
  const [phone,   setPhone]   = useState('')
  const [service, setService] = useState('')
  const [message, setMessage] = useState('')
  const [hp, setHp] = useState('')
  const [status,  setStatus]  = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [started, setStarted] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0)
  const turnstileRequired = isTurnstileEnabled()
  const formToken = useFormToken('contact')
  const contactFields: ContactFieldConfig[] = [
    {
      key: 'name',
      id: 'contact-name',
      name: 'name',
      label: 'Nombre completo',
      type: 'text',
      value: name,
      setter: setName,
      placeholder: 'Juan Pérez',
      required: true,
      autoComplete: 'name',
      enterKeyHint: 'next',
    },
    {
      key: 'email',
      id: 'contact-email',
      name: 'email',
      label: 'Correo electrónico',
      type: 'email',
      value: email,
      setter: setEmail,
      placeholder: 'juan@empresa.com',
      required: true,
      autoComplete: 'email',
      inputMode: 'email',
      enterKeyHint: 'next',
    },
    {
      key: 'company',
      id: 'contact-company',
      name: 'company',
      label: 'Empresa',
      type: 'text',
      value: company,
      setter: setCompany,
      placeholder: 'Corporativo XYZ',
      required: true,
      autoComplete: 'organization',
      enterKeyHint: 'next',
    },
    {
      key: 'phone',
      id: 'contact-phone',
      name: 'phone',
      label: 'Teléfono (opcional)',
      type: 'tel',
      value: phone,
      setter: setPhone,
      placeholder: '+52 55 0000 0000',
      required: false,
      autoComplete: 'tel',
      inputMode: 'tel',
      enterKeyHint: 'next',
    },
  ]

  const values: Record<FieldKey, string> = { name, email, company, phone, message }

  const validate = (v: Record<FieldKey, string>): Partial<Record<FieldKey, string>> => {
    const e: Partial<Record<FieldKey, string>> = {}
    if (v.name.trim().length < 2) e.name = 'Escribe tu nombre.'
    if (!v.email.trim()) e.email = 'Escribe tu correo.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Revisa el formato del correo (ej. nombre@empresa.com).'
    if (v.company.trim().length < 2) e.company = 'Escribe el nombre de tu empresa.'
    if (v.phone.trim() && v.phone.replace(/[^\d]/g, '').length < 10) e.phone = 'El teléfono debe tener al menos 10 dígitos.'
    if (v.message.trim().length < 15) e.message = `Cuéntanos un poco más (mínimo 15 caracteres; llevas ${v.message.trim().length}).`
    return e
  }

  const onBlurField = (key: FieldKey) => {
    setTouched(t => ({ ...t, [key]: true }))
    setFieldErrors(validate(values))
  }

  const errorFor = (key: FieldKey) => (touched[key] ? fieldErrors[key] : undefined)

  const markStarted = () => {
    if (started) return
    setStarted(true)
    trackEvent(Events.ContactFormStarted, { page: 'contacto' })
  }

  useEffect(() => {
    if (turnstileToken && status === 'error' && errorMsg === 'Confirma la verificación anti-abuso antes de enviar.') {
      setStatus('idle')
      setErrorMsg('')
    }
  }, [errorMsg, status, turnstileToken])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setFieldErrors(errs)
    setTouched({ name: true, email: true, company: true, phone: true, message: true })
    const firstInvalid = (['name', 'email', 'company', 'phone', 'message'] as FieldKey[]).find(k => errs[k])
    if (firstInvalid) {
      document.getElementById(firstInvalid === 'message' ? 'contact-message' : `contact-${firstInvalid}`)?.focus()
      return
    }
    if (turnstileRequired && !turnstileToken) {
      setStatus('error')
      setErrorMsg('Confirma la verificación anti-abuso antes de enviar.')
      trackEvent(Events.TurnstileError, { action: 'contact', reason: 'missing-token' })
      return
    }

    setStatus('loading')
    setErrorMsg('')
    try {
      const ft = await formToken.take()
      const res = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company,
          phone,
          service,
          message,
          _hp: hp,
          _ts: turnstileToken,
          _elapsedMs: Date.now() - renderedAtRef.current,
          _ft: ft,
        }),
      })
      const data = await res.json().catch(() => ({})) as { error?: string; code?: string; fallbackUsed?: boolean; leadStored?: boolean; notified?: boolean }
      if (!res.ok) {
        if (data.code === FORM_TOKEN_EXPIRED) formToken.reset()
        setErrorMsg(data.error || 'No se pudo enviar. Inténtalo de nuevo o contáctanos por WhatsApp.')
        setStatus('error')
        setTurnstileResetSignal(signal => signal + 1)
        return
      }
      formToken.reset()
      setStatus(data.fallbackUsed ? 'fallback' : 'done')
      trackEvent(Events.ContactFormSubmitted, {
        service: service || 'unspecified',
        lead_stored: String(Boolean(data.leadStored)),
        notified: String(Boolean(data.notified)),
      })
    } catch {
      setErrorMsg('No se pudo enviar. Inténtalo de nuevo o contáctanos por WhatsApp.')
      setStatus('error')
    }
  }

  if (status === 'done' || status === 'fallback') {
    return (
      <div className="contact-confirmation-surface p-10 text-center" role="status" aria-live="polite">
        <div className="w-12 h-12 rounded-full bg-noc-green-bg border border-noc-green/30 flex items-center justify-center mx-auto mb-5">
          <svg className="w-6 h-6 text-noc-green" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-noc-white mb-2">
          {status === 'fallback' ? 'Mensaje recibido por canal alterno' : 'Mensaje recibido'}
        </h2>
        <p className="text-zinc-500 text-sm mb-6 max-w-xs mx-auto">
          {status === 'fallback'
            ? 'El CRM no confirmó recepción, pero el equipo fue notificado para revisar tu caso.'
            : 'Nuestro equipo te contactará en menos de 24 horas hábiles.'}
        </p>
        <button onClick={() => setStatus('idle')} className="btn-ghost text-sm px-6 py-2.5">
          Enviar otro mensaje
        </button>
      </div>
    )
  }

  return (
    <div className="contact-flow-surface">

      {/* Left — form */}
      <form
        onSubmit={submit}
        onFocus={markStarted}
        noValidate
        aria-busy={status === 'loading'}
        className="contact-form-surface space-y-6"
        aria-labelledby="contact-form-title"
      >
        <h2 id="contact-form-title" className="text-noc-white font-semibold text-xl mb-2">Envíanos un mensaje</h2>
        <input
          type="text"
          name="_hp"
          tabIndex={-1}
          autoComplete="off"
          value={hp}
          onChange={e => setHp(e.target.value)}
          className="sr-only"
          aria-hidden="true"
        />

        {/* Contact fields */}
        <div className="grid sm:grid-cols-2 gap-4">
          {contactFields.map(field => (
            <div key={field.key}>
              <label htmlFor={field.id} className="label text-xs block mb-1.5">{field.label}</label>
              <input
                id={field.id}
                name={field.name}
                type={field.type}
                required={field.required}
                value={field.value}
                onChange={e => {
                  field.setter(e.target.value)
                  if (touched[field.key]) setFieldErrors(validate({ ...values, [field.key]: e.target.value }))
                }}
                onBlur={() => onBlurField(field.key)}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                inputMode={field.inputMode}
                enterKeyHint={field.enterKeyHint}
                aria-invalid={errorFor(field.key) ? 'true' : undefined}
                aria-describedby={errorFor(field.key) ? `${field.id}-error` : undefined}
                className={`w-full min-h-12 bg-surface-dark border ${errorFor(field.key) ? 'border-red-400/70' : 'border-surface-border'} rounded-lg px-4 py-3 text-noc-white placeholder-zinc-500 text-base sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(92,200,224,0.45)] focus:border-[#5CC8E0] transition-colors`}
              />
              {errorFor(field.key) && (
                <p id={`${field.id}-error`} className="mt-1.5 text-sm text-red-300">{errorFor(field.key)}</p>
              )}
            </div>
          ))}
        </div>

        {/* Service selector */}
        <fieldset>
          <legend className="label text-xs block mb-2">Área de interés</legend>
          <div className="grid sm:grid-cols-2 gap-2">
            {SERVICES.map((s, index) => {
              const id = `contact-service-${index}`
              return (
              <label
                key={s}
                htmlFor={id}
                className={`contact-service-option flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 rounded-lg border text-xs text-left transition-all focus-within:ring-2 focus-within:ring-amber/35 ${
                  service === s
                    ? 'contact-service-option--selected border-amber/50 bg-amber-bg text-noc-white'
                    : 'border-surface-border text-zinc-500 hover:border-zinc-600'
                }`}
              >
                <input
                  id={id}
                  className="sr-only"
                  type="radio"
                  name="service"
                  value={s}
                  checked={service === s}
                  onChange={() => setService(s)}
                />
                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${
                  service === s ? 'bg-amber border-amber' : 'border-zinc-700'
                }`}>
                  {service === s && <span className="w-1.5 h-1.5 rounded-full bg-black" />}
                </div>
                {s}
              </label>
            )})}
          </div>
        </fieldset>

        {/* Message */}
        <div>
          <label htmlFor="contact-message" className="label text-xs block mb-1.5">Mensaje</label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            minLength={15}
            maxLength={2000}
            value={message}
            onChange={e => {
              setMessage(e.target.value)
              if (touched.message) setFieldErrors(validate({ ...values, message: e.target.value }))
            }}
            onBlur={() => onBlurField('message')}
            autoComplete="off"
            enterKeyHint="done"
            placeholder="Cuéntanos qué necesitas o qué problema quieres resolver (mínimo 15 caracteres)."
            aria-invalid={errorFor('message') ? 'true' : undefined}
            aria-describedby={errorFor('message') ? 'contact-message-error' : 'contact-message-hint'}
            className={`w-full min-h-28 bg-surface-dark border ${errorFor('message') ? 'border-red-400/70' : 'border-surface-border'} rounded-lg px-4 py-3 text-noc-white placeholder-zinc-500 text-base sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(92,200,224,0.45)] focus:border-[#5CC8E0] transition-colors resize-y`}
          />
          {errorFor('message') ? (
            <p id="contact-message-error" className="mt-1.5 text-sm text-red-300">{errorFor('message')}</p>
          ) : (
            <p id="contact-message-hint" className="mt-1.5 text-xs text-zinc-400">{message.trim().length}/2000 · mínimo 15 caracteres</p>
          )}
        </div>

        <TurnstileWidget
          action="contact"
          onTokenChange={setTurnstileToken}
          resetSignal={turnstileResetSignal}
          verificationHelp="Protege este formulario contra envíos automatizados."
          verifiedMessage="Verificación completada. Puedes enviar el mensaje."
        />

        {status === 'error' && (
          <p id="contact-error" role="alert" className="text-red-400 text-xs text-center">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={status === 'loading' || (turnstileRequired && !turnstileToken)}
          className="w-full btn-amber py-3.5 text-[15px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'loading' ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Enviando…
            </span>
          ) : 'Enviar mensaje →'}
        </button>
        {turnstileRequired && !turnstileToken && status !== 'loading' && (
          <p className="text-center text-zinc-400 text-xs -mt-3">Completa la verificación anti-abuso para habilitar el envío.</p>
        )}

        <p className="text-center text-zinc-400 text-xs">
          Respondemos en menos de 1 día hábil. Sin spam.
        </p>
      </form>

      {/* Right — alternatives */}
      <div className="contact-routes-surface">

        {/* WhatsApp */}
        {WA_HREF && (
          <a
            href={WA_HREF}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCTA('WhatsApp contacto', 'contact-alternatives', { channel: 'whatsapp' })}
            className="contact-route group"
            style={{ borderLeftColor: '#638fa9', borderLeftWidth: 3 }}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(99,143,169,0.12)' }}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" style={{ color: '#9fc3d4' }}>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <div>
                <div className="text-noc-white font-semibold text-sm group-hover:text-white transition-colors">WhatsApp técnico</div>
                <div className="text-zinc-500 text-xs">Cuéntanos el escenario</div>
              </div>
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-zinc-600 ml-auto">
                <path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z"/>
              </svg>
            </div>
          </a>
        )}
        <ProtectedEmail
          subject="Escenario técnico para Velkor"
          onClick={() => trackCTA('Email contacto', 'contact-alternatives', { channel: 'email' })}
          className="contact-route group contact-route--email"
        >
          {address => (<>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(99,143,169,0.12)' }}>
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5" style={{ color: '#5f839b' }}>
                <path d="M2.94 5.34A2.25 2.25 0 0 1 5.08 3.8h9.84c.98 0 1.82.63 2.14 1.54L10 9.68 2.94 5.34Z" />
                <path d="M2.75 6.74v6.71a2.25 2.25 0 0 0 2.25 2.25h10a2.25 2.25 0 0 0 2.25-2.25V6.74l-6.58 4.04a1.3 1.3 0 0 1-1.34 0L2.75 6.74Z" />
              </svg>
            </div>
            <div>
              <div className="text-noc-white font-semibold text-sm group-hover:text-white transition-colors">Correo directo</div>
              <div className="text-zinc-500 text-xs">{address}</div>
            </div>
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-zinc-600 ml-auto">
              <path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z"/>
            </svg>
          </div>
        </>)}
        </ProtectedEmail>

        {/* Diagnóstico CTA */}
        <div className="contact-route contact-route--diagnostic">
          <div className="text-xs font-mono text-zinc-600 mb-3">EVALUACIÓN TÉCNICA</div>
          <h3 className="text-noc-white font-bold text-sm mb-2">¿Necesitas una auditoría completa?</h3>
          <p className="text-zinc-500 text-xs leading-relaxed mb-4">
            El diagnóstico técnico es más profundo que un mensaje. Evaluamos redes, identidades y dispositivos en detalle.
          </p>
          <Link href="/assessments" className="btn-amber block text-center py-2.5 text-sm">
            Formulario de diagnóstico →
          </Link>
        </div>
      </div>
    </div>
  )
}
