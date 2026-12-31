// Estantería de frascos de gratitud ya llenos.
import { x as getReact, confeti } from './index-voley5.js'

const R = getReact()
const h = R.createElement
const { useState, useEffect } = R
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const KEY = 'estanteFrascos'
const COLORES = ['#8b5cf6', '#e8588a', '#3f7fd0', '#2fb3a1', '#f2a900', '#dc4f5f', '#2a1a35']

const cargar = () => {
  try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : [] } catch { return [] }
}
const hoy = () => new Date().toLocaleDateString('en-CA')
const bonita = (f) => (f ? f.split('-').reverse().join('/') : '')
const campo = { width: '100%', minHeight: 44, padding: '8px 12px', borderRadius: 12, border: '1px solid currentColor', background: 'transparent', color: 'inherit', fontSize: 16 }

function Frasquito({ color }) {
  return h('svg', { viewBox: '0 0 40 52', width: 56, height: 72, 'aria-hidden': true },
    h('rect', { x: 9, y: 2, width: 22, height: 9, rx: 3, fill: color }),
    h('path', { d: 'M11 11C11 15 4 15 4 22V42Q4 50 12 50H28Q36 50 36 42V22C36 15 29 15 29 11Z', fill: color, fillOpacity: 0.22, stroke: color, strokeWidth: 2 }),
    h('path', { d: 'M20 39C9 31 14 23 20 29C26 23 31 31 20 39Z', fill: color }))
}

function Etiqueta({ inicial, boton, alGuardar }) {
  const [nombre, setNombre] = useState(inicial.nombre)
  const [fecha, setFecha] = useState(inicial.fecha)
  const [color, setColor] = useState(inicial.color)
  return h('form', { className: 'flex w-full flex-col items-center gap-3', onSubmit: (e) => { e.preventDefault(); alGuardar({ nombre: nombre.trim() || 'Frasco del ' + bonita(fecha || hoy()), fecha: fecha || hoy(), color }) } },
    h(Frasquito, { color }),
    h('input', { style: campo, value: nombre, maxLength: 40, placeholder: 'Nombre del frasco', 'aria-label': 'Nombre del frasco', onChange: (e) => setNombre(e.target.value) }),
    h('input', { style: campo, type: 'date', value: fecha, 'aria-label': 'Fecha del frasco', onChange: (e) => setFecha(e.target.value) }),
    h('div', { className: 'flex flex-wrap justify-center gap-2', role: 'group', 'aria-label': 'Color del frasco' },
      COLORES.map((c, i) => h('button', { key: c, type: 'button', 'aria-label': 'Color ' + (i + 1), 'aria-pressed': color === c, onClick: () => setColor(c), style: { width: 44, height: 44, borderRadius: 999, background: c, border: '3px solid #fff', outline: color === c ? '3px solid ' + c : 'none' } }))),
    h('button', { type: 'submit', className: 'boton min-h-11' }, boton))
}

