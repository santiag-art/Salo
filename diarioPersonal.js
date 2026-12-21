// Diario personal de Eterna: un libro privado, con candado opcional.
// Módulo independiente: solo usa React y unas pocas utilidades de la app (base de datos de fotos, redimensionar, confeti).
import { x as getReact, dbTx, redimensionaFoto, confeti } from './index-voley5.js'

const R = getReact()
const h = R.createElement
const { useState, useEffect, useRef } = R

/* ───────────── Datos ───────────── */
const K_PAG = 'diarioPersonal'
const K_CLAVE = 'diarioClave'
const K_BORR = 'diarioBorrador'
const GRACIA = 60000 // tiempo que puede salir de la sección sin que se vuelva a pedir la contraseña

const ANIMOS = [
  { id: 'increible', e: '🤩', n: 'Increíble', c: '#f2a900' },
  { id: 'feliz', e: '😊', n: 'Feliz', c: '#7cb83a' },
  { id: 'amor', e: '🥰', n: 'Con amor', c: '#e8588a' },
  { id: 'tranquila', e: '😌', n: 'Tranquila', c: '#2fb3a1' },
  { id: 'normal', e: '😐', n: 'Normal', c: '#a69f90' },
  { id: 'cansada', e: '😴', n: 'Cansada', c: '#8b9bc4' },
  { id: 'ansiosa', e: '😰', n: 'Ansiosa', c: '#e08a3c' },
  { id: 'triste', e: '😢', n: 'Triste', c: '#5b86d6' },
  { id: 'enojada', e: '😡', n: 'Enojada', c: '#dc4f5f' },
  { id: 'agradecida', e: '🙏', n: 'Agradecida', c: '#a77fd8' },
]
const animoDe = (id) => ANIMOS.find((a) => a.id === id) || null

const IDEAS = ['Hoy me sentí…', 'Lo mejor del día fue…', 'Algo que aprendí…', 'Estoy agradecida por…', 'Me preocupa…', 'Mañana quiero…']

const ls = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k)
      if (v == null) return d
      return JSON.parse(v) ?? d
    } catch {
      return d
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v))
      return true
    } catch {
      return false
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k)
    } catch {}
  },
}

const ordenar = (a) => [...a].sort((x, y) => x.fecha.localeCompare(y.fecha) || x.id - y.id)
const cargarPaginas = () => {
  const a = ls.get(K_PAG, [])
  return ordenar(Array.isArray(a) ? a.filter((p) => p && typeof p.fecha === 'string' && p.id != null) : [])
}
const cargarClave = () => {
  const c = ls.get(K_CLAVE, null)
  return c && typeof c.hash === 'string' && typeof c.sal === 'string' ? c : null
}

// Fotos (IndexedDB, almacén propio del diario)
const fGet = (id) => dbTx('fotosDiario', 'readonly', (s) => s.get(id)).then((r) => r?.foto ?? null)
const fPut = (id, foto) => dbTx('fotosDiario', 'readwrite', (s) => s.put({ id, foto }))
const fDel = (id) => dbTx('fotosDiario', 'readwrite', (s) => s.delete(id))
const fAll = () => dbTx('fotosDiario', 'readonly', (s) => s.getAll())
const fClear = () => dbTx('fotosDiario', 'readwrite', (s) => s.clear())

