// Bolsa de cartas: cuando el buzón se llena, las cartas se guardan en bolsas.
import { x as getReact, confeti, p as compartir } from './index-voley5.js'

const R = getReact()
const h = R.createElement
const { useState, useEffect } = R
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const KEY = 'bolsasCartas'
const META = 15
const COLORES = ['#8b5cf6', '#e8588a', '#3f7fd0', '#2fb3a1', '#f2a900', '#dc4f5f', '#2a1a35']

const cargar = () => {
  try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : [] } catch { return [] }
}
const hoy = () => new Date().toLocaleDateString('en-CA')
const bonita = (f) => (f ? f.split('-').reverse().join('/') : '')
const campo = { width: '100%', minHeight: 44, padding: '8px 12px', borderRadius: 12, border: '1px solid currentColor', background: 'transparent', color: 'inherit', fontSize: 16 }
const quien = (c) => (c.de === 'el' ? 'Para ti' : 'Tuya')

// Bolsa de tela; los sobres asoman según cuántas cartas tiene.
function Bolsa({ color, cartas, tam = 64 }) {
  const sobres = Math.min(3, Math.ceil(cartas / 5))
  return h('svg', { viewBox: '0 0 60 66', width: tam, height: tam * 1.1, 'aria-hidden': true },
    [[10, 12, -16], [24, 7, 4], [33, 14, 18]].slice(0, sobres).map(([x, y, g], i) =>
      h('g', { key: i, transform: `rotate(${g} ${x + 9} ${y + 7})` },
        h('rect', { x, y, width: 19, height: 15, rx: 2, fill: '#fff', stroke: color }),
        h('path', { d: `M${x} ${y}l9.5 8 9.5-8`, fill: 'none', stroke: color }))),
    h('path', { d: 'M19 27C19 9 41 9 41 27', fill: 'none', stroke: color, strokeWidth: 3, strokeLinecap: 'round' }),
    h('path', { d: 'M9 26H51L56 58Q56 63 50 63H10Q4 63 4 58Z', fill: color }),
    h('path', { d: 'M30 52C19 44 24 36 30 42C36 36 41 44 30 52Z', fill: '#fff' }))
}

function Etiqueta({ inicial, cartas, boton, alGuardar }) {
  const [nombre, setNombre] = useState(inicial.nombre)
  const [fecha, setFecha] = useState(inicial.fecha)
  const [color, setColor] = useState(inicial.color)
  return h('form', { className: 'flex w-full flex-col items-center gap-3', onSubmit: (e) => { e.preventDefault(); alGuardar({ nombre: nombre.trim() || 'Bolsa del ' + bonita(fecha || hoy()), fecha: fecha || hoy(), color }) } },
    h(Bolsa, { color, cartas, tam: 90 }),
    h('input', { style: campo, value: nombre, maxLength: 40, placeholder: 'Nombre de la bolsa', 'aria-label': 'Nombre de la bolsa', onChange: (e) => setNombre(e.target.value) }),
    h('input', { style: campo, type: 'date', value: fecha, 'aria-label': 'Fecha de la bolsa', onChange: (e) => setFecha(e.target.value) }),
    h('div', { className: 'flex flex-wrap justify-center gap-2', role: 'group', 'aria-label': 'Color de la bolsa' },
      COLORES.map((c, i) => h('button', { key: c, type: 'button', 'aria-label': 'Color ' + (i + 1), 'aria-pressed': color === c, onClick: () => setColor(c), style: { width: 44, height: 44, borderRadius: 999, background: c, border: '3px solid #fff', outline: color === c ? '3px solid ' + c : 'none' } }))),
    h('button', { type: 'submit', className: 'boton min-h-11' }, boton))
}

