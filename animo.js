// Celebración (Feliz) y muñeco antiestrés (Enojada y Estresada).
import { x as getReact } from './index-voley5.js'

const R = getReact()
const h = R.createElement
const { useState, useRef, useEffect } = R
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Lanza emojis desde un punto y los borra al terminar.
function chispas(x, y, iconos, n, alcance) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span')
    s.className = 'chispa-animo'
    s.textContent = iconos[i % iconos.length]
    s.setAttribute('aria-hidden', 'true')
    s.style.cssText = `position:fixed;left:${x}px;top:${y}px;font-size:${18 + Math.random() * 18}px;pointer-events:none;z-index:9999`
    document.body.appendChild(s)
    const dx = (Math.random() - 0.5) * alcance * 2
    const dy = -Math.random() * alcance - 40
    const a = s.animate(
      quieto()
        ? [{ transform: `translate(${dx / 2}px, ${dy / 2}px)`, opacity: 1 }, { transform: `translate(${dx / 2}px, ${dy / 2}px)`, opacity: 0 }]
        : [
            { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${dx}deg) scale(1.2)`, opacity: 1, offset: 0.45 },
            { transform: `translate(${dx * 1.3}px, ${dy + alcance * 1.4}px) rotate(${dx * 2}deg)`, opacity: 0 },
          ],
      { duration: 1400 + Math.random() * 900, easing: 'ease-out' })
    a.onfinish = () => s.remove()
  }
}
const vibrar = (ms) => navigator.vibrate?.(ms)

export function Celebra() {
  const [veces, setVeces] = useState(0)
  const carita = useRef(null)
  const celebrar = () => {
    setVeces(veces + 1)
    vibrar([60, 40, 60, 40, 120])
    for (let i = 0; i < 4; i++)
      setTimeout(() => chispas(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.35 + Math.random() * 0.3), ['🎉', '✨', '💜', '🎊', '⭐', '🏐'], 22, 180), i * 300)
    if (!quieto()) carita.current?.animate(
      [{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-14deg) scale(1.25)' }, { transform: 'translateY(0) scale(1.1,.85)' }, { transform: 'translateY(-20px) rotate(14deg)' }, { transform: 'none' }],
      { duration: 900 })
  }
  return h('div', { className: 'tarjeta flex flex-col items-center gap-3 text-center' },
    h('span', { ref: carita, style: { fontSize: 72, display: 'block' }, 'aria-hidden': true }, veces ? '🥳' : '😊'),
    h('p', { className: 'font-bold', role: 'status' }, veces ? '¡Eso! Que se note que estás feliz 💜' : '¿Lista para celebrar?'),
    h('button', { type: 'button', className: 'boton min-h-11 w-full', onClick: celebrar }, veces ? '¡Otra vez! 🎉' : '¡Celebrar! 🎉'))
}

const FRASES = ['¡Pum! 💥', '¡Eso, suéltalo!', '¡Otro más!', '¡Qué derechazo!', 'Ya casi…']

const PALABRAS = ['¡POW!', '¡PUM!', '¡ZAS!', '¡TOMA!', '¡BUM!']
// Guante que golpea desde un lado y palabra que salta.
function golpazo(x, y, lado, palabra) {
  for (const [texto, estilo, cuadros] of [
    ['🥊', `left:${x - 26}px;top:${y - 26}px;font-size:52px`, [{ transform: `translateX(${-lado * 90}px) scale(1.4)`, opacity: 0 }, { transform: `scale(1) scaleX(${lado})`, opacity: 1, offset: 0.35 }, { transform: `translateX(${-lado * 40}px) scaleX(${lado})`, opacity: 0 }]],
    [palabra, `left:${x - 40}px;top:${y - 80}px;font-size:28px;font-weight:900;color:#7b4bb7;text-shadow:0 2px 0 #fff;white-space:nowrap`, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.3) rotate(-8deg)', opacity: 1, offset: 0.3 }, { transform: 'translateY(-50px) scale(1)', opacity: 0 }]],
  ]) {
    const s = document.createElement('span')
    s.textContent = texto
    s.setAttribute('aria-hidden', 'true')
    s.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;' + estilo
    document.body.appendChild(s)
    s.animate(cuadros, { duration: texto === '🥊' ? 320 : 700, easing: 'ease-out', fill: 'forwards' }).onfinish = () => s.remove()
  }
}

function Cara({ golpe }) {
  const t = { stroke: '#3b2456', strokeWidth: 4, fill: 'none', strokeLinecap: 'round' }
  return h('svg', { viewBox: '0 0 160 190', width: 190, height: 225, style: { overflow: 'visible' }, 'aria-hidden': true },
    h('ellipse', { cx: 80, cy: 182, rx: 46, ry: 6, fill: '#3b2456', opacity: 0.15 }),
    h('ellipse', { cx: 56, cy: 164, rx: 18, ry: 13, fill: '#8b5cf6' }),
    h('ellipse', { cx: 104, cy: 164, rx: 18, ry: 13, fill: '#8b5cf6' }),
    h('g', { className: 'brazo-i', style: { transformOrigin: '38px 106px' } }, h('ellipse', { cx: 24, cy: 120, rx: 14, ry: 22, fill: '#a78bfa', transform: 'rotate(30 24 120)' })),
    h('g', { className: 'brazo-d', style: { transformOrigin: '122px 106px' } }, h('ellipse', { cx: 136, cy: 120, rx: 14, ry: 22, fill: '#a78bfa', transform: 'rotate(-30 136 120)' })),
    h('ellipse', { cx: 80, cy: 130, rx: 46, ry: 40, fill: '#a78bfa' }),
    h('circle', { cx: 80, cy: 68, r: 56, fill: '#c4b5fd' }),
    h('circle', { cx: 48, cy: 86, r: 9, fill: '#f472b6', opacity: 0.6 }),
    h('circle', { cx: 112, cy: 86, r: 9, fill: '#f472b6', opacity: 0.6 }),
    golpe
      ? h('g', t, h('path', { d: 'M50 56l18 9-18 9M110 56l-18 9 18 9' }), h('ellipse', { cx: 80, cy: 96, rx: 11, ry: 13, fill: '#3b2456' }))
      : h('g', t, h('circle', { cx: 60, cy: 66, r: 5, fill: '#3b2456' }), h('circle', { cx: 100, cy: 66, r: 5, fill: '#3b2456' }), h('path', { d: 'M66 94q14 12 28 0' })),
    h('path', { d: 'M80 150c-14-9-8-24 0-15 8-9 14 6 0 15Z', fill: '#fff' }))
}

