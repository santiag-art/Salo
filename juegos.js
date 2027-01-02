// Jugar juntos (¿Qué prefieres?, Adivina el recuerdo, Reto de fotos) y ritual antes del partido.
import { x as getReact, confeti, dbTx } from './index-voley5.js'

const R = getReact()
const h = R.createElement
const { useState, useEffect } = R

const celebrar = () => confeti(innerWidth / 2, innerHeight * 0.4)
const mezclar = (a) => [...a].sort(() => Math.random() - 0.5)
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const caja = (...c) => h('div', { className: 'tarjeta flex flex-col gap-3 text-center' }, ...c)
const titulo = (icono, t, ayuda) => h('div', null,
  h('div', { 'aria-hidden': true, style: { fontSize: 44 } }, icono),
  h('h2', { className: 'font-bold', style: { fontSize: '1.25rem' } }, t),
  h('p', { className: 'text-sm opacity-70' }, ayuda))
const boton = (texto, onClick, extra) => h('button', { type: 'button', className: 'boton min-h-11', onClick, ...extra }, texto)
const opcion = (texto, onClick, fondo) => h('button', { key: texto, type: 'button', onClick, className: 'font-bold', style: { minHeight: 64, padding: 12, borderRadius: 18, color: '#fff', background: fondo || 'linear-gradient(135deg,#8b5cf6,#ec4899)' } }, texto)

// ---------- ¿Qué prefieres? ----------
const DILEMAS = [['Playa al atardecer', 'Montaña con neblina'], ['Noche de peli', 'Salir a caminar'], ['Cocinar juntos', 'Pedir domicilio'], ['Viajar sin plan', 'Viaje todo organizado'], ['Un helado', 'Una hamburguesa'], ['Abrazo largo', 'Muchos besos'], ['Ver un partido', 'Jugar un partido'], ['Carta escrita a mano', 'Audio largo'], ['Madrugar juntos', 'Trasnochar juntos'], ['Concierto', 'Parque de diversiones']]
export function Prefieres() {
  const [orden] = useState(() => mezclar(DILEMAS))
  const [i, setI] = useState(0)
  const [votos, setVotos] = useState([])
  const [listo, setListo] = useState(true)
  const [puntos, setPuntos] = useState(0)
  const par = orden[i % orden.length]
  const votar = (v) => {
    const n = [...votos, v]
    setVotos(n)
    if (n.length === 1) setListo(false)
    else if (n[0] === n[1]) { setPuntos(puntos + 1); celebrar() }
  }
  const seguir = () => { setI(i + 1); setVotos([]) }
  const cabeza = titulo('🤔', '¿Qué prefieres?', 'Coincidencias: ' + puntos + ' de ' + (i + (votos.length === 2 ? 1 : 0)))
  if (!listo) return caja(cabeza, h('p', null, 'Respuesta guardada 🤫 Pásale el celular.'), boton('Ya lo tengo', () => setListo(true)))
  if (votos.length === 2) return caja(cabeza,
    h('p', { className: 'font-bold' }, votos[0] === votos[1] ? '¡Coinciden! 💜' : 'Esta vez no 😝'),
    h('p', null, 'Primero: ' + par[votos[0]]), h('p', null, 'Segundo: ' + par[votos[1]]),
    boton('Siguiente', seguir))
  return caja(cabeza, h('p', { className: 'font-bold' }, 'Turno de la persona ' + (votos.length + 1)),
    opcion(par[0], () => votar(0)), h('span', null, 'o'), opcion(par[1], () => votar(1), 'linear-gradient(135deg,#0ea5e9,#8b5cf6)'))
}

