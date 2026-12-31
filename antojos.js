// Sección "Mis antojos": se guardan en el celular y se avisan por ntfy.
import { x as getReact, confeti } from './index-voley5.js'

const CANAL = 'eterna-antojos-ce2e76d59631cc97' // suscríbete a este nombre en la app ntfy
const KEY = 'antojos'
const R = getReact()
const h = R.createElement
const { useState, useEffect } = R

const RAPIDOS = ['🍫 Chocolate', '🍕 Pizza', '🍦 Helado', '🧋 Bubble tea', '🍔 Hamburguesa', '🍟 Salchipapa']
const NIVELES = ['Antojito', 'Lo quiero', 'URGENTE 🥺']

const cargar = () => {
  try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : [] } catch { return [] }
}
const guardar = (a) => {
  try { localStorage.setItem(KEY, JSON.stringify(a)) } catch {}
  window.dispatchEvent(new Event('antojos'))
}
const enCurso = new Set()
// Diagnóstico: se ve tocando 5 veces el título de la sección.
const anotar = (t) => { try { localStorage.setItem('antojosEstado', new Date().toLocaleString('es-CO') + ' · ' + t) } catch {} }
async function enviar() {
  for (const a of cargar().filter((x) => !x.enviado && !x.cumplido)) {
    if (enCurso.has(a.id)) continue
    enCurso.add(a.id)
    try {
      const datos = new URLSearchParams({
        message: a.que + ' (' + NIVELES[a.nivel] + ')' + (a.nota ? '\n' + a.nota : ''),
        title: 'Nuevo antojo 💜',
        priority: a.nivel === 2 ? '5' : '3',
      })
      const res = await fetch('https://ntfy.sh/' + CANAL + '/publish?' + datos, { mode: 'no-cors', cache: 'no-store' })
      anotar('Enviado')
      // En modo no-cors la respuesta llega opaca: solo un fallo de red lanza error.
      if (res) guardar(cargar().map((x) => (x.id === a.id ? { ...x, enviado: true } : x)))
    } catch (e) { anotar('Falló: ' + e.message) }
    enCurso.delete(a.id)
  }
}
// Reintenta los pendientes al abrir la app, al volver a ella y al recuperar internet.
enviar()
window.addEventListener('online', enviar)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') enviar() })

const fecha = (t) => new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
const chip = (activo) => ({
  minHeight: 44, padding: '0 14px', borderRadius: 999, fontWeight: 700,
  border: '2px solid currentColor', opacity: activo ? 1 : 0.55,
})
const campo = { width: '100%', minHeight: 44, padding: '8px 12px', borderRadius: 12, border: '1px solid currentColor', background: 'transparent', color: 'inherit', fontSize: 16 }

export default function Antojos() {
  const [lista, setLista] = useState(cargar)
  const [que, setQue] = useState('')
  const [nota, setNota] = useState('')
  const [nivel, setNivel] = useState(0)
  const [toques, setToques] = useState(0)

  useEffect(() => {
    const ver = () => setLista(cargar())
    window.addEventListener('antojos', ver)
    const reintento = setInterval(enviar, 30000)
    enviar()
    return () => {
      window.removeEventListener('antojos', ver)
      clearInterval(reintento)
    }
  }, [])

  const agregar = (e) => {
    e.preventDefault()
    if (!que.trim()) return
    guardar([{ id: Date.now(), que: que.trim(), nota: nota.trim(), nivel }, ...cargar()])
    setQue(''); setNota(''); setNivel(0)
    confeti(innerWidth / 2, innerHeight * 0.4)
    enviar()
  }
  const cumplir = (id) => guardar(cargar().map((x) => (x.id === id ? { ...x, cumplido: Date.now() } : x)))
  const borrar = (id) => guardar(cargar().filter((x) => x.id !== id))

  const fila = (a) =>
    h('div', { key: a.id, className: 'tarjeta flex flex-col gap-2' },
      h('span', { className: 'font-bold', style: { overflowWrap: 'anywhere' } }, a.que),
      h('span', { className: 'text-sm opacity-70' }, a.cumplido ? 'Cumplido 💜 ' + fecha(a.cumplido) : NIVELES[a.nivel] + ', ' + fecha(a.id)),
      a.nota && h('span', { className: 'text-sm' }, a.nota),
      !a.cumplido && h('a', { className: 'boton min-h-11 text-center', target: '_blank', rel: 'noreferrer', href: 'https://wa.me/?text=' + encodeURIComponent('Tengo un antojo 🥺: ' + a.que + ' (' + NIVELES[a.nivel] + ')' + (a.nota ? '\n' + a.nota : '')) }, 'Contárselo por WhatsApp 💬'),
      h('div', { className: 'flex justify-between gap-3' },
        h('button', { type: 'button', className: 'min-h-11 text-sm opacity-70', onClick: () => confirm('¿Quitar este antojo?') && borrar(a.id) }, 'Quitar'),
        !a.cumplido && h('button', { type: 'button', className: 'boton min-h-11', onClick: () => cumplir(a.id) }, 'Cumplido 💜')))

  return h('section', { className: 'flex flex-col gap-3' },
    h('form', { className: 'tarjeta flex flex-col gap-3', onSubmit: agregar },
      h('h2', { className: 'etiqueta text-center', onClick: () => setToques(toques + 1) }, '¿Qué se te antoja hoy?'),
      toques >= 5 && h('p', { className: 'text-center text-sm', role: 'status' },
        'v46. Pendientes: ' + lista.filter((a) => !a.enviado && !a.cumplido).length + '. ' + (localStorage.getItem('antojosEstado') || 'Sin intentos todavía')),
      h('div', { className: 'flex flex-wrap justify-center gap-2 text-acento' },
        RAPIDOS.map((r) => h('button', { key: r, type: 'button', 'aria-pressed': que === r, style: chip(que === r), onClick: () => setQue(r) }, r))),
      h('input', { style: campo, value: que, maxLength: 80, placeholder: 'Otra cosa…', 'aria-label': 'Tu antojo', onChange: (e) => setQue(e.target.value) }),
      h('div', { className: 'flex flex-wrap justify-center gap-2 text-acento' },
        NIVELES.map((n, i) => h('button', { key: n, type: 'button', 'aria-pressed': nivel === i, style: chip(nivel === i), onClick: () => setNivel(i) }, n))),
      h('input', { style: campo, value: nota, maxLength: 200, placeholder: 'Una nota (opcional)', 'aria-label': 'Nota', onChange: (e) => setNota(e.target.value) }),
      h('button', { type: 'submit', className: 'boton min-h-11', disabled: !que.trim() }, 'Guardar antojo'),
      h('p', { className: 'text-center text-sm opacity-70' }, 'Guárdalo y toca «WhatsApp» para que tu persona favorita se entere 👀')),
    lista.length === 0 && h('p', { className: 'text-center opacity-70' }, 'Aún no hay antojos. Elige el primero 💜'),
    lista.filter((a) => !a.cumplido).map(fila),
    lista.filter((a) => a.cumplido).map(fila))
}