export default function Estante({ papeles, lleno, alVaciar, Mapa }) {
  const [frascos, setFrascos] = useState(cargar)
  const [abierto, setAbierto] = useState(null)
  const [mapa, setMapa] = useState(false)
  const [aviso, setAviso] = useState('')

  const [nuevo, setNuevo] = useState(null)
  useEffect(() => {
    const el = nuevo && document.querySelector(`[data-frasco="${nuevo}"]`)
    if (!el) return
    el.scrollIntoView({ block: 'center' })
    if (!quieto()) el.animate([
      { transform: 'translateY(-180px) scale(1.8)', opacity: 0 },
      { transform: 'translateY(-90px) scale(1.5)', opacity: 1, offset: 0.4 },
      { transform: 'translateY(6px) scale(1)', offset: 0.85 },
      { transform: 'none' },
    ], { duration: 1400, easing: 'ease-in-out' })
  }, [nuevo])
  const guardar = (lista) => {
    try { localStorage.setItem(KEY, JSON.stringify(lista)) } catch { setAviso('No se pudo guardar: falta espacio en el celular.'); return false }
    setFrascos(lista); setAviso('')
    return true
  }
  // El frasco actual solo se vacía si quedó guardado en la estantería.
  const sellar = (datos) => {
    const id = Date.now()
    if (!guardar([{ id, ...datos, papeles }, ...cargar()])) return
    setNuevo(id)
    alVaciar()
    confeti(innerWidth / 2, innerHeight * 0.4)
  }
  const ver = frascos.find((f) => f.id === abierto)
  const [recuerdo, setRecuerdo] = useState(null)
  const alAzar = () => {
    const todos = frascos.flatMap((f) => f.papeles.map((p) => ({ clave: f.id + '-' + p.id, texto: p.texto, frasco: f.nombre, color: f.color })))
    const otros = todos.filter((r) => r.clave !== recuerdo?.clave)
    const lista = otros.length ? otros : todos
    setRecuerdo(lista[Math.floor(Math.random() * lista.length)] ?? null)
  }

  return h(R.Fragment, null,
    lleno && h('section', { className: 'tarjeta flex flex-col items-center gap-2 text-center' },
      h('h2', { className: 'font-bold' }, 'Súbelo a tu estantería'),
      h(Etiqueta, { inicial: { nombre: '', fecha: hoy(), color: COLORES[0] }, boton: 'Guardar y empezar uno nuevo', alGuardar: sellar })),
    aviso && h('p', { role: 'alert', className: 'text-center' }, aviso),
    h('section', { className: 'tarjeta flex flex-col gap-3' },
      h('h2', { className: 'font-bold text-center' }, 'Tu estantería'),
      frascos.length > 0 && h('button', { type: 'button', className: 'boton min-h-11', onClick: alAzar }, recuerdo ? 'Sacar otro recuerdo' : 'Un recuerdo al azar 💜'),
      recuerdo && h('div', { key: recuerdo.clave, className: 'aparece text-center', role: 'status', style: { border: '2px solid ' + recuerdo.color, borderRadius: 16, padding: 16 } },
        h('p', { className: 'font-bold whitespace-pre-wrap', style: { overflowWrap: 'anywhere' } }, recuerdo.texto),
        h('p', { className: 'text-sm opacity-70 mt-1' }, 'De «' + recuerdo.frasco + '»')),
      frascos.length === 0 && h('p', { className: 'text-center text-sm opacity-70' }, 'Cuando llenes un frasco, lo guardarás aquí.'),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', rowGap: 12 } },
        frascos.map((f) => h('button', { key: f.id, 'data-frasco': f.id, type: 'button', 'aria-expanded': abierto === f.id, onClick: () => setAbierto(abierto === f.id ? null : f.id), className: 'flex flex-col items-center justify-end text-center', style: { borderBottom: '6px solid #b79be3', paddingBottom: 6 } },
          h(Frasquito, { color: f.color }),
          h('span', { className: 'text-sm font-bold', style: { overflowWrap: 'anywhere' } }, f.nombre),
          h('span', { className: 'text-sm opacity-70' }, bonita(f.fecha))))),
      ver && h('div', { key: ver.id, className: 'flex flex-col gap-3' },
        h('p', { className: 'etiqueta-seccion' }, 'Papelitos de «' + ver.nombre + '»'),
        ver.papeles.map((p) => h('p', { key: p.id, className: 'whitespace-pre-wrap', style: { borderLeft: '4px solid ' + ver.color, paddingLeft: 10 } }, p.texto)),
        h('button', { type: 'button', className: 'boton min-h-11', onClick: () => setMapa(true) }, 'Ver y guardar como imagen'),
        h('details', null,
          h('summary', { className: 'min-h-11 text-center' }, 'Cambiar nombre, fecha o color'),
          h(Etiqueta, { inicial: ver, boton: 'Guardar cambios', alGuardar: (d) => guardar(cargar().map((f) => (f.id === ver.id ? { ...f, ...d } : f))) })))),
    mapa && ver && h(Mapa, { items: ver.papeles, alCerrar: () => setMapa(false) }))
}