// ---------- Adivina el recuerdo ----------
export function Adivina() {
  const [todos, setTodos] = useState(null)
  const [ronda, setRonda] = useState(null)
  const [fallos, setFallos] = useState([])
  const [gano, setGano] = useState(false)
  const [puntos, setPuntos] = useState(0)
  const nueva = (lista) => {
    const correcta = mezclar(lista.filter((r) => r !== ronda?.correcta))[0] || lista[0]
    setRonda({ correcta, opciones: mezclar([correcta, ...mezclar(lista.filter((r) => r !== correcta)).slice(0, 2)]) })
    setFallos([]); setGano(false)
  }
  useEffect(() => {
    dbTx('recuerdos', 'readonly', (s) => s.getAll())
      .then((a) => { const l = a.filter((r) => r.fotos?.[0] || r.foto); setTodos(l); if (l.length > 1) nueva(l) })
      .catch(() => setTodos([]))
  }, [])
  const cabeza = titulo('🔍', 'Adivina el recuerdo', 'Puntos: ' + puntos + '. Cada fallo aclara la foto.')
  if (!todos || !ronda) return caja(cabeza, h('p', null, todos ? 'Guarden al menos 2 recuerdos con foto para jugar.' : 'Buscando fotos…'))
  const c = ronda.correcta
  const elegir = (r) => {
    if (gano) return
    if (r === c) { setGano(true); setPuntos(puntos + Math.max(1, 3 - fallos.length)); celebrar() } else setFallos([...fallos, r.id])
  }
  return caja(cabeza,
    h('div', { style: { overflow: 'hidden', borderRadius: 18, height: 260 } },
      h('img', { src: c.fotos?.[0] || c.foto, alt: 'Foto del recuerdo por adivinar', style: { width: '100%', height: '100%', objectFit: gano ? 'contain' : 'cover', filter: gano ? 'none' : 'blur(' + [18, 9, 3][Math.min(fallos.length, 2)] + 'px)', transition: 'filter .5s' } })),
    ronda.opciones.map((r) => opcion(r.titulo + ' · ' + r.fecha.split('-').reverse().join('/'), () => elegir(r),
      gano && r === c ? '#16a34a' : fallos.includes(r.id) ? '#9ca3af' : undefined)),
    gano && boton('Otra foto', () => nueva(todos)))
}

// ---------- Reto de fotos ----------
const RETOS = ['Algo morado 💜', 'La cara más rara 🤪', 'Algo que te recuerde a mí', 'El cielo de hoy', 'Nuestras manos', 'Tu comida favorita', 'Una foto en la cancha 🏐', 'Algo con forma de corazón']
const achicar = (archivo) => new Promise((ok, mal) => {
  const url = URL.createObjectURL(archivo)
  const img = new Image()
  img.onload = () => {
    const k = Math.min(1, 600 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = img.width * k; c.height = img.height * k
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    ok(c.toDataURL('image/jpeg', 0.75))
  }
  img.onerror = mal
  img.src = url
})
export function Reto() {
  const semana = Math.floor((Date.now() / 86400000 + 3) / 7)
  const reto = RETOS[semana % RETOS.length]
  const [fotos, setFotos] = useState(() => leer('retosFoto', []))
  const [aviso, setAviso] = useState('')
  const guardar = (n) => {
    try { localStorage.setItem('retosFoto', JSON.stringify(n)); setFotos(n); setAviso(''); return true } catch { setAviso('No hay espacio. Borra un reto antiguo.'); return false }
  }
  const subir = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try { if (guardar([{ id: Date.now(), reto, foto: await achicar(f) }, ...fotos])) celebrar() } catch { setAviso('No se pudo abrir esa foto.') }
  }
  return h('div', { className: 'flex flex-col gap-3' },
    caja(titulo('📸', 'Reto de la semana', 'Cambia cada lunes'), h('p', { className: 'font-bold', style: { fontSize: '1.2rem' } }, reto),
      h('label', { className: 'boton min-h-11' }, 'Subir foto', h('input', { type: 'file', accept: 'image/*', onChange: subir, style: { display: 'none' } })),
      aviso && h('p', { role: 'alert' }, aviso)),
    h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 } }, fotos.map((f) => h('figure', { key: f.id, className: 'tarjeta text-center text-sm' },
      h('img', { src: f.foto, alt: f.reto, style: { width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 12 } }),
      h('figcaption', null, f.reto),
      h('button', { type: 'button', className: 'min-h-11 opacity-60', onClick: () => confirm('¿Borrar esta foto?') && guardar(fotos.filter((x) => x.id !== f.id)) }, 'Borrar')))))
}