export default function BolsaCartas({ mensajes, alGuardar }) {
  const [bolsas, setBolsas] = useState(cargar)
  const [abierta, setAbierta] = useState(null)
  const [carta, setCarta] = useState(null)
  const [aviso, setAviso] = useState('')
  // Se quedan en el buzón las cartas sin leer y las que aún no llegan.
  const sirve = (c) => c.de !== 'el' || (c.leido && (c.fecha ?? '') <= hoy())
  const listas = mensajes.filter(sirve)
  const llena = listas.length >= META

  const [nueva, setNueva] = useState(null)
  useEffect(() => {
    const el = nueva && document.querySelector(`[data-bolsa="${nueva}"]`)
    if (!el) return
    el.scrollIntoView({ block: 'center' })
    if (quieto()) return
    const r = el.getBoundingClientRect()
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span')
      s.textContent = '✉️'
      s.setAttribute('aria-hidden', 'true')
      s.style.cssText = `position:fixed;left:${r.left + r.width / 2 - 14}px;top:${r.top + 24}px;font-size:28px;pointer-events:none;z-index:60`
      document.body.appendChild(s)
      const a = s.animate([
        { transform: `translate(${(i - 2.5) * 40}px, -220px) rotate(${(i - 2.5) * 20}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: 'none', opacity: 0 },
      ], { duration: 900, delay: i * 140, easing: 'ease-in', fill: 'both' })
      a.onfinish = () => s.remove()
    }
  }, [nueva])
  const guardar = (lista) => {
    try { localStorage.setItem(KEY, JSON.stringify(lista)) } catch { setAviso('No se pudo guardar: falta espacio en el celular.'); return false }
    setBolsas(lista); setAviso('')
    return true
  }
  const sellar = (datos) => {
    const id = Date.now()
    if (!guardar([{ id, ...datos, cartas: listas }, ...cargar()])) return
    setNueva(id)
    alGuardar(mensajes.filter((c) => !sirve(c)))
    confeti(innerWidth / 2, innerHeight * 0.4)
  }
  const ver = bolsas.find((b) => b.id === abierta)
  const exportar = async () => {
    const texto = ver.nombre + ' (' + bonita(ver.fecha) + ')\n\n' + ver.cartas.map((c) => quien(c) + ', ' + bonita(c.fecha) + '\n' + c.texto).join('\n\n')
    try { await compartir(new Blob([texto], { type: 'text/plain' }), 'bolsa-de-cartas.txt') } catch { setAviso('No se pudo compartir. Prueba de nuevo.') }
  }

  return h(R.Fragment, null,
    h('section', { className: 'tarjeta flex flex-col items-center gap-2 text-center' },
      h('h2', { className: 'font-bold' }, llena ? '¡Tu bolsa está llena! 🎀' : 'Tu bolsa de cartas'),
      llena
        ? h(Etiqueta, { inicial: { nombre: '', fecha: hoy(), color: COLORES[0] }, cartas: listas.length, boton: 'Guardar y empezar una nueva', alGuardar: sellar })
        : h(R.Fragment, null,
            h(Bolsa, { color: COLORES[0], cartas: listas.length, tam: 110 }),
            h('p', { className: 'text-sm' }, listas.length + ' de ' + META + ' cartas'))),
    aviso && h('p', { role: 'alert', className: 'text-center' }, aviso),
    h('section', { className: 'tarjeta flex flex-col gap-3' },
      h('h2', { className: 'font-bold text-center' }, 'Tus bolsas guardadas'),
      bolsas.length === 0 && h('p', { className: 'text-center text-sm opacity-70' }, 'Cuando llenes una bolsa, quedará colgada aquí.'),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', rowGap: 12 } },
        bolsas.map((b) => h('button', { key: b.id, 'data-bolsa': b.id, type: 'button', 'aria-expanded': abierta === b.id, onClick: () => { setAbierta(abierta === b.id ? null : b.id); setCarta(null) }, className: 'flex flex-col items-center text-center', style: { borderTop: '4px solid #b79be3', paddingTop: 6 } },
          h(Bolsa, { color: b.color, cartas: b.cartas.length }),
          h('span', { className: 'text-sm font-bold', style: { overflowWrap: 'anywhere' } }, b.nombre),
          h('span', { className: 'text-sm opacity-70' }, bonita(b.fecha))))),
      ver && h('div', { key: ver.id, className: 'flex flex-col gap-2' },
        h('p', { className: 'etiqueta-seccion' }, 'Toca un sobre para leerlo'),
        ver.cartas.map((c) => h('button', { key: c.id, type: 'button', className: 'min-h-11 text-left', 'aria-expanded': carta === c.id, onClick: () => setCarta(carta === c.id ? null : c.id), style: { border: '2px solid ' + ver.color, borderRadius: 12, padding: '8px 12px' } },
          h('span', { className: 'text-sm font-bold' }, (carta === c.id ? '💌 ' : '✉️ ') + quien(c) + ', ' + bonita(c.fecha)),
          carta === c.id && h('span', { className: 'aparece mt-1 block whitespace-pre-wrap' }, c.texto))),
        h('button', { type: 'button', className: 'boton min-h-11', onClick: exportar }, 'Guardar las cartas en el celular'),
        h('details', null,
          h('summary', { className: 'min-h-11 text-center' }, 'Cambiar nombre, fecha o color'),
          h(Etiqueta, { inicial: ver, cartas: ver.cartas.length, boton: 'Guardar cambios', alGuardar: (d) => guardar(cargar().map((b) => (b.id === ver.id ? { ...b, ...d } : b))) })))))
}
