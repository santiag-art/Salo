// Jardín, Pasaporte de citas y Nuestros sueños.
import { x as getReact, confeti } from './index-voley5.js'
import { Ritual, Laminas } from './juegos.js'

const R = getReact()
const h = R.createElement
const { useState, useEffect } = R

// Encabezado común: icono, título y qué hacer.
const Portada = ({ icono, titulo, ayuda, children }) => h('div', { className: 'flex flex-col items-center gap-1 text-center', style: { background: 'linear-gradient(135deg, rgba(139,92,246,.18), rgba(236,72,153,.18))', borderRadius: 20, padding: '16px 12px' } },
  h('span', { 'aria-hidden': true, style: { fontSize: 44, lineHeight: 1.2 } }, icono),
  h('h2', { className: 'font-bold', style: { fontSize: '1.25rem' } }, titulo),
  h('p', { className: 'text-sm' }, ayuda), children)
const Vacio = (texto) => h('p', { className: 'text-center text-sm opacity-70', style: { padding: 20, border: '2px dashed rgba(139,92,246,.45)', borderRadius: 18 } }, texto)
const Filtro = (opciones, actual, cambiar) => h('div', { className: 'flex flex-wrap justify-center gap-2', role: 'group' },
  opciones.map((o, i) => h('button', { key: o, type: 'button', 'aria-pressed': actual === i, onClick: () => cambiar(i), className: actual === i ? 'boton min-h-11' : 'min-h-11 px-4 font-bold opacity-60' }, o)))
const leer = (k) => {
  try {
    const a = JSON.parse(localStorage.getItem(k))
    if (!Array.isArray(a)) return []
    // Los sueños anotados antes en Listas no tienen título ni pasos: se completan para que no fallen.
    return k === 'suenos' ? a.map((s) => ({ ...s, titulo: s.titulo || s.texto || 'Sueño', pasos: Array.isArray(s.pasos) ? s.pasos : [] })) : a
  } catch { return [] }
}
const hoy = () => new Date().toLocaleDateString('en-CA')
const bonita = (f) => (f ? f.split('-').reverse().join('/') : '')
const campo = { width: '100%', minHeight: 44, padding: '8px 12px', borderRadius: 12, border: '1px solid currentColor', background: 'transparent', color: 'inherit', fontSize: 16 }
const celebrar = () => confeti(innerWidth / 2, innerHeight * 0.4)

// Lista guardada en el celular; avisa si no hay espacio.
function useLista(clave) {
  const [lista, setLista] = useState(() => leer(clave))
  const [aviso, setAviso] = useState('')
  const guardar = (n) => {
    try { localStorage.setItem(clave, JSON.stringify(n)) } catch { setAviso('No se pudo guardar: falta espacio en el celular.'); return false }
    setLista(n); setAviso('')
    return true
  }
  return [lista, guardar, aviso && h('p', { role: 'alert', className: 'text-center' }, aviso)]
}

