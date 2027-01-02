// Misión del día: marcar como cumplida, racha de días y aviso por WhatsApp.
import { x as getReact, confeti } from './index-voley5.js'

const R = getReact()
const h = R.createElement
const { useState, useEffect, useRef } = R
const KEY = 'misionesHechas'
const dia = (d) => d.toLocaleDateString('en-CA')
const haceDias = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d }
const leer = (k, vacio) => { try { return JSON.parse(localStorage.getItem(k)) ?? vacio } catch { return vacio } }
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Mision({ texto, numero }) {
  const [hechas, setHechas] = useState(() => leer(KEY, {}))
  const [aviso, setAviso] = useState('')
  const sello = useRef(null)
  const hoy = dia(new Date())
  const lista = !!hechas[hoy]
  // La racha sigue viva hasta que termine el día de hoy.
  let racha = 0
  for (let i = lista ? 0 : 1; hechas[dia(haceDias(i))]; i++) racha++

  const guardar = (n) => {
    try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { setAviso('No se pudo guardar: falta espacio.'); return false }
    setHechas(n); setAviso('')
    return true
  }
  const cumplir = () => {
    if (!guardar({ ...leer(KEY, {}), [hoy]: texto })) return
    navigator.vibrate?.([60, 40, 120])
    confeti(innerWidth / 2, innerHeight * 0.45)
    if (!quieto()) requestAnimationFrame(() => sello.current?.animate(
      [{ transform: 'scale(3.2) rotate(-40deg)', opacity: 0 }, { transform: 'scale(.85) rotate(-6deg)', opacity: 1, offset: 0.6 }, { transform: 'scale(1.15) rotate(-12deg)', offset: 0.8 }, { transform: 'scale(1) rotate(-10deg)' }],
      { duration: 800, easing: 'ease-out' }))
  }
  // Si la misión es sobre el frasco y hoy escribió en él, se marca sola.
  useEffect(() => {
    if (lista || !/frasco/i.test(texto)) return
    if (leer('gratitud', []).some((p) => p.id > 1e12 && dia(new Date(p.id)) === hoy)) cumplir()
  }, [])

  const mensaje = '¡Cumplí la misión del día! 💜\n' + texto
  const telefono = String(numero || '').replace(/\D/g, '')

  return h('section', { className: 'tarjeta flex flex-col items-center gap-3 text-center', style: { position: 'relative', overflow: 'hidden', border: lista ? '2px solid #2fb3a1' : undefined } },
    h('p', { className: 'etiqueta-seccion' }, '✨ Misión del día'),
    h('span', { ref: sello, key: lista ? 'si' : 'no', 'aria-hidden': true, style: { fontSize: 54, lineHeight: 1.2, display: 'block', transform: lista ? 'rotate(-10deg)' : 'none' } }, lista ? '🏅' : '🎯'),
    h('p', { className: 'text-lg leading-snug' }, texto),
    lista
      ? h('p', { role: 'status', className: 'aparece font-bold', style: { border: '3px double #2fb3a1', color: '#1f8577', borderRadius: 12, padding: '4px 16px', transform: 'rotate(-4deg)' } }, '¡MISIÓN CUMPLIDA!')
      : h('button', { type: 'button', className: 'boton min-h-11 w-full', onClick: cumplir }, '¡La cumplí! ✔'),
    h('div', { className: 'flex justify-center gap-2', role: 'img', 'aria-label': 'Últimos 7 días' },
      [6, 5, 4, 3, 2, 1, 0].map((i) => {
        const d = haceDias(i)
        const si = !!hechas[dia(d)]
        return h('div', { key: i, className: 'flex flex-col items-center text-xs' },
          h('span', { style: { width: 30, height: 30, borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', background: si ? 'linear-gradient(135deg,#8b5cf6,#ec4899)' : 'rgba(139,92,246,.14)', color: '#fff', border: i === 0 ? '2px solid #8b5cf6' : 'none' } }, si ? '✓' : ''),
          'DLMMJVS'[d.getDay()])
      })),
    h('p', { className: 'text-sm' }, racha ? '🔥 ' + racha + (racha === 1 ? ' día seguido' : ' días seguidos') : 'Cumple la de hoy y empieza tu racha'),
    lista && h('a', { className: 'boton min-h-11 w-full', target: '_blank', rel: 'noreferrer', href: 'https://wa.me/' + telefono + '?text=' + encodeURIComponent(mensaje) }, 'Contárselo por WhatsApp 💬'),
    lista && h('button', { type: 'button', className: 'min-h-11 text-sm opacity-70', onClick: () => { const n = { ...leer(KEY, {}) }; delete n[hoy]; guardar(n) } }, 'Aún no la termino'),
    aviso && h('p', { role: 'alert' }, aviso))
}