// ---------- Ritual antes del partido ----------
function Audio({ clave, nombre }) {
  const [url, setUrl] = useState('')
  const [aviso, setAviso] = useState('')
  const ruta = './ritual-' + clave
  useEffect(() => {
    caches.open('eterna-ritual').then((c) => c.match(ruta)).then((r) => r && r.blob()).then((b) => b && setUrl(URL.createObjectURL(b))).catch(() => {})
  }, [])
  const subir = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    try { await (await caches.open('eterna-ritual')).put(ruta, new Response(f, { headers: { 'Content-Type': f.type } })); setUrl(URL.createObjectURL(f)); setAviso('') } catch { setAviso('No se pudo guardar el audio.') }
  }
  return h('div', { className: 'flex flex-col gap-2' },
    url && h('audio', { controls: true, src: url, style: { width: '100%' } }),
    h('label', { className: 'min-h-11 text-sm font-bold' }, (url ? 'Cambiar ' : 'Elegir ') + nombre, h('input', { type: 'file', accept: 'audio/*', onChange: subir, style: { display: 'none' } })),
    aviso && h('p', { role: 'alert' }, aviso))
}
const FASES = ['Inhala', 'Sostén', 'Exhala']
export function Ritual() {
  const [paso, setPaso] = useState(0)
  const [seg, setSeg] = useState(0)
  useEffect(() => {
    if (paso !== 1) return
    const t = setInterval(() => setSeg((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [paso])
  useEffect(() => { if (paso === 1 && seg >= 36) setPaso(2) }, [seg])
  const ir = (n) => { setSeg(0); setPaso(n); if (n === 4) celebrar() }
  const fase = Math.floor(seg / 4) % 3
  if (paso === 0) return caja(titulo('🏐', 'Ritual antes del partido', 'Respira, escucha y sal a jugar.'), boton('Empezar', () => ir(1)))
  if (paso === 1) return caja(titulo('🌬️', 'Respira conmigo', FASES[fase] + '… ' + (4 - (seg % 4))),
    h('div', { 'aria-hidden': true, style: { width: 160, height: 160, margin: '12px auto', borderRadius: '50%', background: 'radial-gradient(#c4b5fd,#8b5cf6)', transform: 'scale(' + (fase === 2 ? 0.6 : 1) + ')', transition: 'transform 4s ease-in-out' } }),
    boton('Saltar', () => ir(2)))
  if (paso === 2) return caja(titulo('🎧', 'Un mensaje para ti', 'Audio de ánimo'), h(Audio, { key: 'animo', clave: 'animo', nombre: 'audio de ánimo' }), boton('Siguiente', () => ir(3)))
  if (paso === 3) return caja(titulo('🎵', 'Tu canción', 'Súbele el volumen'), h(Audio, { key: 'cancion', clave: 'cancion', nombre: 'canción' }), boton('Estoy lista', () => ir(4)))
  return caja(titulo('💜', '¡A romperla!', 'Confío en ti. Disfruta cada punto.'), boton('Repetir', () => ir(0)))
}

// ---------- Álbum de láminas: una por cada entreno o partido anotado ----------
const LAMINAS = [['🏐', 'Primer toque'], ['🙌', 'Buena recepción'], ['🎯', 'Saque preciso'], ['🛡️', 'Muralla'], ['🚀', 'Remate cohete'], ['🤸', 'La gran salvada'], ['🧠', 'Cabeza fría'], ['🤝', 'Equipo unido'], ['🔥', 'En racha'], ['👟', 'No para de correr'], ['💪', 'Fuerza total'], ['🪽', 'Salto al cielo'], ['📣', 'La que anima'], ['⚡', 'Reflejos'], ['🌟', 'Jugada estrella'], ['🏅', 'Constancia'], ['👑', 'Reina de la cancha'], ['💜', 'Mi jugadora favorita']]
export function Laminas() {
  const ganadas = Math.min(LAMINAS.length, leer('voley', []).length + leer('temporada', []).filter((p) => p.nuestros !== undefined).length)
  const [abiertas, setAbiertas] = useState(() => leer('laminasAbiertas', 0))
  const abrir = () => {
    const n = Math.min(abiertas, ganadas) + 1
    try { localStorage.setItem('laminasAbiertas', n) } catch {}
    setAbiertas(n); celebrar()
  }
  const vistas = Math.min(abiertas, ganadas)
  return h('div', { className: 'flex flex-col gap-3' },
    caja(titulo('📒', 'Mi álbum de láminas', 'Cada entreno o partido anotado te da una.'),
      h('p', { className: 'font-bold' }, vistas + ' de ' + LAMINAS.length),
      h('progress', { max: LAMINAS.length, value: vistas, style: { width: '100%' } }),
      ganadas > vistas && boton('Abrir sobre ✨ (' + (ganadas - vistas) + ')', abrir)),
    h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 } }, LAMINAS.map(([icono, nombre], i) => h('div', { key: nombre, className: 'text-center text-sm font-bold', style: { minHeight: 110, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 6, borderRadius: 14, border: i < vistas ? '3px solid #f4c95d' : '2px dashed #a78bfa', background: i < vistas ? 'linear-gradient(135deg,#8b5cf6,#ec4899)' : 'transparent', color: i < vistas ? '#fff' : 'inherit' } },
      h('span', { 'aria-hidden': true, style: { fontSize: 34 } }, i < vistas ? icono : '❔'),
      i < vistas ? nombre : 'N.º ' + (i + 1)))))
}