// Reduce la foto para que no llene el almacenamiento.
const achicar = (archivo) => new Promise((ok, mal) => {
  const url = URL.createObjectURL(archivo)
  const img = new Image()
  img.onload = () => {
    const k = Math.min(1, 600 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = img.width * k; c.height = img.height * k
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    ok(c.toDataURL('image/jpeg', 0.7))
  }
  img.onerror = () => { URL.revokeObjectURL(url); mal() }
  img.src = url
})

function Foto({ valor, alCambiar }) {
  const [error, setError] = useState(false)
  return h('label', { className: 'flex min-h-11 flex-col items-center gap-2 text-sm' },
    valor ? 'Cambiar foto 📷' : 'Agregar foto 📷',
    valor && h('img', { src: valor, alt: 'Foto elegida', style: { maxWidth: '100%', maxHeight: 220, borderRadius: 14 } }),
    h('input', { type: 'file', accept: 'image/*', className: 'sr-only', onChange: async (e) => {
      const f = e.target.files?.[0]
      if (!f) return
      try { alCambiar(await achicar(f)); setError(false) } catch { setError(true) }
    } }),
    error && h('span', { role: 'alert' }, 'No pude abrir esa foto. Prueba con otra.'))
}

// ---------- Jardín: una flor por cada recuerdo ----------
const COLORES = ['#e8588a', '#8b5cf6', '#f2a900', '#3f7fd0', '#dc4f5f', '#2fb3a1']

function Flor({ color, n }) {
  return h('svg', { viewBox: '0 0 40 64', width: '100%', height: 70, 'aria-hidden': true },
    h('path', { d: 'M20 64V26', stroke: '#4d9a6a', strokeWidth: 3 }),
    h('path', { d: 'M20 50C8 50 6 40 6 40C16 38 20 46 20 50Z', fill: '#6cbf8a' }),
    Array.from({ length: 5 + (n % 2) }, (_, i) => h('ellipse', { key: i, cx: 20, cy: 11, rx: 6, ry: 11, fill: color, opacity: 0.9, transform: `rotate(${(360 / (5 + (n % 2))) * i} 20 21)` })),
    h('circle', { cx: 20, cy: 21, r: 6, fill: '#ffe27a' }))
}

const CIELOS = [
  { nombre: 'Amanecer', saludo: 'Buenos días, flores 🌅', cielo: 'linear-gradient(#a7b8ee, #f7b7c8 55%, #ffe0b0)', suelo: ['#a8d59a', '#6fae72'], astro: '🌞', texto: '#3b2456' },
  { nombre: 'Día', saludo: 'Un día bonito para florecer ☀️', cielo: 'linear-gradient(#78c4f5, #cdeeff)', suelo: ['#a5dd8c', '#5fae66'], astro: '☀️', texto: '#1f3350' },
  { nombre: 'Atardecer', saludo: 'Atardecer en nuestro jardín 🌇', cielo: 'linear-gradient(#5b4b9e, #e96f92 55%, #ffb36b)', suelo: ['#7fa870', '#3f6e55'], astro: '🌅', texto: '#fff' },
  { nombre: 'Noche', saludo: 'Las flores sueñan contigo 🌙', cielo: 'linear-gradient(#0d1033, #2b2363 60%, #52398a)', suelo: ['#2f5a55', '#142f35'], astro: '🌙', texto: '#fff' },
]
const momento = () => { const t = new Date().getHours(); return t >= 5 && t < 8 ? 0 : t >= 8 && t < 17 ? 1 : t >= 17 && t < 19 ? 2 : 3 }
const ESTILO = `
@keyframes mecer { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(4deg) } }
@keyframes nube { from { transform: translateX(-90px) } to { transform: translateX(430px) } }
@keyframes titilar { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
@keyframes volar { 0%,100% { transform: translate(0,0) } 25% { transform: translate(38px,-22px) } 50% { transform: translate(70px,6px) } 75% { transform: translate(26px,20px) } }
.jardin-flor { transform-origin: 50% 100%; animation: mecer 3.6s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) { .jardin * { animation: none !important } }`
const adorno = (key, texto, estilo) => h('span', { key, 'aria-hidden': true, style: { position: 'absolute', pointerEvents: 'none', ...estilo } }, texto)

function Cielo({ hora, tocarAstro, children }) {
  const c = CIELOS[hora]
  const noche = hora === 3
  return h('div', { className: 'jardin', style: { position: 'relative', overflow: 'hidden', borderRadius: 24, background: c.cielo, color: c.texto, transition: 'background .8s', minHeight: 420, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' } },
    h('style', null, ESTILO),
    noche && Array.from({ length: 26 }, (_, i) => adorno('e' + i, '✦', { left: (i * 37) % 97 + '%', top: (i * 23) % 52 + '%', color: '#fff6c9', fontSize: 7 + (i % 3) * 4, animation: `titilar ${1.6 + (i % 4) * 0.5}s ease-in-out ${i % 5 * 0.3}s infinite` })),
    !noche && [0, 1].map((i) => adorno('n' + i, '☁️', { left: 0, top: 70 + i * 55, fontSize: 46 - i * 12, opacity: 0.85, animation: `nube ${28 + i * 14}s linear ${-i * 17}s infinite` })),
    h('button', { type: 'button', onClick: tocarAstro, 'aria-label': 'Cambiar el cielo. Ahora: ' + c.nombre, style: { position: 'absolute', right: 14, top: 12, fontSize: 46, width: 64, height: 64, filter: 'drop-shadow(0 0 14px rgba(255,236,150,.9))' } }, c.astro),
    h('p', { className: 'font-bold', style: { position: 'absolute', left: 16, right: 90, top: 22 } }, c.saludo),
    (noche ? ['✨', '✨', '✨', '✨', '✨'] : ['🦋', '🦋', '🐝']).map((x, i) => adorno('v' + i, x, { left: 8 + i * 17 + '%', top: 120 + (i * 47) % 120, fontSize: noche ? 14 : 24, zIndex: 1, animation: `volar ${6 + i * 1.7}s ease-in-out infinite` })),
    h('div', { style: { position: 'relative', marginTop: 150, minHeight: 190, padding: '30px 6px 12px', borderRadius: '50% 50% 0 0 / 46px 46px 0 0', background: `linear-gradient(${c.suelo[0]}, ${c.suelo[1]})` } }, children))
}

export function Jardin() {
  const [reloj, setReloj] = useState(momento)
  const [prueba, setPrueba] = useState(null)
  useEffect(() => { const t = setInterval(() => setReloj(momento()), 60000); return () => clearInterval(t) }, [])
  const hora = prueba ?? reloj
  const [abierta, setAbierta] = useState(null)
  const [visibles, setVisibles] = useState(40)
  const flores = [
    ...leer('gratitud').map((p) => ({ texto: p.texto, de: 'Del frasco' })),
    ...leer('estanteFrascos').flatMap((f) => f.papeles.map((p) => ({ texto: p.texto, de: 'Del frasco «' + f.nombre + '»' }))),
    // Las cartas que aún no llegan o sin leer no se revelan aquí.
    ...leer('buzon').filter((c) => c.de !== 'el' || (c.leido && (c.fecha ?? '') <= hoy())).map((c) => ({ texto: c.texto, de: 'Del buzón' })),
    ...leer('bolsasCartas').flatMap((b) => b.cartas.map((c) => ({ texto: c.texto, de: 'De la bolsa «' + b.nombre + '»' }))),
    ...leer('citas').filter((c) => c.hecha).map((c) => ({ texto: c.plan, de: 'Cita cumplida' })),
    ...Object.values((() => { try { return JSON.parse(localStorage.getItem('misionesHechas')) || {} } catch { return {} } })()).map((texto) => ({ texto, de: 'Misión cumplida' })),
    ...leer('suenos').filter((s) => s.pasos.length && s.pasos.every((p) => p.hecho)).map((s) => ({ texto: s.titulo, de: 'Sueño cumplido' })),
  ]
  const ver = abierta === null ? null : flores[abierta]
  return h('section', { className: 'flex flex-col gap-3 text-center' },
    h(Portada, { icono: '🌷', titulo: 'Nuestro jardín', ayuda: flores.length ? flores.length + (flores.length === 1 ? ' flor. Tócala para recordar.' : ' flores. Toca una para recordar.') : 'Cada recuerdo hace nacer una flor.' }),
    ver && h('div', { key: abierta, role: 'status', className: 'aparece tarjeta', style: { position: 'sticky', top: 8, zIndex: 3, background: 'var(--fondo)', border: '2px solid ' + COLORES[abierta % 6] } },
      h('p', { className: 'font-bold whitespace-pre-wrap', style: { overflowWrap: 'anywhere' } }, ver.texto),
      h('p', { className: 'text-sm opacity-70' }, ver.de)),
    h(Cielo, { hora, tocarAstro: () => setPrueba((hora + 1) % 4) },
      flores.length === 0
        ? h('p', { className: 'font-bold', style: { color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,.6)', padding: '20px 14px' } }, 'Guarda un momento en el frasco o cumple una cita y nacerá tu primera flor 🌱')
        : h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', alignItems: 'end' } },
          flores.slice(0, visibles).map((f, i) => h('button', { key: i, type: 'button', 'aria-label': 'Flor ' + (i + 1), 'aria-pressed': abierta === i, onClick: () => setAbierta(abierta === i ? null : i), style: { marginTop: (i % 3) * 10, transform: abierta === i ? 'scale(1.35)' : 'none', transition: 'transform .25s', filter: abierta === i ? 'drop-shadow(0 0 10px #fff)' : 'none' } },
            h('div', { className: 'jardin-flor', style: { animationDelay: -(i % 7) * 0.5 + 's' } }, h(Flor, { color: COLORES[i % 6], n: i })))))),
    flores.length > visibles && h('button', { type: 'button', className: 'boton min-h-11', onClick: () => setVisibles(visibles + 40) }, 'Ver más flores'))
}

// ---------- Pasaporte de citas ----------
const IDEAS = ['Comer algo que nunca hayamos probado', 'Ver un atardecer juntos', 'Noche de peli en casa', 'Caminar sin rumbo y comer helado', 'Jugar vóley los dos', 'Cocinar una receta nueva']

function Sello({ cita, guardar }) {
  const [editando, setEditando] = useState(false)
  const [fecha, setFecha] = useState(cita.fecha || hoy())
  const [nota, setNota] = useState(cita.nota || 5)
  const [foto, setFoto] = useState(cita.foto || '')
  const sellar = (e) => {
    e.preventDefault()
    if (!guardar({ ...cita, hecha: true, fecha: fecha || hoy(), nota, foto })) return
    setEditando(false)
    if (!cita.hecha) celebrar()
  }
  return h('div', { className: 'tarjeta flex flex-col gap-2' },
    h('p', { className: 'font-bold', style: { overflowWrap: 'anywhere' } }, cita.plan),
    cita.hecha && h('div', { className: 'flex flex-col items-center gap-2' },
      h('span', { className: 'aparece font-bold', style: { border: '3px double #e8588a', color: '#e8588a', borderRadius: 12, padding: '4px 14px', transform: 'rotate(-7deg)' } }, '✔ CUMPLIDA ' + bonita(cita.fecha)),
      h('span', { 'aria-label': cita.nota + ' de 5 corazones' }, '💜'.repeat(cita.nota)),
      !editando && cita.foto && h('img', { src: cita.foto, alt: 'Foto de ' + cita.plan, style: { maxWidth: '100%', borderRadius: 14 } })),
    editando && h('form', { className: 'flex flex-col gap-2', onSubmit: sellar },
      h('input', { style: campo, type: 'date', value: fecha, 'aria-label': 'Fecha de la cita', onChange: (e) => setFecha(e.target.value) }),
      h('div', { className: 'flex justify-center', role: 'group', 'aria-label': 'Calificación' },
        [1, 2, 3, 4, 5].map((i) => h('button', { key: i, type: 'button', 'aria-label': i + ' corazones', 'aria-pressed': nota === i, onClick: () => setNota(i), style: { width: 44, height: 44, fontSize: 24, opacity: i <= nota ? 1 : 0.25 } }, '💜'))),
      h(Foto, { valor: foto, alCambiar: setFoto }),
      h('button', { type: 'submit', className: 'boton min-h-11' }, 'Estampar sello')),
    h('button', { type: 'button', className: editando || cita.hecha ? 'min-h-11 text-sm opacity-70' : 'boton min-h-11', onClick: () => setEditando(!editando) }, editando ? 'Cancelar' : cita.hecha ? 'Editar recuerdo' : '¡La cumplimos!'))
}

export function Citas() {
  const [citas, guardar, aviso] = useLista('citas')
  const [plan, setPlan] = useState('')
  const [vista, setVista] = useState(0)
  const agregar = (texto) => { if (texto.trim() && guardar([{ id: Date.now(), plan: texto.trim() }, ...leer('citas')])) setPlan('') }
  const hechas = citas.filter((c) => c.hecha).length
  const libres = IDEAS.filter((i) => !citas.some((c) => c.plan === i))
  const fila = (c) => h('div', { key: c.id, className: 'flex flex-col' },
    h(Sello, { cita: c, guardar: (n) => guardar(leer('citas').map((x) => (x.id === n.id ? n : x))) }),
    h('button', { type: 'button', className: 'min-h-11 self-end px-3 text-sm opacity-70', onClick: () => confirm('¿Quitar «' + c.plan + '»?') && guardar(leer('citas').filter((x) => x.id !== c.id)) }, 'Quitar'))
  return h('section', { className: 'flex flex-col gap-3' },
    h('form', { className: 'tarjeta flex flex-col gap-3 text-center', onSubmit: (e) => { e.preventDefault(); agregar(plan) } },
      h(Portada, { icono: '🎟️', titulo: 'Pasaporte de citas', ayuda: 'Anota un plan y, cuando lo cumplan, estampa el sello. Llevas ' + hechas + ' de ' + citas.length + '.' }),
      h('input', { style: campo, value: plan, maxLength: 80, placeholder: 'Un plan para los dos…', 'aria-label': 'Nuevo plan', onChange: (e) => setPlan(e.target.value) }),
      h('button', { type: 'submit', className: 'boton min-h-11', disabled: !plan.trim() }, 'Agregar plan'),
      libres.length > 0 && h('button', { type: 'button', className: 'min-h-11 text-sm', onClick: () => agregar(libres[Math.floor(Math.random() * libres.length)]) }, 'Sorpréndeme con una idea ✨')),
    aviso,
    Filtro(['Por cumplir', 'Cumplidas'], vista, setVista),
    citas.filter((c) => !!c.hecha === !!vista).map(fila),
    !citas.some((c) => !!c.hecha === !!vista) && Vacio(vista ? 'Aquí aparecerán sus sellos 💜' : 'No hay planes pendientes. Agrega uno o pide una idea ✨'))
}

// ---------- Nuestros sueños ----------
function Sueno({ sueno, cambiar, quitar }) {
  const [paso, setPaso] = useState('')
  const hechos = sueno.pasos.filter((p) => p.hecho).length
  const total = sueno.pasos.length
  const avance = total ? Math.round((hechos / total) * 100) : 0
  const marcar = (id) => {
    const pasos = sueno.pasos.map((p) => (p.id === id ? { ...p, hecho: !p.hecho } : p))
    if (cambiar({ ...sueno, pasos }) && pasos.every((p) => p.hecho)) celebrar()
  }
  return h('div', { className: 'tarjeta flex flex-col gap-2' },
    sueno.foto && h('img', { src: sueno.foto, alt: 'Foto de ' + sueno.titulo, style: { width: '100%', height: 150, objectFit: 'cover', borderRadius: 14 } }),
    h('h3', { className: 'font-bold', style: { overflowWrap: 'anywhere' } }, sueno.titulo, total > 0 && avance === 100 && ' 🎉'),
    h('div', { role: 'progressbar', 'aria-valuenow': avance, 'aria-valuemin': 0, 'aria-valuemax': 100, style: { height: 12, borderRadius: 99, background: 'rgba(139,92,246,.18)', overflow: 'hidden' } },
      h('div', { style: { width: avance + '%', height: '100%', background: 'linear-gradient(90deg,#8b5cf6,#ec4899)', transition: 'width .5s' } })),
    h('p', { className: 'text-sm opacity-70' }, total ? hechos + ' de ' + total + ' pasos' : 'Agrega el primer paso'),
    sueno.pasos.map((p) => h('label', { key: p.id, className: 'flex min-h-11 items-center gap-3' },
      h('input', { type: 'checkbox', checked: p.hecho, onChange: () => marcar(p.id), style: { width: 22, height: 22 } }),
      h('span', { style: { textDecoration: p.hecho ? 'line-through' : 'none', overflowWrap: 'anywhere' } }, p.texto))),
    h('form', { className: 'flex gap-2', onSubmit: (e) => { e.preventDefault(); if (paso.trim() && cambiar({ ...sueno, pasos: [...sueno.pasos, { id: Date.now(), texto: paso.trim(), hecho: false }] })) setPaso('') } },
      h('input', { style: campo, value: paso, maxLength: 80, placeholder: 'Nuevo paso…', 'aria-label': 'Nuevo paso de ' + sueno.titulo, onChange: (e) => setPaso(e.target.value) }),
      h('button', { type: 'submit', className: 'boton min-h-11', 'aria-label': 'Agregar paso' }, '+')),
    h('button', { type: 'button', className: 'min-h-11 self-end text-sm opacity-70', onClick: quitar }, 'Quitar sueño'))
}

export function Suenos() {
  const [suenos, guardar, aviso] = useLista('suenos')
  const [titulo, setTitulo] = useState('')
  const [foto, setFoto] = useState('')
  const crear = (e) => {
    e.preventDefault()
    if (titulo.trim() && guardar([{ id: Date.now(), titulo: titulo.trim(), foto, pasos: [] }, ...leer('suenos')])) { setTitulo(''); setFoto('') }
  }
  return h('section', { className: 'flex flex-col gap-3' },
    h('form', { className: 'tarjeta flex flex-col gap-3 text-center', onSubmit: crear },
      h(Portada, { icono: '✨', titulo: 'Nuestros sueños', ayuda: 'Escribe un sueño, divídelo en pasos y márquenlos juntos.' }),
      h('input', { style: campo, value: titulo, maxLength: 60, placeholder: 'Un viaje, una meta…', 'aria-label': 'Nuevo sueño', onChange: (e) => setTitulo(e.target.value) }),
      h(Foto, { valor: foto, alCambiar: setFoto }),
      h('button', { type: 'submit', className: 'boton min-h-11', disabled: !titulo.trim() }, 'Soñarlo juntos')),
    aviso,
    suenos.length === 0 && Vacio('¿A dónde quieren llegar juntos? Escribe el primero 🌙'),
    suenos.map((s) => h(Sueno, { key: s.id, sueno: s, cambiar: (n) => guardar(leer('suenos').map((x) => (x.id === n.id ? n : x))), quitar: () => confirm('¿Quitar «' + s.titulo + '»?') && guardar(leer('suenos').filter((x) => x.id !== s.id)) })))
}

// ---------- Mi temporada de vóley ----------
const ANIMOS = ['😄', '💪', '😌', '😢', '😤']
const LOGROS = ['Buen saque', 'Gran bloqueo', 'Defensa increíble', 'Remate ganador', 'No me rendí']
const PORRAS = ['Hoy la cancha es tuya. Respira y juega bonito 💜', 'Pase lo que pase, estoy orgulloso de ti 🏐', 'Saca sin miedo, que tú puedes 💪', 'Disfrútalo. Eres mi jugadora favorita ✨']

function Partido({ p, cambiar, quitar }) {
  const [abierto, setAbierto] = useState(false)
  const [d, setD] = useState(p)
  const jugado = p.nuestros !== undefined
  const pon = (k, v) => setD((x) => ({ ...x, [k]: v }))
  const guardar = (e) => {
    e.preventDefault()
    const n = { ...d, nuestros: Number(d.nuestros || 0), suyos: Number(d.suyos || 0) }
    if (!cambiar(n)) return
    setAbierto(false)
    if (!jugado && n.nuestros > n.suyos) celebrar()
  }
  const marcador = (k, etiqueta) => h('label', { className: 'flex-1 text-center text-sm' }, etiqueta,
    h('input', { style: campo, type: 'number', min: 0, max: 5, inputMode: 'numeric', required: true, value: d[k] ?? '', onChange: (e) => pon(k, e.target.value) }))
  return h('div', { className: 'tarjeta flex flex-col gap-2' },
    h('div', { className: 'flex justify-between gap-2' },
      h('span', { className: 'font-bold', style: { overflowWrap: 'anywhere' } }, 'vs. ' + p.rival),
      h('span', { className: 'text-sm opacity-70' }, bonita(p.fecha))),
    jugado
      ? h('p', { className: 'text-center font-bold', style: { fontSize: '1.6rem' } }, p.nuestros + ' - ' + p.suyos + ' ', p.nuestros > p.suyos ? '🏆' : '💜', p.animo && ' ' + p.animo)
      : h('p', { className: 'text-center text-sm' }, PORRAS[p.id % PORRAS.length]),
    p.logros?.length > 0 && h('p', { className: 'text-center text-sm' }, p.logros.map((l) => '🏅 ' + l).join('  ')),
    !abierto && p.foto && h('img', { src: p.foto, alt: 'Foto del partido contra ' + p.rival, style: { width: '100%', borderRadius: 14 } }),
    abierto && h('form', { className: 'flex flex-col gap-3', onSubmit: guardar },
      h('div', { className: 'flex gap-2' }, marcador('nuestros', 'Sets nuestros'), marcador('suyos', 'Sets de ellas')),
      h('p', { className: 'text-center text-sm' }, '¿Cómo te sentiste?'),
      h('div', { className: 'flex justify-center gap-1' }, ANIMOS.map((a) => h('button', { key: a, type: 'button', 'aria-pressed': d.animo === a, onClick: () => pon('animo', a), style: { width: 44, height: 44, fontSize: 26, opacity: d.animo === a ? 1 : 0.35 } }, a))),
      h('div', { className: 'flex flex-wrap justify-center gap-2' }, LOGROS.map((l) => {
        const si = d.logros?.includes(l)
        return h('button', { key: l, type: 'button', 'aria-pressed': !!si, onClick: () => pon('logros', si ? d.logros.filter((x) => x !== l) : [...(d.logros || []), l]), className: 'min-h-11 px-3 text-sm', style: { border: '2px solid #8b5cf6', borderRadius: 99, background: si ? '#8b5cf6' : 'transparent', color: si ? '#fff' : 'inherit' } }, l)
      })),
      h(Foto, { valor: d.foto, alCambiar: (f) => pon('foto', f) }),
      h('button', { type: 'submit', className: 'boton min-h-11' }, 'Guardar resultado')),
    h('button', { type: 'button', className: abierto || jugado ? 'min-h-11 text-sm opacity-70' : 'boton min-h-11', onClick: () => { setD(p); setAbierto(!abierto) } }, abierto ? 'Cancelar' : jugado ? 'Editar' : 'Ya jugué'),
    h('button', { type: 'button', className: 'min-h-11 self-end text-sm opacity-70', onClick: quitar }, 'Quitar'))
}

export function Temporada() {
  const [partidos, guardar, aviso] = useLista('temporada')
  const [rival, setRival] = useState('')
  const [fecha, setFecha] = useState(hoy())
  const jugados = partidos.filter((p) => p.nuestros !== undefined)
  const ganados = jugados.filter((p) => p.nuestros > p.suyos).length
  const medallas = [['🎽', 'Primer partido', jugados.length >= 1], ['🏆', 'Primera victoria', ganados >= 1], ['🔥', '3 victorias', ganados >= 3], ['👑', '10 partidos', jugados.length >= 10]]
  const crear = (e) => {
    e.preventDefault()
    if (rival.trim() && guardar([{ id: Date.now(), rival: rival.trim(), fecha: fecha || hoy() }, ...leer('temporada')])) setRival('')
  }
  return h('section', { className: 'flex flex-col gap-3' },
    h('form', { className: 'tarjeta flex flex-col gap-3', onSubmit: crear },
      h(Portada, { icono: '🏐', titulo: 'Mi temporada', ayuda: jugados.length + ' jugados, ' + ganados + ' ganados' }),
      h('input', { style: campo, value: rival, maxLength: 40, placeholder: '¿Contra quién juegas?', 'aria-label': 'Rival', onChange: (e) => setRival(e.target.value) }),
      h('input', { style: campo, type: 'date', value: fecha, 'aria-label': 'Fecha del partido', onChange: (e) => setFecha(e.target.value) }),
      h('button', { type: 'submit', className: 'boton min-h-11', disabled: !rival.trim() }, 'Agregar partido')),
    h('div', { className: 'flex justify-around text-center' }, medallas.map(([i, n, si]) => h('div', { key: n, style: { opacity: si ? 1 : 0.3, width: '25%' } }, h('div', { style: { fontSize: 34 } }, i), h('div', { className: 'text-xs' }, n)))),
    aviso,
    partidos.length === 0 && Vacio('Agrega tu próximo partido y te espera un mensaje de ánimo 💜'),
    partidos.map((p) => h(Partido, { key: p.id, p, cambiar: (n) => guardar(leer('temporada').map((x) => (x.id === n.id ? n : x))), quitar: () => confirm('¿Quitar este partido?') && guardar(leer('temporada').filter((x) => x.id !== p.id)) })))
}

// ---------- Nuestra peli ----------
export function Peli() {
  const [pelis, guardar, aviso] = useLista('pelis')
  const [titulo, setTitulo] = useState('')
  const [tipo, setTipo] = useState(0)
  const [vista, setVista] = useState(0)
  const [elegida, setElegida] = useState('')
  const [girando, setGirando] = useState(false)
  const pendientes = pelis.filter((p) => !p.vista)
  const cambiar = (id, datos) => guardar(leer('pelis').map((p) => (p.id === id ? { ...p, ...datos } : p)))
  const elegir = () => {
    setGirando(true)
    let n = 0
    const t = setInterval(() => {
      setElegida(pendientes[Math.floor(Math.random() * pendientes.length)].titulo)
      if (++n > 14) { clearInterval(t); setGirando(false); celebrar() }
    }, 110)
  }
  const estrellas = (p, k, quien) => h('div', { className: 'flex items-center justify-between' }, h('span', { className: 'text-sm' }, quien),
    h('span', null, [1, 2, 3, 4, 5].map((i) => h('button', { key: i, type: 'button', 'aria-label': quien + ': ' + i + ' estrellas', 'aria-pressed': p[k] === i, onClick: () => cambiar(p.id, { [k]: i }), style: { width: 40, height: 44, fontSize: 24, color: '#f2a900' } }, i <= (p[k] || 0) ? '★' : '☆'))))
  return h('section', { className: 'flex flex-col gap-3' },
    h('form', { className: 'tarjeta flex flex-col gap-3', onSubmit: (e) => { e.preventDefault(); if (titulo.trim() && guardar([{ id: Date.now(), titulo: titulo.trim(), tipo: tipo ? '📺' : '🎬' }, ...leer('pelis')])) setTitulo('') } },
      h(Portada, { icono: '🍿', titulo: 'Nuestra peli', ayuda: 'Anoten qué quieren ver y dejen que la suerte elija.' }),
      Filtro(['Película', 'Serie'], tipo, setTipo),
      h('input', { style: campo, value: titulo, maxLength: 60, placeholder: 'Nombre…', 'aria-label': 'Nombre de la película o serie', onChange: (e) => setTitulo(e.target.value) }),
      h('button', { type: 'submit', className: 'boton min-h-11', disabled: !titulo.trim() }, 'Agregar a la lista')),
    pendientes.length > 1 && h('div', { className: 'tarjeta flex flex-col gap-2 text-center' },
      elegida && h('p', { role: 'status', className: 'font-bold', style: { fontSize: '1.4rem' } }, (girando ? '🎲 ' : 'Hoy vemos: ') + elegida),
      h('button', { type: 'button', className: 'boton min-h-11', disabled: girando, onClick: elegir }, '¿Qué vemos hoy? 🎲')),
    aviso,
    Filtro(['Por ver', 'Vistas'], vista, setVista),
    pelis.filter((p) => !!p.vista === !!vista).map((p) => h('div', { key: p.id, className: 'tarjeta flex flex-col gap-2' },
      h('p', { className: 'font-bold', style: { overflowWrap: 'anywhere' } }, p.tipo + ' ' + p.titulo),
      p.vista && estrellas(p, 'ella', 'Yo'),
      p.vista && estrellas(p, 'el', 'Tú'),
      h('div', { className: 'flex justify-between' },
        h('button', { type: 'button', className: 'min-h-11 text-sm opacity-70', onClick: () => confirm('¿Quitar «' + p.titulo + '»?') && guardar(leer('pelis').filter((x) => x.id !== p.id)) }, 'Quitar'),
        h('button', { type: 'button', className: 'boton min-h-11', onClick: () => cambiar(p.id, { vista: p.vista ? null : hoy() }) }, p.vista ? 'Volver a la lista' : 'Ya la vimos ✔')))),
    !pelis.some((p) => !!p.vista === !!vista) && Vacio(vista ? 'Lo que vean juntos quedará aquí ⭐' : 'Agrega la primera 🎬'))
}

// ---------- El libro del año ----------
function Hojas({ paginas, icono, titulo, vacio }) {
  const [n, setN] = useState(0)
  const [inicio, setInicio] = useState(null)
  const total = paginas.length + 1
  const actual = Math.min(n, total - 1)
  const p = paginas[actual - 1]
  const ir = (d) => setN(Math.max(0, Math.min(total - 1, actual + d)))
  const pasar = (el) => { if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ transform: 'perspective(900px) rotateY(-75deg)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' }) }
  return h('section', { className: 'flex flex-col gap-3' },
    h('div', { key: actual, ref: pasar, className: 'flex flex-col items-center justify-center gap-3 text-center',
      onTouchStart: (e) => setInicio(e.touches[0].clientX),
      onTouchEnd: (e) => { const d = e.changedTouches[0].clientX - inicio; if (inicio !== null && Math.abs(d) > 50) ir(d < 0 ? 1 : -1) },
      style: { minHeight: 400, padding: '24px 18px', transformOrigin: 'left center', background: actual ? '#fffaf3' : 'linear-gradient(135deg,#6d3fb0,#c0397b)', color: actual ? '#3b2456' : '#fff', borderRadius: '6px 20px 20px 6px', borderLeft: '10px solid #4c2a80', boxShadow: '0 10px 30px rgba(76,42,128,.25)' } },
      p
        ? [h('span', { key: 'i', style: { fontSize: 40 }, 'aria-hidden': true }, p.icono),
           h('p', { key: 't', className: 'text-sm font-bold' }, p.tipo + (p.fecha ? ', ' + bonita(p.fecha) : '')),
           p.foto && h('img', { key: 'f', src: p.foto, alt: p.texto, style: { maxWidth: '100%', maxHeight: 240, borderRadius: 8, border: '6px solid #fff', transform: 'rotate(-2deg)', boxShadow: '0 4px 14px rgba(0,0,0,.18)' } }),
           h('p', { key: 'x', className: 'whitespace-pre-wrap', style: { overflowWrap: 'anywhere' } }, p.texto)]
        : [h('span', { key: 'i', style: { fontSize: 72 }, 'aria-hidden': true }, icono),
           h('h2', { key: 't', className: 'font-bold', style: { fontSize: '1.6rem' } }, titulo),
           h('p', { key: 'x' }, paginas.length ? 'Desliza o toca «Siguiente»' : vacio)]),
    h('div', { className: 'flex items-center justify-between gap-2' },
      h('button', { type: 'button', className: 'boton min-h-11', disabled: actual === 0, onClick: () => ir(-1) }, 'Anterior'),
      h('span', { className: 'text-sm' }, (actual + 1) + ' de ' + total),
      h('button', { type: 'button', className: 'boton min-h-11', disabled: actual === total - 1, onClick: () => ir(1) }, 'Siguiente')))
}

export function Libro() {
  const paginas = [
    ...leer('citas').filter((c) => c.hecha).map((c) => ({ icono: '🎟️', tipo: 'Una cita', fecha: c.fecha, texto: c.plan, foto: c.foto })),
    ...leer('temporada').filter((p) => p.nuestros !== undefined).map((p) => ({ icono: '🏐', tipo: 'En la cancha', fecha: p.fecha, texto: 'vs. ' + p.rival + ': ' + p.nuestros + ' - ' + p.suyos, foto: p.foto })),
    ...leer('peliculas').filter((p) => p.hecho).map((p) => ({ icono: '🍿', tipo: 'Vimos juntos', fecha: p.fechaHecho, texto: p.texto })),
    ...leer('suenos').map((s) => ({ icono: '✨', tipo: 'Un sueño', fecha: isNaN(new Date(s.id)) ? s.fechaHecho || '' : new Date(s.id).toLocaleDateString('en-CA'), texto: s.titulo, foto: s.foto })),
    ...leer('estanteFrascos').map((f) => ({ icono: '🫙', tipo: 'Frasco «' + f.nombre + '»', fecha: f.fecha, texto: f.papeles.map((p) => '· ' + p.texto).join('\n') })),
    ...leer('bolsasCartas').flatMap((b) => b.cartas.map((c) => ({ icono: '💌', tipo: 'Una carta', fecha: c.fecha, texto: c.texto }))),
  ].sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''))
  return h(Hojas, { paginas, icono: '📖', titulo: 'El libro de nosotros', vacio: 'Se llenará solo con sus citas, partidos, pelis, sueños y recuerdos.' })
}