export function Muneco() {
  const [golpes, setGolpes] = useState(0)
  const [golpe, setGolpe] = useState(false)
  const cuerpo = useRef(null)
  const reloj = useRef(0)
  // En reposo se balancea y respira para invitar a tocarlo.
  const respirar = () => {
    if (quieto()) return
    cuerpo.current?.animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-4deg) scale(.98,1.03)' }, { transform: 'scale(1.03,.97)' }, { transform: 'translateY(-7px) rotate(4deg) scale(.98,1.03)' }, { transform: 'none' }], { duration: 2400, iterations: Infinity, easing: 'ease-in-out' })
  }
  useEffect(respirar, [])
  const pegar = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    // Si se activa con teclado no hay coordenadas: se golpea al centro.
    const x = e.clientX || r.left + r.width / 2
    const y = e.clientY || r.top + r.height / 2
    const lado = x < r.left + r.width / 2 ? 1 : -1
    setGolpes((g) => g + 1)
    setGolpe(true)
    clearTimeout(reloj.current)
    reloj.current = setTimeout(() => setGolpe(false), 350)
    const n = golpes + 1
    const gira = n % 5 === 0
    vibrar(gira ? [80, 40, 120] : 45)
    chispas(x, y, ['💥', '⭐', '💫'], gira ? 20 : 9, gira ? 150 : 90)
    golpazo(x, y, lado, gira ? '¡KO! 😵' : PALABRAS[n % PALABRAS.length])
    const el = cuerpo.current
    if (!el) return
    el.getAnimations().forEach((a) => a.cancel())
    if (quieto()) {
      el.animate([{ transform: 'none' }, { transform: `rotate(${lado * 10}deg)` }, { transform: 'none' }], { duration: 300 })
      return
    }
    const abajo = y > r.top + r.height * 0.65
    const mover = gira
      // Cada 5 golpes: sale volando y da una vuelta completa.
      ? [{ transform: 'none' }, { transform: `translate(${lado * 50}px,-90px) rotate(${lado * 180}deg)`, offset: 0.35 }, { transform: `translate(0,0) rotate(${lado * 360}deg) scale(1.3,.7)`, offset: 0.7 }, { transform: `translateY(-28px) rotate(${lado * 360}deg) scale(.9,1.12)`, offset: 0.85 }, { transform: `rotate(${lado * 360}deg)` }]
      : abajo
        // Golpe desde abajo: brinca y cae aplastado.
        ? [{ transform: 'none' }, { transform: `translateY(-85px) rotate(${lado * 20}deg) scale(.82,1.22)`, offset: 0.35 }, { transform: 'translateY(0) scale(1.35,.65)', offset: 0.65 }, { transform: 'translateY(-22px) scale(.92,1.1)', offset: 0.82 }, { transform: 'none' }]
        // Golpe de lado: se tumba y rebota como un porfiado.
        : [{ transform: 'none' }, { transform: `translateX(${lado * 46}px) rotate(${lado * 48}deg) scale(1.18,.76)`, offset: 0.18 }, { transform: `translateX(${lado * -34}px) rotate(${lado * -32}deg) scale(.9,1.1)`, offset: 0.4 }, { transform: `translateX(${lado * 18}px) rotate(${lado * 19}deg)`, offset: 0.6 }, { transform: `rotate(${lado * -10}deg)`, offset: 0.78 }, { transform: `rotate(${lado * 4}deg)`, offset: 0.9 }, { transform: 'none' }]
    el.animate(mover, { duration: gira ? 1100 : 850, easing: 'ease-out' }).onfinish = respirar
    for (const [clase, giro] of [['.brazo-i', 70], ['.brazo-d', -70]])
      el.querySelector(clase)?.animate([{ transform: 'none' }, { transform: `rotate(${giro}deg)` }, { transform: `rotate(${-giro / 2}deg)` }, { transform: `rotate(${giro / 2}deg)` }, { transform: 'none' }], { duration: 750 })
  }
  return h('div', { className: 'tarjeta flex flex-col items-center gap-2 text-center' },
    h('p', { className: 'font-bold', role: 'status' }, golpes === 0 ? 'Tócalo y desquítate 🥊' : golpes >= 25 ? '¿Ya más tranquila? Respira conmigo 💜' : FRASES[golpes % FRASES.length]),
    h('button', { type: 'button', 'aria-label': 'Golpear el muñeco', onClick: pegar, style: { padding: '24px 30px 0', touchAction: 'manipulation', userSelect: 'none', WebkitTapHighlightColor: 'transparent' } },
      h('div', { ref: cuerpo, style: { transformOrigin: '50% 100%' } }, h(Cara, { golpe }))),
    h('p', { className: 'text-sm opacity-70' }, 'Golpes: ' + golpes),
    golpes > 0 && h('button', { type: 'button', className: 'min-h-11 text-sm opacity-70', onClick: () => setGolpes(0) }, 'Empezar de cero'))
}