/* ───────────── Fechas ───────────── */
const pad = (n) => String(n).padStart(2, '0')
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fechaDe = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const larga = (s) => cap(fechaDe(s).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
const corta = (s) => fechaDe(s).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })
const sumaDias = (s, n) => {
  const d = fechaDe(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`
const racha = (pags, hoyIso) => {
  const set = new Set(pags.map((p) => p.fecha))
  let c = hoyIso
  if (!set.has(c)) c = sumaDias(c, -1)
  let n = 0
  while (set.has(c)) {
    n++
    c = sumaDias(c, -1)
  }
  return n
}

/* ───────────── Contraseña ───────────── */
const enc = new TextEncoder()
const b64 = (u8) => btoa(String.fromCharCode(...u8))
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function derivar(clave, sal, iter, modo) {
  if (modo !== 'simple' && globalThis.crypto?.subtle) {
    const k = await crypto.subtle.importKey('raw', enc.encode(clave), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(sal), iterations: iter }, k, 256)
    return b64(new Uint8Array(bits))
  }
  // Respaldo para páginas abiertas sin https (no existe crypto.subtle)
  let h1 = 0xdeadbeef,
    h2 = 0x41c6ce57
  const s = sal + '|' + clave
  for (let r = 0; r < 3000; r++)
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i)
      h1 = Math.imul(h1 ^ c, 2654435761)
      h2 = Math.imul(h2 ^ c, 1597334677)
    }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return 's' + (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36)
}
async function crearClave(clave, pista) {
  const sal = b64(crypto.getRandomValues(new Uint8Array(16)))
  const modo = globalThis.crypto?.subtle ? 'pbkdf2' : 'simple'
  const iter = 150000
  return { v: 1, sal, iter, modo, hash: await derivar(clave, sal, iter, modo), pista: (pista || '').trim() }
}
async function comprobar(clave, reg) {
  try {
    return (await derivar(clave, reg.sal, reg.iter, reg.modo)) === reg.hash
  } catch {
    return false
  }
}

// Estado de la sesión (vive mientras la app esté abierta)
const sesion = { abierta: false, visto: 0, tapaVista: false, fallos: 0, espera: 0 }
const sigueAbierta = () => sesion.abierta && Date.now() - sesion.visto < GRACIA
const bloquearSesion = () => {
  sesion.abierta = false
  sesion.tapaVista = false
}

/* ───────────── Piezas visuales ───────────── */
// Ventana sobre toda la pantalla: <dialog> modal, así ni las animaciones ni la barra inferior la descuadran
function Capa({ clase, etiqueta, alCerrar, fijo, children }) {
  const d = useRef(null)
  useEffect(() => {
    const el = d.current
    if (el && !el.open) el.showModal ? el.showModal() : el.setAttribute('open', '')
    return () => el?.close?.()
  }, [])
  return h(
    'dialog',
    {
      ref: d,
      className: clase,
      'aria-label': etiqueta,
      onCancel: (e) => {
        e.preventDefault()
        alCerrar()
      },
      onClick: (e) => !fijo && e.target === e.currentTarget && alCerrar(),
    },
    children,
  )
}

function Pregunta({ titulo, texto, si, no, alSi, alNo }) {
  return h(
    Capa,
    { clase: 'pd pd-modal', etiqueta: titulo, alCerrar: alNo },
    h(
      'div',
      { className: 'pd-modal-caja aparece' },
      h('h2', { className: 'pd-modal-tit' }, titulo),
      h('p', { className: 'pd-modal-txt' }, texto),
      h('button', { type: 'button', className: 'pd-btn-peligro', onClick: alSi }, si),
      h('button', { type: 'button', className: 'pd-btn-suave', onClick: alNo }, no),
    ),
  )
}

const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
function Candadito({ abierto, tam = 44 }) {
  return h(
    'svg',
    { viewBox: '0 0 48 56', width: tam, height: (tam * 56) / 48, className: 'pd-cand' + (abierto ? ' abierto' : ''), 'aria-hidden': 'true' },
    h(
      'defs',
      null,
      h(
        'linearGradient',
        { id: 'pdOro', x1: '0', y1: '0', x2: '1', y2: '1' },
        h('stop', { offset: '0', stopColor: '#fff1b8' }),
        h('stop', { offset: '.5', stopColor: '#e8c35c' }),
        h('stop', { offset: '1', stopColor: '#b98a24' }),
      ),
    ),
    h('g', { className: 'pd-grillete' }, h('path', { d: 'M12 27V17a12 12 0 0 1 24 0v10', fill: 'none', stroke: 'url(#pdOro)', strokeWidth: 6, strokeLinecap: 'round' })),
    h('rect', { x: 5, y: 24, width: 38, height: 28, rx: 7, fill: 'url(#pdOro)', stroke: '#8a6414', strokeWidth: 1.5 }),
    h('circle', { cx: 24, cy: 35.5, r: 4.2, fill: '#5b3d08' }),
    h('path', { d: 'M24 37v8', stroke: '#5b3d08', strokeWidth: 3.4, strokeLinecap: 'round' }),
  )
}

function Portada({ candado, abierto }) {
  return h(
    'div',
    { className: 'pd-portada' },
    h('span', { className: 'pd-tapa-emblema', 'aria-hidden': 'true' }, '🌸'),
    h('span', { className: 'pd-tapa-titulo' }, 'Mi diario'),
    h('span', { className: 'pd-tapa-marca' }, 'Eterna'),
    candado &&
      h(
        'span',
        { className: 'pd-correa', 'aria-hidden': 'true' },
        h(Candadito, { abierto, tam: 40 }),
      ),
  )
}

// Libro con tapa que se abre y hojas que se pasan
function Libro({ paginas: p, indice: ix, render: r, alCambiar: go, esperar: wt, candado }) {
  const [base, setBase] = useState(ix)
  const [hoja, setHoja] = useState(null)
  const [tapa, setTapa] = useState(() => !sesion.tapaVista)
  const x0 = useRef([0, 0])
  const n = p.length
  const b = Math.max(0, Math.min(base, n - 1))

  useEffect(() => {
    if (hoja) return
    const d = Math.max(0, Math.min(ix, n - 1))
    if (d === b) return
    if (tapa) {
      setBase(d)
      return
    }
    if (d > b) {
      setHoja({ idx: b, dir: 'ad', rapido: d - b > 1 })
      setBase(d)
    } else setHoja({ idx: d, dir: 'at', rapido: b - d > 1 })
  }, [ix, b, hoja, n, tapa])

  const fin = () => {
    hoja && hoja.dir === 'at' && setBase(hoja.idx)
    setHoja(null)
  }
  const abrir = () => {
    sesion.tapaVista = true
    setTapa(false)
  }
  useEffect(() => {
    if (!hoja) return
    const t = setTimeout(fin, hoja.rapido ? 600 : 1000)
    return () => clearTimeout(t)
  }, [hoja])
  useEffect(() => {
    if (!tapa || wt) return
    const t = setTimeout(abrir, 3200)
    return () => clearTimeout(t)
  }, [tapa, wt])

  const pg = p[b]
  const lf = hoja && p[hoja.idx]
  const pausa = tapa && wt ? { animationPlayState: 'paused' } : undefined
  if (!pg) return null
  return h(
    'div',
    {
      className: 'pd-escena',
      onTouchStart: (e) => {
        x0.current = [e.changedTouches[0].clientX, e.changedTouches[0].clientY]
      },
      onTouchEnd: (e) => {
        const dx = e.changedTouches[0].clientX - x0.current[0]
        const dy = e.changedTouches[0].clientY - x0.current[1]
        !hoja && !tapa && Math.abs(dx) > 60 && Math.abs(dy) < 90 && go(ix + (dx < 0 ? 1 : -1))
      },
    },
    h(
      'div',
      { className: 'pd-libro' + (tapa ? ' abriendo' : ''), style: pausa },
      h('span', { className: 'pd-lomo', 'aria-hidden': 'true' }),
      h(
        'div',
        { className: 'pd-hojas' },
        h('div', { className: 'pd-base', key: 'b' + pg.id }, r(pg, b)),
        !hoja && !tapa && b > 0 && h('button', { type: 'button', className: 'pd-zona izq', 'aria-label': 'Página anterior', tabIndex: -1, onClick: () => go(ix - 1) }),
        !hoja && !tapa && b < n - 1 && h('button', { type: 'button', className: 'pd-zona der', 'aria-label': 'Página siguiente', tabIndex: -1, onClick: () => go(ix + 1) }),
        lf && h('div', { className: `pd-proy ${hoja.dir}${hoja.rapido ? ' rapido' : ''}`, 'aria-hidden': 'true' }),
        lf &&
          h(
            'div',
            {
              className: `pd-hoja ${hoja.dir}${hoja.rapido ? ' rapido' : ''}`,
              key: 'h' + hoja.idx + hoja.dir,
              'aria-hidden': 'true',
              inert: true,
              onAnimationEnd: (e) => {
                e.target === e.currentTarget && fin()
              },
            },
            h('div', { className: 'pd-cara pd-frente' }, r(lf, hoja.idx), h('span', { className: 'pd-brillo' })),
            h('div', { className: 'pd-cara pd-dorso' }),
          ),
      ),
      tapa &&
        h(
          'div',
          {
            className: 'pd-tapa',
            style: pausa,
            'aria-hidden': 'true',
            onClick: abrir,
            onAnimationEnd: (e) => {
              e.target === e.currentTarget && abrir()
            },
          },
          h('div', { className: 'pd-cara pd-tapa-frente' }, h(Portada, { candado, abierto: true })),
          h('div', { className: 'pd-cara pd-tapa-dorso' }),
        ),
    ),
  )
}

function LibroVacio({ candado }) {
  return h(
    'div',
    { className: 'pd-escena aparece' },
    h(
      'div',
      { className: 'pd-libro pd-cerrado' },
      h('span', { className: 'pd-lomo', 'aria-hidden': 'true' }),
      h(
        'div',
        { className: 'pd-tapa-frente' },
        h(Portada, { candado }),
        h('p', { className: 'pd-tapa-vacio' }, 'Tu diario está vacío. Aquí vas a guardar tus días, página por página.'),
      ),
    ),
  )
}

// Una página del diario
function Pagina({ p, foto, numero, alEditar, alBorrar, alFav, alZoom }) {
  const a = animoDe(p.animo)
  const texto = (p.texto || '').trim()
  const pal = texto ? texto.split(/\s+/).length : 0
  const titulo = (p.titulo || '').trim() || 'Mi día'
  const largo = texto.length > 420 || texto.split('\n').length > 11
  const [todo, setTodo] = useState(false)
  return h(
    'article',
    { className: 'pd-pag' },
    h('span', { className: 'pd-cinta', style: { background: a ? a.c : '#e8788f' }, 'aria-hidden': 'true' }),
    h('header', { className: 'pd-cab' }, h('p', { className: 'pd-fecha' }, larga(p.fecha))),
    h('h3', { className: 'pd-titulo' }, titulo),
    a &&
      h(
        'div',
        { className: 'pd-fila' },
        h('span', { className: 'pd-animo', style: { background: a.c + '26', borderColor: a.c } }, h('span', { className: 'pd-animo-e', 'aria-hidden': 'true' }, a.e), 'Hoy estuve ', a.n.toLowerCase()),
      ),
    p.tieneFoto &&
      h(
        'figure',
        {
          className: 'pd-foto',
          role: foto ? 'button' : undefined,
          tabIndex: foto ? 0 : undefined,
          'aria-label': foto ? 'Foto de este día, toca para ampliar' : 'Foto de este día',
          onClick: () => foto && alZoom(foto),
          onKeyDown: (q) => {
            foto && (q.key === 'Enter' || q.key === ' ') && alZoom(foto)
          },
        },
        h('span', { className: 'pd-foto-cinta', 'aria-hidden': 'true' }),
        foto ? h('img', { src: foto, alt: 'Foto del día' }) : h('div', { className: 'pd-foto-carga', role: 'status' }, 'Cargando foto…'),
      ),
    h('div', { className: 'pd-renglones' + (largo && !todo ? ' corto' : '') }, texto),
    largo && h('button', { type: 'button', className: 'pd-mas', 'aria-expanded': todo, onClick: () => setTodo(!todo) }, todo ? 'Ver menos ▴' : 'Seguir leyendo ▾'),
    h('p', { className: 'pd-pie' }, `— ${numero} —`, pal > 0 && h('small', null, ` · ${plural(pal, 'palabra', 'palabras')}`)),
    h(
      'div',
      { className: 'pd-acciones' },
      h('button', { type: 'button', className: 'fav' + (p.fav ? ' on' : ''), 'aria-pressed': !!p.fav, onClick: alFav }, p.fav ? '💗 Favorita' : '🤍 Favorita'),
      h('button', { type: 'button', onClick: alEditar }, '✏️ Editar'),
      h('button', { type: 'button', className: 'borrar', onClick: alBorrar }, 'Borrar'),
    ),
  )
}

/* ───────────── Formulario de página ───────────── */
function Formulario({ form, setForm, foto, setFoto, editId, hoyIso, alGuardar, alCancelar, error, recuperado, cargandoFoto }) {
  const ta = useRef(null)
  const [errFoto, setErrFoto] = useState('')
  useEffect(() => {
    const t = ta.current
    if (t) {
      t.style.height = 'auto'
      t.style.height = Math.max(t.scrollHeight, 208) + 'px'
    }
  }, [form.texto])
  const palabras = form.texto.trim() ? form.texto.trim().split(/\s+/).length : 0
  async function elegirFoto(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setErrFoto('')
    try {
      setFoto(await redimensionaFoto(f, 1100))
    } catch {
      setErrFoto('No se pudo leer esa foto. Prueba con otra (mejor JPG o PNG).')
    }
  }
  return h(
    'form',
    {
      className: 'pd-form aparece',
      onSubmit: (e) => {
        e.preventDefault()
        alGuardar()
      },
    },
    h(
      'div',
      { className: 'pd-form-cab' },
      h('span', { className: 'pd-form-sello' }, editId != null ? 'Editar página' : 'Nueva página'),
      h('input', { type: 'date', required: true, className: 'pd-form-fecha', 'aria-label': 'Fecha', max: hoyIso, value: form.fecha, onChange: (e) => setForm({ ...form, fecha: e.target.value }) }),
    ),
    recuperado && h('p', { className: 'pd-borrador', role: 'status' }, '✨ Recuperé lo que estabas escribiendo.'),
    h(
      'div',
      { className: 'pd-bloque' },
      h('p', { className: 'pd-etq' }, '¿Cómo estuvo tu día?'),
      h(
        'div',
        { className: 'pd-animos', role: 'radiogroup', 'aria-label': 'Cómo estuvo tu día' },
        ANIMOS.map((a) =>
          h(
            'button',
            {
              key: a.id,
              type: 'button',
              role: 'radio',
              'aria-checked': form.animo === a.id,
              className: 'pd-animo-op' + (form.animo === a.id ? ' on' : ''),
              style: { '--c': a.c },
              onClick: () => setForm({ ...form, animo: form.animo === a.id ? '' : a.id }),
            },
            h('span', { className: 'pd-animo-op-e', 'aria-hidden': 'true' }, a.e),
            h('span', null, a.n),
          ),
        ),
      ),
    ),
    h('textarea', {
      className: 'pd-form-titulo',
      rows: 1,
      maxLength: 80,
      enterKeyHint: 'next',
      placeholder: 'Título de la página…',
      'aria-label': 'Título',
      value: form.titulo,
      ref: (q) => {
        if (q) {
          q.style.height = 'auto'
          q.style.height = q.scrollHeight + 'px'
        }
      },
      onKeyDown: (e) => {
        e.key === 'Enter' && e.preventDefault()
      },
      onChange: (e) => setForm({ ...form, titulo: e.target.value.replace(/\n/g, ' ') }),
    }),
    h(
      'div',
      { className: 'pd-ideas', 'aria-label': 'Ideas para empezar a escribir' },
      IDEAS.map((k) =>
        h(
          'button',
          {
            key: k,
            type: 'button',
            onClick: () => setForm({ ...form, texto: (form.texto && !/\s$/.test(form.texto) ? form.texto + '\n' : form.texto) + k + ' ' }),
          },
          '💡 ' + k,
        ),
      ),
    ),
    h('textarea', { ref: ta, className: 'pd-form-texto', rows: 9, placeholder: 'Querido diario…', 'aria-label': 'Escribe tu página', value: form.texto, onChange: (e) => setForm({ ...form, texto: e.target.value }) }),
    h('p', { className: 'pd-cuenta' }, palabras ? plural(palabras, 'palabra', 'palabras') : ''),
    h(
      'div',
      { className: 'pd-bloque' },
      h('p', { className: 'pd-etq' }, 'Foto del día'),
      cargandoFoto
        ? h('p', { className: 'pd-subir', role: 'status' }, 'Cargando tu foto…')
        : foto
        ? h('figure', { className: 'pd-form-foto' }, h('img', { src: foto, alt: 'Foto elegida' }), h('button', { type: 'button', 'aria-label': 'Quitar foto', onClick: () => setFoto(null) }, '✕'))
        : h('label', { className: 'pd-subir' }, '📷 Agregar una foto', h('input', { type: 'file', accept: 'image/*', hidden: true, onChange: elegirFoto })),
      errFoto && h('p', { className: 'pd-error', role: 'alert' }, errFoto),
    ),
    error && h('p', { className: 'pd-error', role: 'alert' }, error),
    h('button', { className: 'pd-btn' }, editId != null ? 'Guardar cambios' : 'Guardar en mi diario'),
    h('button', { type: 'button', className: 'pd-btn-suave', onClick: alCancelar }, 'Cancelar'),
  )
}

/* ───────────── Vista de ánimo ───────────── */
function VistaAnimo({ pags, hoyIso, alAbrir, alEscribir }) {
  const [mes, setMes] = useState(() => hoyIso.slice(0, 7))
  const primero = fechaDe(mes + '-01')
  const cuantos = new Date(primero.getFullYear(), primero.getMonth() + 1, 0).getDate()
  const huecos = (primero.getDay() + 6) % 7 // la semana empieza en lunes
  const mover = (n) => setMes(iso(new Date(primero.getFullYear(), primero.getMonth() + n, 1)).slice(0, 7))
  const nombreMes = cap(primero.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }))
  const porDia = {}
  pags.forEach((p) => {
    porDia[p.fecha] = p // queda la página más reciente del día
  })
  const cuenta = {}
  pags.forEach((p) => {
    if (p.animo && p.fecha.startsWith(mes)) cuenta[p.animo] = (cuenta[p.animo] || 0) + 1
  })
  const total = Object.values(cuenta).reduce((a, b) => a + b, 0)
  const orden = ANIMOS.filter((a) => cuenta[a.id]).sort((a, b) => cuenta[b.id] - cuenta[a.id])
  const max = orden.length ? cuenta[orden[0].id] : 1
  return h(
    'section',
    { className: 'pd-animo-vista aparece' },
    h(
      'div',
      { className: 'pd-mes-cab' },
      h('button', { type: 'button', className: 'pd-flecha', 'aria-label': 'Mes anterior', onClick: () => mover(-1) }, '‹'),
      h('h3', { className: 'pd-vista-tit' }, nombreMes),
      h('button', { type: 'button', className: 'pd-flecha', 'aria-label': 'Mes siguiente', disabled: mes >= hoyIso.slice(0, 7), onClick: () => mover(1) }, '›'),
    ),
    h(
      'div',
      { className: 'pd-cal' },
      ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => h('small', { key: 'n' + i, 'aria-hidden': 'true' }, d)),
      Array.from({ length: huecos }, (_, i) => h('span', { key: 'h' + i })),
      Array.from({ length: cuantos }, (_, i) => {
        const d = `${mes}-${pad(i + 1)}`
        const p = porDia[d]
        const a = animoDe(p?.animo)
        return h(
          'button',
          {
            key: d,
            type: 'button',
            disabled: d > hoyIso,
            className: 'pd-dia' + (p ? ' con' : '') + (d === hoyIso ? ' hoy' : ''),
            style: a ? { '--c': a.c } : undefined,
            'aria-label': `${corta(d)}: ${p ? 'abrir página' : 'escribir'}`,
            onClick: () => (p ? alAbrir(p) : alEscribir(d)),
          },
          h('small', null, i + 1),
          h('span', { 'aria-hidden': 'true' }, p ? (a ? a.e : '📝') : ''),
        )
      }),
    ),
    h('p', { className: 'pd-nada' }, 'Toca un día para leerlo o para escribir en él.'),
    h('h3', { className: 'pd-vista-tit' }, 'Cómo me he sentido en el mes'),
    total === 0
      ? h('p', { className: 'pd-vacio' }, 'En este mes no hay emojis guardados todavía.')
      : h(
          'div',
          { className: 'pd-barras' },
          h('p', { className: 'pd-top' }, 'Lo que más sentiste: ', h('b', null, orden[0].e + ' ' + orden[0].n)),
          orden.map((a) =>
            h(
              'div',
              { key: a.id, className: 'pd-barra-fila' },
              h('span', { className: 'pd-barra-e', 'aria-hidden': 'true' }, a.e),
              h('span', { className: 'pd-barra-n' }, a.n),
              h('span', { className: 'pd-barra' }, h('span', { style: { width: (cuenta[a.id] / max) * 100 + '%', background: a.c } })),
              h('b', { className: 'pd-barra-v' }, cuenta[a.id]),
            ),
          ),
        ),
  )
}

/* ───────────── Campo de contraseña con ojito ───────────── */
function CampoClave({ etiqueta, valor, alCambiar, autoFocus, autoComplete, placeholder }) {
  const [ver, setVer] = useState(false)
  return h(
    'label',
    { className: 'pd-campo' },
    h('span', { className: 'pd-etq' }, etiqueta),
    h(
      'span',
      { className: 'pd-campo-fila' },
      h('input', {
        type: ver ? 'text' : 'password',
        value: valor,
        autoFocus,
        autoComplete: autoComplete || 'off',
        autoCapitalize: 'off',
        autoCorrect: 'off',
        spellCheck: false,
        placeholder,
        onChange: (e) => alCambiar(e.target.value),
      }),
      h('button', { type: 'button', className: 'pd-ojo', 'aria-label': ver ? 'Ocultar contraseña' : 'Mostrar contraseña', onClick: () => setVer(!ver) }, ver ? '🙈' : '👁️'),
    ),
  )
}

/* ───────────── Ajustes de candado ───────────── */
function Seguridad({ clave, alCerrar, alNuevaClave, alQuitar, alBloquear }) {
  const [modo, setModo] = useState(clave ? 'menu' : 'poner')
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [rep, setRep] = useState('')
  const [pista, setPista] = useState(clave?.pista || '')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function guardar(e) {
    e.preventDefault()
    setError('')
    if (modo === 'cambiar' || modo === 'quitar') {
      if (!(await comprobar(actual, clave))) return setError('La contraseña actual no es correcta.')
    }
    if (modo === 'quitar') {
      alQuitar()
      return
    }
    if (nueva.length < 4) return setError('Usa al menos 4 caracteres.')
    if (nueva !== rep) return setError('Las dos contraseñas no coinciden.')
    setOcupado(true)
    try {
      alNuevaClave(await crearClave(nueva, pista))
    } catch {
      setError('No se pudo guardar el candado. Inténtalo de nuevo.')
      setOcupado(false)
    }
  }
  const titulos = { menu: 'Candado del diario', poner: 'Ponle candado a tu diario', cambiar: 'Cambiar contraseña', quitar: 'Quitar el candado' }
  return h(
    Capa,
    { clase: 'pd pd-modal', etiqueta: titulos[modo], alCerrar },
    h(
      'div',
      { className: 'pd-modal-caja aparece' },
      h('button', { type: 'button', className: 'pd-modal-x', 'aria-label': 'Cerrar', onClick: alCerrar }, '✕'),
      h('div', { className: 'pd-modal-cand' }, h(Candadito, { abierto: modo === 'quitar', tam: 52 })),
      h('h2', { className: 'pd-modal-tit' }, titulos[modo]),
      modo === 'menu'
        ? h(
            'div',
            { className: 'pd-menu' },
            h('p', { className: 'pd-modal-txt' }, 'Tu diario tiene candado: al abrir la app o volver después de un rato, se pide la contraseña.'),
            h('button', { type: 'button', className: 'pd-btn', onClick: alBloquear }, '🔒 Bloquear ahora'),
            h('button', { type: 'button', className: 'pd-btn-suave', onClick: () => setModo('cambiar') }, 'Cambiar contraseña'),
            h('button', { type: 'button', className: 'pd-btn-suave', onClick: () => setModo('quitar') }, 'Quitar el candado'),
          )
        : h(
            'form',
            { className: 'pd-modal-form', onSubmit: guardar },
            modo === 'poner' && h('p', { className: 'pd-modal-txt' }, 'Elige una contraseña que recuerdes. Solo tú podrás abrir tu diario.'),
            (modo === 'cambiar' || modo === 'quitar') && h(CampoClave, { etiqueta: 'Contraseña actual', valor: actual, alCambiar: setActual, autoFocus: true, autoComplete: 'current-password' }),
            modo !== 'quitar' && h(CampoClave, { etiqueta: modo === 'cambiar' ? 'Contraseña nueva' : 'Contraseña', valor: nueva, alCambiar: setNueva, autoFocus: modo === 'poner', autoComplete: 'new-password', placeholder: 'Mínimo 4 caracteres' }),
            modo !== 'quitar' && h(CampoClave, { etiqueta: 'Repite la contraseña', valor: rep, alCambiar: setRep, autoComplete: 'new-password' }),
            modo !== 'quitar' &&
              h(
                'label',
                { className: 'pd-campo' },
                h('span', { className: 'pd-etq' }, 'Pista (opcional)'),
                h('span', { className: 'pd-campo-fila' }, h('input', { type: 'text', value: pista, maxLength: 60, placeholder: 'Algo que te haga recordarla', onChange: (e) => setPista(e.target.value) })),
              ),
            modo === 'poner' && h('p', { className: 'pd-nota' }, 'Ojo: si la olvidas, la única forma de volver a entrar es borrar el diario. La pista te puede ayudar.'),
            modo === 'quitar' && h('p', { className: 'pd-modal-txt' }, 'Tu diario quedará sin contraseña y cualquiera que tenga tu teléfono podrá abrirlo.'),
            error && h('p', { className: 'pd-error', role: 'alert' }, error),
            h('button', { className: 'pd-btn', disabled: ocupado }, ocupado ? 'Guardando…' : modo === 'quitar' ? 'Quitar candado' : modo === 'cambiar' ? 'Guardar contraseña nueva' : 'Poner candado 🔒'),
            clave && h('button', { type: 'button', className: 'pd-btn-suave', onClick: () => (setModo('menu'), setError(''), setActual(''), setNueva(''), setRep('')) }, 'Volver'),
          ),
    ),
  )
}

/* ───────────── Pantalla de candado ───────────── */
function Candado({ clave, alAbrir, alBorrarTodo }) {
  const [txt, setTxt] = useState('')
  const [error, setError] = useState('')
  const [abriendo, setAbriendo] = useState(false)
  const [espera, setEspera] = useState(() => Math.max(0, Math.ceil((sesion.espera - Date.now()) / 1000) || 0))
  const [olvido, setOlvido] = useState(false)
  const [confirma, setConfirma] = useState('')
  const fallos = useRef(sesion.fallos)
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])
  useEffect(() => {
    if (espera <= 0) return
    const i = setTimeout(() => setEspera(espera - 1), 1000)
    return () => clearTimeout(i)
  }, [espera])

  async function entrar(e) {
    e.preventDefault()
    if (abriendo || espera > 0 || !txt) return
    if (await comprobar(txt, clave)) {
      setError('')
      sesion.fallos = sesion.espera = 0
      setAbriendo(true)
      t.current = setTimeout(alAbrir, 750)
    } else {
      sesion.fallos = ++fallos.current
      setTxt('')
      const f = fallos.current
      if (f >= 3) {
        const s = Math.min(60, 5 * (f - 2))
        setEspera(s)
        sesion.espera = Date.now() + s * 1000
        setError(`Contraseña incorrecta. Espera ${s} segundos para volver a intentar.`)
      } else setError('Esa no es la contraseña. Inténtalo otra vez.')
    }
  }
  return h(
    'div',
    { className: 'pd pd-bloqueo aparece' },
    h(
      'div',
      { className: 'pd-escena' },
      h(
        'div',
        { className: 'pd-libro pd-cerrado' + (abriendo ? ' pd-desbloqueado' : '') },
        h('span', { className: 'pd-lomo', 'aria-hidden': 'true' }),
        h('div', { className: 'pd-tapa-frente' }, h(Portada, { candado: true, abierto: abriendo })),
      ),
    ),
    h(
      'form',
      { className: 'pd-bloqueo-form', onSubmit: entrar },
      h('h2', { className: 'pd-bloqueo-tit' }, 'Tu diario tiene candado'),
      h('p', { className: 'pd-bloqueo-sub' }, 'Escribe tu contraseña para abrirlo.'),
      h(CampoClave, { etiqueta: 'Contraseña', valor: txt, alCambiar: setTxt, autoFocus: true, autoComplete: 'current-password' }),
      error && h('p', { className: 'pd-error' + (espera ? '' : ' tiembla'), role: 'alert', key: error + fallos.current }, error),
      h('button', { className: 'pd-btn', disabled: abriendo || espera > 0 || !txt }, abriendo ? 'Abriendo…' : espera > 0 ? `Espera ${espera} s` : 'Abrir mi diario'),
      !olvido && h('button', { type: 'button', className: 'pd-enlace', onClick: () => setOlvido(true) }, '¿Olvidaste tu contraseña?'),
    ),
    olvido &&
      h(
        'div',
        { className: 'pd-olvido aparece' },
        clave.pista ? h('p', null, '💡 Tu pista: ', h('b', null, clave.pista)) : h('p', null, 'No dejaste ninguna pista.'),
        h('p', { className: 'pd-nota' }, 'Si no la recuerdas, la única salida es borrar el diario (páginas y fotos) y empezar uno nuevo. Esto no se puede deshacer.'),
        h('label', { className: 'pd-campo' }, h('span', { className: 'pd-etq' }, 'Para confirmar, escribe BORRAR'), h('span', { className: 'pd-campo-fila' }, h('input', { type: 'text', value: confirma, autoCapitalize: 'characters', onChange: (e) => setConfirma(e.target.value) }))),
        h('button', { type: 'button', className: 'pd-btn-peligro', disabled: confirma.trim().toUpperCase() !== 'BORRAR', onClick: alBorrarTodo }, 'Borrar mi diario y empezar de nuevo'),
      ),
  )
}

/* ───────────── Contenido del diario (ya desbloqueado) ───────────── */
const formVacio = (fecha) => ({ fecha, animo: '', titulo: '', texto: '' })

function Contenido({ hoy, clave, alAjustes }) {
  const hoyIso = iso(hoy)
  const [pags, setPags] = useState(cargarPaginas)
  const [fotos, setFotos] = useState({})
  const [vista, setVista] = useState('libro')
  const [filtro, setFiltro] = useState('todas')
  const [q, setQ] = useState('')
  const [pos, setPos] = useState(null)
  const [editando, setEditando] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(() => formVacio(hoyIso))
  const [foto, setFoto] = useState(null)
  const [aviso, setAviso] = useState('')
  const [error, setError] = useState('')
  const [celebra, setCelebra] = useState(null)
  const [zoom, setZoom] = useState(null)
  const [album, setAlbum] = useState(null)
  const [recuperado, setRecuperado] = useState(false)
  const arriba = useRef(null)
  const [pregunta, setPregunta] = useState(null)
  const [cargandoFoto, setCargandoFoto] = useState(false)
  const fotoTocada = useRef(false)
  const guardando = useRef(false)
  const original = useRef('')
  const edicion = useRef(0)

  const guardarPags = (n) => {
    const o = ordenar(n)
    setPags(o)
    if (!ls.set(K_PAG, o)) setError('No se pudo guardar: el teléfono no tiene espacio. Libera espacio e inténtalo de nuevo.')
    return o
  }

  const P = filtro === 'todas' ? pags : pags.filter((p) => (filtro === 'fav' ? p.fav : p.tieneFoto))
  const F = Math.max(0, Math.min(pos ?? P.length - 1, P.length - 1))
  const I = P[F]
  const total = pags.length
  const favs = pags.filter((p) => p.fav).length
  const conFoto = pags.filter((p) => p.tieneFoto).reverse()
  const dias = racha(pags, hoyIso)

  // Cargar la foto de la página actual y precargar las vecinas
  useEffect(() => {
    let vivo = true
    ;[I, P[F + 1], P[F - 1]].forEach((p) => {
      if (!p || !p.tieneFoto || fotos[p.id]) return
      fGet(p.id)
        .then((f) => vivo && f && setFotos((o) => ({ ...o, [p.id]: f })))
        .catch(() => {})
    })
    return () => {
      vivo = false
    }
  }, [I?.id, P[F + 1]?.id, P[F - 1]?.id])

  // Álbum: cargar todas las fotos al abrirlo
  useEffect(() => {
    if (vista !== 'album') return
    let vivo = true
    fAll()
      .then((a) => vivo && setAlbum(Object.fromEntries(a.map((x) => [x.id, x.foto]))))
      .catch(() => vivo && setAlbum({}))
    return () => {
      vivo = false
    }
  }, [vista, total])

  // Borrador automático de una página nueva
  useEffect(() => {
    if (!editando || editId != null) return
    if (form.titulo.trim() || form.texto.trim()) ls.set(K_BORR, { fecha: form.fecha, animo: form.animo, titulo: form.titulo, texto: form.texto })
    else ls.del(K_BORR)
  }, [form, editando, editId])

  // Teclas ← →
  useEffect(() => {
    const k = (ev) => {
      if (editando || vista !== 'libro' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return
      ev.key === 'ArrowRight' ? ir(F + 1) : ev.key === 'ArrowLeft' && ir(F - 1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [F, editando, vista, P.length])

  // Centrar el punto actual
  useEffect(() => {
    const a = document.querySelector('.pd-punto.actual')
    const c = a?.parentElement
    c && (c.scrollLeft += a.getBoundingClientRect().left - c.getBoundingClientRect().left - c.clientWidth / 2 + a.offsetWidth / 2)
  }, [F, filtro, vista, editando])

  const ir = (i) => {
    if (i < 0 || i > P.length - 1 || i === F) return
    setAviso('')
    setPos(i)
  }
  const irAlInicio = () => setTimeout(() => arriba.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)

  function nueva(extra = {}) {
    const b = ls.get(K_BORR, null)
    const hayBorrador = b && ((b.titulo || '').trim() || (b.texto || '').trim())
    const base = hayBorrador ? { fecha: typeof b.fecha === 'string' && b.fecha <= hoyIso ? b.fecha : hoyIso, animo: b.animo || '', titulo: b.titulo || '', texto: b.texto || '' } : formVacio(hoyIso)
    setForm({ ...base, ...extra })
    edicion.current++
    fotoTocada.current = false
    setCargandoFoto(false)
    setRecuperado(!!hayBorrador)
    setFoto(null)
    setEditId(null)
    setError('')
    setAviso('')
    setFiltro('todas')
    setVista('libro')
    setEditando(true)
    irAlInicio()
  }
  function editar(p) {
    const f = { fecha: p.fecha, animo: p.animo || '', titulo: p.titulo || '', texto: p.texto || '' }
    original.current = JSON.stringify(f)
    setForm(f)
    setRecuperado(false)
    fotoTocada.current = false
    const turno = ++edicion.current
    setFoto(fotos[p.id] ?? null)
    const falta = !!p.tieneFoto && !fotos[p.id]
    setCargandoFoto(falta)
    if (falta)
      fGet(p.id)
        .catch(() => null)
        .then((img) => {
          if (turno !== edicion.current) return
          if (img) setFoto(img)
          setCargandoFoto(false)
        })
    setEditId(p.id)
    setError('')
    setAviso('')
    setEditando(true)
    irAlInicio()
  }
  function cerrarForm() {
    if (editId == null) ls.del(K_BORR)
    edicion.current++
    setPregunta(null)
    setError('')
    setEditando(false)
    setEditId(null)
  }
  function cancelar() {
    const cambios = editId == null ? form.titulo.trim() || form.texto.trim() || foto : fotoTocada.current || JSON.stringify(form) !== original.current
    if (!cambios) return cerrarForm()
    setPregunta({
      titulo: '¿Descartar lo escrito?',
      texto: editId == null ? 'Esta página no se ha guardado.' : 'Los cambios de esta página se van a perder.',
      si: 'Sí, descartar',
      no: 'Seguir escribiendo',
      alSi: cerrarForm,
    })
  }
  const cambiarFoto = (f) => {
    fotoTocada.current = true
    setFoto(f)
  }
  function abrirPagina(p) {
    setFiltro('todas')
    setQ('')
    setAviso('')
    setPos(pags.findIndex((x) => x.id === p.id))
    setVista('libro')
    irAlInicio()
  }

  async function guardar() {
    if (guardando.current) return
    if (cargandoFoto) return setError('Espera un momento, la foto todavía está cargando.')
    if (!form.fecha || form.fecha > hoyIso) return setError('Elige una fecha que no sea del futuro.')
    const previa = editId != null ? pags.find((p) => p.id === editId) : null
    // Si la foto no se tocó, la página conserva la que tenía
    const conImagen = previa && !fotoTocada.current ? !!previa.tieneFoto : !!foto
    if (!form.titulo.trim() && !form.texto.trim() && !conImagen) {
      setError('Escribe algo, aunque sea una línea, o agrega una foto.')
      return
    }
    setError('')
    guardando.current = true
    const pag = { ...(previa || {}), id: previa ? previa.id : Date.now(), fecha: form.fecha, animo: form.animo, titulo: form.titulo.trim(), texto: form.texto.trim(), tieneFoto: conImagen }
    try {
      if (foto) await fPut(pag.id, foto)
      else if (!conImagen && previa?.tieneFoto) await fDel(pag.id)
    } catch {
      pag.tieneFoto = false
      setError('No se pudo guardar la foto, pero la página sí quedó.')
    }
    setFotos((o) => {
      const n = { ...o }
      foto && pag.tieneFoto ? (n[pag.id] = foto) : !pag.tieneFoto && delete n[pag.id]
      return n
    })
    const sig = guardarPags(previa ? pags.map((p) => (p.id === previa.id ? pag : p)) : [...pags, pag])
    ls.del(K_BORR)
    guardando.current = false
    edicion.current++
    setAlbum(null)
    setQ('')
    setEditando(false)
    setEditId(null)
    setFiltro('todas')
    setVista('libro')
    setPos(sig.findIndex((p) => p.id === pag.id))
    if (previa) {
      setAviso('Página actualizada ♡')
    } else {
      const a = animoDe(pag.animo)
      setCelebra({ e: a ? a.e : '📔', msg: ['Otra página para tu historia ♡', 'Lo que escribes hoy lo vas a querer leer algún día ♡', 'Gracias por contarte tu día ♡'][Date.now() % 3] })
      confeti(innerWidth / 2, innerHeight / 3, 26)
    }
  }

  function borrar(p, i) {
    setPregunta({
      titulo: '¿Borrar esta página?',
      texto: `«${p.titulo || 'Mi día'}», del ${corta(p.fecha)}. No se puede deshacer.`,
      si: 'Sí, borrar',
      no: 'No, conservarla',
      alSi: () => borrarYa(p, i),
    })
  }
  function borrarYa(p, i) {
    setPregunta(null)
    p.tieneFoto && fDel(p.id).catch(() => {})
    guardarPags(pags.filter((x) => x.id !== p.id))
    setAviso('Página borrada')
    setPos(Math.max(0, i - 1))
  }
  const alternarFav = (p) => guardarPags(pags.map((x) => (x.id === p.id ? { ...x, fav: !x.fav } : x)))

  const qq = sinTildes(q.trim())
  const res =
    qq.length > 1
      ? P.map((e, k) => ({ e, k }))
          .filter(({ e }) => sinTildes([e.titulo, e.texto].join(' ')).includes(qq))
          .reverse()
          .slice(0, 8)
      : []

  const frase =
    total === 0
      ? 'Aquí cabe todo lo que sientes. Escribe tu primera página cuando quieras.'
      : dias > 1
        ? `Llevas ${plural(dias, 'día', 'días')} seguidos escribiendo. Y si un día no escribes, aquí no pasa nada.`
        : 'Este espacio es solo tuyo. Vuelve cuando quieras: aquí sigue todo.'

  return h(
    'div',
    { className: 'pd' },
    h(
      'section',
      { className: 'pd-hero aparece' },
      h('button', { type: 'button', className: 'pd-hero-candado', onClick: alAjustes, 'aria-label': clave ? 'Candado del diario' : 'Ponerle candado al diario' }, clave ? '🔒 Con candado' : '🔓 Ponerle candado'),
      h('span', { className: 'pd-hero-emblema', 'aria-hidden': 'true' }, '📔'),
      h('h2', { className: 'pd-hero-titulo' }, 'Mi diario'),
      h('p', { className: 'pd-hero-sub' }, frase),
      h(
        'div',
        { className: 'pd-stats' },
        h('button', { type: 'button', onClick: () => (setVista('libro'), setFiltro('todas')) }, h('b', null, total), h('span', null, total === 1 ? 'página' : 'páginas')),
        h('button', { type: 'button', onClick: () => setVista('animo') }, h('b', null, dias), h('span', null, dias === 1 ? 'día seguido' : 'días seguidos')),
        h('button', { type: 'button', onClick: () => (setVista('libro'), setFiltro('fav'), setPos(null)) }, h('b', null, favs), h('span', null, favs === 1 ? 'favorita' : 'favoritas')),
      ),
    ),
    h('div', { ref: arriba }),
    !editando &&
      !pags.some((p) => p.fecha === hoyIso) &&
      h(
        'section',
        { className: 'pd-hoy aparece' },
        h('p', null, '¿Cómo estás hoy? Toca uno y empieza tu página'),
        h(
          'div',
          null,
          ANIMOS.map((a) => h('button', { key: a.id, type: 'button', 'aria-label': a.n, title: a.n, onClick: () => nueva({ animo: a.id, fecha: hoyIso }) }, a.e)),
        ),
      ),
    editando
      ? h(Formulario, { form, setForm, foto, setFoto: cambiarFoto, editId, hoyIso, alGuardar: guardar, alCancelar: cancelar, error, recuperado, cargandoFoto })
      : h(
          'section',
          { className: 'pd-seccion' },
          h(
            'div',
            { className: 'pd-toggle', role: 'group', 'aria-label': 'Vista del diario' },
            [
              ['libro', '📖 Libro'],
              ['album', `🖼️ Álbum${conFoto.length ? ` (${conFoto.length})` : ''}`],
              ['animo', '🌈 Ánimo'],
            ].map(([k, nm]) => h('button', { key: k, type: 'button', 'aria-pressed': vista === k, className: 'pd-tg' + (vista === k ? ' on' : ''), onClick: () => (setVista(k), setAviso('')) }, nm)),
          ),
          vista === 'animo' && h(VistaAnimo, { pags, hoyIso, alAbrir: abrirPagina, alEscribir: (fecha) => nueva({ fecha }) }),
          vista === 'album' &&
            h(
              'div',
              { className: 'pd-album aparece' },
              conFoto.length === 0
                ? h('p', { className: 'pd-vacio', style: { gridColumn: '1/-1' } }, 'Aún no hay fotos. Cuando escribas una página, toca “📷 Agregar una foto” y aparecerá aquí.')
                : conFoto.map((x, k) => {
                    const u = (album && album[x.id]) || fotos[x.id]
                    const a = animoDe(x.animo)
                    return h(
                      'button',
                      {
                        key: x.id,
                        type: 'button',
                        className: 'pd-album-foto',
                        style: { '--r': ((k % 5) - 2) * 0.9 + 'deg' },
                        'aria-label': 'Abrir la página del ' + corta(x.fecha),
                        onClick: () => abrirPagina(x),
                      },
                      u ? h('img', { src: u, alt: '', loading: 'lazy' }) : h('span', { className: 'pd-album-carga' }, album === null ? '…' : '📷'),
                      h('span', { className: 'pd-album-pie' }, a ? a.e + ' ' : '', corta(x.fecha)),
                    )
                  }),
            ),
          vista === 'libro' &&
            (total === 0
              ? h(LibroVacio, { candado: !!clave })
              : h(
                  'div',
                  { className: 'pd-seccion' },
                  h(
                    'div',
                    { className: 'pd-filtros', role: 'group', 'aria-label': 'Filtrar páginas' },
                    [
                      ['todas', 'Todas'],
                      ['foto', '📷 Con foto'],
                      ['fav', '💗 Favoritas'],
                    ].map(([k, nm]) => h('button', { key: k, type: 'button', 'aria-pressed': filtro === k, className: 'pd-filtro' + (filtro === k ? ' on' : ''), onClick: () => (setFiltro(k), setPos(null), setAviso('')) }, nm)),
                  ),
                  P.length === 0
                    ? h(
                        R.Fragment,
                        null,
                        h('p', { className: 'pd-vacio aparece' }, filtro === 'fav' ? 'Aún no tienes favoritas. Abre una página y toca 🤍 Favorita.' : 'No hay páginas con foto todavía.'),
                        h('button', { type: 'button', className: 'pd-btn', onClick: () => nueva() }, 'Escribir una página nueva'),
                      )
                    : h(
                        R.Fragment,
                        null,
                        aviso && h('p', { className: 'pd-aviso aparece', role: 'status' }, aviso),
                        error && h('p', { className: 'pd-error', role: 'alert' }, error),
                        h(
                          'div',
                          { className: 'pd-fila-busca' },
                          h('input', { className: 'pd-busca', type: 'search', placeholder: '🔍 Buscar en mi diario…', 'aria-label': 'Buscar en mi diario', value: q, onChange: (e) => setQ(e.target.value) }),
                          P.length > 1 &&
                            h(
                              'label',
                              { className: 'pd-ir', title: 'Ir a una fecha' },
                              h('span', { 'aria-hidden': 'true' }, '📅'),
                              h('input', {
                                type: 'date',
                                'aria-label': 'Ir a una fecha',
                                min: P[0].fecha,
                                max: P[P.length - 1].fecha,
                                onClick: (e) => e.target.showPicker?.(),
                                onChange: (e) => {
                                  const v = e.target.value
                                  v && ir(P.reduce((a, x, k) => (x.fecha <= v ? k : a), 0))
                                  e.target.value = ''
                                },
                              }),
                            ),
                        ),
                        res.length > 0 &&
                          h(
                            'div',
                            { className: 'pd-res aparece' },
                            res.map(({ e, k }) => h('button', { key: e.id, type: 'button', onClick: () => (ir(k), setQ('')) }, (animoDe(e.animo)?.e || '📔') + ' ', e.titulo || 'Mi día', ' · ', corta(e.fecha))),
                          ),
                        qq.length > 1 && res.length === 0 && h('p', { className: 'pd-nada' }, 'No encontré páginas con eso.'),
                        h(
                          'div',
                          { className: 'pd-puntos', role: 'tablist', 'aria-label': 'Páginas del diario' },
                          P.flatMap((e, t) =>
                            [
                              P.length > 6 && (t === 0 || P[t - 1].fecha.slice(0, 7) !== e.fecha.slice(0, 7)) && h('span', { key: 'm' + e.fecha.slice(0, 7), className: 'pd-punto-mes', 'aria-hidden': 'true' }, fechaDe(e.fecha).toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')),
                              h('button', {
                                key: 'p' + e.id,
                                role: 'tab',
                                'aria-selected': t === F,
                                'aria-label': `Página ${t + 1}, ${corta(e.fecha)}`,
                                className: t === F ? 'pd-punto actual' : 'pd-punto',
                                style: { background: animoDe(e.animo)?.c || '#7fc9bd' },
                                onClick: () => ir(t),
                              }),
                            ].filter(Boolean),
                          ),
                        ),
                        h(Libro, {
                          paginas: P,
                          indice: F,
                          esperar: !!celebra,
                          alCambiar: ir,
                          candado: !!clave,
                          render: (p, i) =>
                            h(Pagina, {
                              p,
                              foto: fotos[p.id],
                              numero: pags.findIndex((x) => x.id === p.id) + 1,
                              alEditar: () => editar(p),
                              alZoom: setZoom,
                              alFav: () => alternarFav(p),
                              alBorrar: () => borrar(p, i),
                            }),
                        }),
                        h('p', { className: 'pd-cont' }, 'Página ', F + 1, ' de ', P.length),
                        P.length > 2 &&
                          h(
                            'button',
                            {
                              type: 'button',
                              className: 'pd-btn-suave',
                              onClick: () => {
                                const k = Math.floor(Math.random() * (P.length - 1))
                                ir(k >= F ? k + 1 : k)
                              },
                            },
                            '🎲 Recordar un día al azar',
                          ),
                        h(
                          'div',
                          { className: 'pd-nav' },
                          h('button', { className: 'pd-flecha', disabled: F === 0, onClick: () => ir(F - 1), 'aria-label': 'Página anterior' }, '‹'),
                          h('button', { className: 'pd-btn', style: { flex: 1 }, onClick: () => nueva() }, 'Escribir una página nueva'),
                          h('button', { className: 'pd-flecha', disabled: F === P.length - 1, onClick: () => ir(F + 1), 'aria-label': 'Página siguiente' }, '›'),
                        ),
                      ),
                )),
          (vista === 'album' || vista === 'animo' || total === 0) && h('button', { className: 'pd-btn', onClick: () => nueva() }, total === 0 ? 'Escribir mi primera página' : 'Escribir una página nueva'),
        ),
    zoom &&
      h(
        Capa,
        { clase: 'pd-zoom', etiqueta: 'Foto ampliada', alCerrar: () => setZoom(null) },
        h('img', { src: zoom, alt: 'Foto ampliada', onClick: () => setZoom(null) }),
        h('button', { type: 'button', 'aria-label': 'Cerrar foto', onClick: () => setZoom(null) }, '✕'),
      ),
    pregunta && h(Pregunta, { ...pregunta, alNo: () => setPregunta(null) }),
    celebra &&
      h(
        Capa,
        { clase: 'pd pd-celebra', etiqueta: 'Página guardada', fijo: true, alCerrar: () => setCelebra(null) },
        h(
          'div',
          { className: 'pd-celebra-caja aparece' },
          h('span', { className: 'pd-celebra-e flota', 'aria-hidden': 'true' }, celebra.e),
          h('h2', { className: 'pd-celebra-tit' }, '¡Página guardada!'),
          h('p', null, celebra.msg),
          h('button', { className: 'pd-btn', onClick: () => setCelebra(null) }, 'Ver mi página'),
        ),
      ),
  )
}

/* ───────────── Raíz: candado + contenido ───────────── */
export default function DiarioPersonal({ hoy }) {
  const [clave, setClave] = useState(cargarClave)
  const [abierto, setAbierto] = useState(() => !cargarClave() || sigueAbierta())
  const [ajustes, setAjustes] = useState(false)

  const bloquear = () => {
    bloquearSesion()
    setAjustes(false)
    setAbierto(false)
  }

  // Mantener la sesión "viva" mientras se usa; bloquear si se deja sola un rato
  useEffect(() => {
    if (!clave || !abierto) return
    sesion.abierta = true
    sesion.visto = Date.now()
    const latido = setInterval(() => {
      if (!document.hidden) sesion.visto = Date.now()
    }, 5000)
    const alVer = () => {
      if (document.hidden) {
        sesion.visto = Date.now()
      } else if (!sigueAbierta()) {
        bloquear()
      } else sesion.visto = Date.now()
    }
    document.addEventListener('visibilitychange', alVer)
    return () => {
      clearInterval(latido)
      document.removeEventListener('visibilitychange', alVer)
      sesion.visto = Date.now()
    }
  }, [clave, abierto])

  function nuevaClave(reg) {
    ls.set(K_CLAVE, reg)
    sesion.abierta = true
    sesion.visto = Date.now()
    setClave(reg)
    setAbierto(true)
    setAjustes(false)
  }
  function quitarClave() {
    ls.del(K_CLAVE)
    bloquearSesion()
    setClave(null)
    setAbierto(true)
    setAjustes(false)
  }
  async function borrarTodo() {
    ls.del(K_PAG)
    ls.del(K_BORR)
    ls.del(K_CLAVE)
    try {
      await fClear()
    } catch {}
    bloquearSesion()
    setClave(null)
    setAbierto(true)
  }

  if (clave && !abierto) {
    return h(Candado, {
      clave,
      alAbrir: () => {
        sesion.abierta = true
        sesion.visto = Date.now()
        sesion.tapaVista = false
        setAbierto(true)
      },
      alBorrarTodo: borrarTodo,
    })
  }
  return h(
    R.Fragment,
    null,
    h(Contenido, { hoy, clave, alAjustes: () => setAjustes(true) }),
    ajustes && h(Seguridad, { clave, alCerrar: () => setAjustes(false), alNuevaClave: nuevaClave, alQuitar: quitarClave, alBloquear: bloquear }),
  )
}