// ---------- Diario: "Mi diario" o "Mi libro de vóley" ----------
function LibroVoley({ leyendo }) {
  const paginas = leer('temporada').filter((p) => p.nuestros !== undefined)
    .sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''))
    .map((p) => ({ icono: p.nuestros > p.suyos ? '🏆' : '🏐', tipo: 'vs. ' + p.rival, fecha: p.fecha, foto: p.foto,
      texto: [p.nuestros + ' - ' + p.suyos + (p.animo ? ' ' + p.animo : ''), ...(p.logros || []).map((l) => '🏅 ' + l)].join('\n') }))
  return leyendo ? h(Hojas, { paginas, icono: '🏐', titulo: 'Mi libro de vóley', vacio: 'Cuando anotes un resultado, aquí nacerá su página.' }) : h(Temporada)
}

function MiVoley({ Voley, hoy }) {
  const [vista, setVista] = useState(0)
  return h('div', { className: 'flex flex-col gap-3' },
    Filtro(['Mi vóley', 'Anotar partidos', 'Leer mi libro', 'Ritual', 'Láminas'], vista, setVista),
    vista === 4 ? h(Laminas) : vista === 3 ? h(Ritual) : vista === 0 ? h(Voley, { hoy }) : h(LibroVoley, { leyendo: vista === 2 }))
}

export function DiarioConVoley({ Diario, Voley, hoy }) {
  const [cual, setCual] = useState(0)
  return h('div', { className: 'flex flex-col gap-3' },
    h('div', { role: 'group', 'aria-label': 'Elegir libro', style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 } },
      [['📔', 'Mi diario'], ['🏐', 'Vóley']].map(([i, t], k) => h('button', { key: t, type: 'button', 'aria-pressed': cual === k, onClick: () => setCual(k), className: 'font-bold', style: { minHeight: 64, borderRadius: '6px 16px 16px 6px', borderLeft: '8px solid #4c2a80', background: cual === k ? 'linear-gradient(135deg,#7b4bb7,#c0397b)' : 'rgba(139,92,246,.14)', color: cual === k ? '#fff' : 'inherit' } }, i + ' ' + t))),
    cual === 0 ? h(Diario, { hoy }) : h(MiVoley, { Voley, hoy }))
}
