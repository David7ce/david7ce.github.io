/* Mis apps entre sistemas
   Datos: data/<sección>.json, un registro por línea:
     id, name, cat, kind (gui|cli|both), lic (foss|freemium|premium), desc, web, size (L|M|P, estimado), mb (medido), icon (ruta opcional a una imagen propia)
     off (true: desactivada)
   dev (true: lenguaje, compilador o librería; oculto por defecto)
   repo (código fuente)
   ext (true: servicio en la nube de terceros; no se instala)
   use (nube: sometimes, past o rec; sin él, en uso)
     pkg     {win, mac, arch, fedora, debian, suse, nixos, flatpak, snap}: "gestor:identificador"
             (ubuntu y mint heredan de debian: solo se ponen si cambian; "" = sin paquete)
     status  {win, linux, mac, ios}: k disponible (por defecto en win), p a medias, x no disponible, r por revisar
     info    {linux|mac|ios: {note|alt}}   keep {how: critical|config|login, what}
     android, appstore, noplay (móvil)
   La página es de solo lectura: se cambia editando los JSON. En el navegador
   solo se guardan preferencias de vista (sección, sistema, orden).
   Añadir un sistema: una línea en SYS y su clave en pkg. Añadir una sección: una línea en SEC y su JSON.
   Se pinta dentro de <div id="apps">. Los textos van en español; con <html lang="en"> se traducen
   con data/en.json (clave: el texto en español). */
import { SEC, SYS, MGR, REMOTE, SRC, ST, SG, KIND, SIZE, BY, LIC, LG, LX, DARK } from './config.js'

const BASE = new URL('.', import.meta.url).href,
  LANG = (document.documentElement.lang || 'es').slice(0, 2)
let EN = {}
const T = (s, ...a) => (EN[s] ?? s ?? '').replace(/\{(\d)\}/g, (_, i) => a[i])
const $ = (i) => document.getElementById(i),
  E = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const opts = (o) => Object.entries(o)
const ls = (k, v) => {
  try {
    if (v === undefined) return localStorage[k]
    localStorage[k] = v
  } catch {}
}
const ok = (v, o, d) => (v in o ? v : d)
let IC,
  ITEMS = []
let sec = ok(ls('sec'), SEC, 'd'),
  distro = LX.includes(ls('ds')) ? ls('ds') : 'fedora'
const KEY = { d: 'to', m: 'mo', c: 'co' },
  DEF = { d: 'win', m: 'android', c: 'web' }
const saved = (k) => (SYS[ls(KEY[k])]?.s.includes(k) ? ls(KEY[k]) : DEF[k])
let last = { d: saved('d'), m: saved('m'), c: 'web' },
  to = last[sec]
let dir = ls('dir') == '-1' ? -1 : 1,
  src = ok(ls('src'), SRC, 'native'),
  by = ok(ls('by'), BY, 'az'),
  fl = ok(ls('lic'), LIC, ''),
  fs = '',
  fc = '',
  cur = '',
  menu = '',
  fopen = false

/* ---------- Modelo ---------- */
const use = (o) => o.use || 'mine'
const USE = {
  mine: ['En uso', '_k'],
  sometimes: ['A veces', '_p'],
  past: ['Antes', '_undo'],
  rec: ['Recomendados', '_free']
}
const USE1 = { mine: 'En uso', sometimes: 'A veces', past: 'Lo usé antes', rec: 'Recomendado' }
const same = (a, b) => a.localeCompare(b, LANG, { sensitivity: 'base' })
const norm = (r) => ({
  ...r,
  kind: r.kind ?? 'gui',
  web: r.web,
  off: !!r.off,
  mb: +r.mb || 0,
  status: r.status || {},
  pkg: r.pkg || {}
})
const S = () => SYS[to]
const stat = (o, t = to) => {
  const x = SYS[t]
  if (!x.st || o.sec == 'c') return 'k'
  const s = o.status[x.st] || x.def
  return ST[s] ? s : 'r'
}
const size = (o) => (o.mb ? (o.mb < 100 ? 'L' : o.mb <= 1000 ? 'M' : 'P') : SIZE[o.size] ? o.size : 'L')
const viaSrc = (o) => (src == 'nix' ? o.pkg.nixos : o.pkg[src])
const nat = (o, s) => o.pkg[s] ?? (SYS[s].base ? o.pkg[SYS[s].base] : undefined)
const pkg = (o, s = to) => {
  const x = SYS[s]
  return x.lx && s != 'nixos'
    ? (src != 'native' && viaSrc(o)) || nat(o, s) || o.pkg.flatpak || ''
    : o.pkg[s] || ''
}
const info = (o) => {
  const i = (S().st && o.info?.[S().st]) || {}
  return i.alt
    ? T('Alternativa: {0}', T(i.alt))
    : /^En Fedora/.test(i.note || '') && to != 'fedora'
      ? ''
      : T(i.note || '')
}
const DEV = { hide: 'Ocultos', all: 'Incluidos', only: 'Solo' }
let dev = ls('dev') == '1' ? 'all' : ok(ls('dev'), DEV, 'hide')
const inGroup = () => ITEMS.filter((o) => o.sec == sec)
// Lenguajes y librerías no salen salvo que se pidan o al buscar
const inSec = () => {
  const L = inGroup(),
    m = L.some((o) => o.dev) ? dev : 'hide',
    q = $('q').value.trim()
  return L.filter((o) => (m == 'only' ? o.dev : m == 'all' || q || !o.dev))
}
const cats = () => [...new Set(inSec().map((o) => o.cat))].filter(Boolean).sort((a, b) => same(T(a), T(b)))
// Un solo filtro; skip permite contar cada opción sin aplicarse a sí misma
function hit(o, skip) {
  const q = $('q').value.trim().toLowerCase()
  const f = skip == 's' ? '' : fs
  if (o.off != (f == 'off')) return false
  return (
    (!q || [o.name, T(o.cat), T(o.desc || '')].join(' ').toLowerCase().includes(q)) &&
    (skip == 'l' || !fl || o.lic == fl) &&
    (!f || f == 'off' || (sec == 'c' ? use(o) == f : stat(o) == f)) &&
    (skip == 'c' || !fc || o.cat == fc)
  )
}
const shown = () =>
  inSec()
    .filter((o) => hit(o))
    .sort((a, b) => dir * same(a.name, b.name))

/* ---------- Dibujo ---------- */
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC.glyph[k] || IC.glyph._all}</svg>`
function ico(id, cat, badge = '', img) {
  const i = IC.at[id] ?? IC.at[id.replace(/^c-/, '')],
    own = /^[\w./-]+$/.test(img || '')
  return `<span class="i${DARK.includes(id) ? ' dk' : ''}">${own ? `<s style="background:url(${BASE + img}) center/contain no-repeat"></s>` : i >= 0 ? `<s style="background-position:${((i % IC.cols) / (IC.cols - 1)) * 100}% ${(((i / IC.cols) | 0) / (IC.rows - 1)) * 100}%"></s>` : svg(cat)}${badge}</span>`
}
const seg = (k, g, t, on, a, n) =>
  `<button data-${a}="${k}" aria-pressed="${on}">${svg(g)}<span>${t}</span>${n === undefined ? '' : ` <b>${n}</b>`}</button>`
const badge = (o, s) => {
  const g = o.sec == 'c' ? (use(o) == 'mine' ? '' : USE[use(o)][1]) : s == 'p' || s == 'r' ? SG[s] : ''
  return g ? `<em>${svg(g)}</em>` : ''
}
const cell = (o) => {
  const s = stat(o),
    c = o.sec == 'c'
  return `<button class="a ${s == 'r' ? 'q' : s}${o.off ? ' off' : ''}${c ? ' u-' + use(o) : ''}" data-i="${E(o.id)}" aria-label="${E(o.name)}, ${T(c ? USE1[use(o)] : ST[s])}">${ico(o.id, o.cat, badge(o, s), o.icon)}<span translate="no">${E(o.name)}</span></button>`
}
function draw() {
  if (!IC) return
  const L = inSec(),
    v = shown(),
    d = sec == 'd',
    cl = sec == 'c',
    num = (k, f) => L.filter((o) => hit(o, k) && f(o)).length
  if (!d && by == 'p') by = 'az'
  $('sec').innerHTML = opts(SEC)
    .map(([k, x]) => seg(k, k == 'c' ? '_cloud' : '_' + k, T(x.n), k == sec, 'sec'))
    .join('')
  $('kd').innerHTML = [['', '_all', 'Todas'], ...opts(LIC).map(([k, x]) => [k, LG[k], x])]
    .map(([k, g, x]) =>
      seg(
        k,
        g,
        T(x),
        k == fl,
        'kd',
        num('l', (o) => !k || o.lic == k)
      )
    )
    .join('')
  $('cmd').hidden = sec == 'm' || cl
  $('dk').hidden = cl
  const hid = inGroup().filter((o) => o.dev).length
  $('dv').hidden = !hid
  $('dvl').textContent = T('Lenguajes y librerías ({0})', hid)
  $('dvs').innerHTML = opts(DEV)
    .map(([k, x]) => `<button data-dev="${k}" aria-pressed="${k == dev}">${T(x)}</button>`)
    .join('')
  const idle = L.filter((o) => o.off).length
  if (fs == 'off' && !idle) fs = ''
  $('fs').innerHTML =
    seg(
      '',
      '_all',
      T('Todas'),
      !fs,
      'st',
      num('s', () => 1)
    ) +
    (cl
      ? opts(USE)
          .map(([k, [t, g]]) =>
            seg(
              k,
              g,
              T(t),
              fs == k,
              'st',
              num('s', (o) => use(o) == k)
            )
          )
          .join('')
      : seg(
          'k',
          '_k',
          T('Disponibles'),
          fs == 'k',
          'st',
          num('s', (o) => stat(o) == 'k')
        ) + (idle ? seg('off', '_pause', T('Desactivadas'), fs == 'off', 'st', idle) : ''))
  const pick = (m, g, t, x, on) =>
    `<button data-m="${m}"${on ? ' data-on' : ''}>${svg(g)}<span><small>${t}</small>${E(x)}</span>${m == 'o' ? '' : svg('_c')}</button>`
  $('pk').innerHTML =
    pick('c', fc || '_all', T('Categoría'), T(fc || 'Todas'), fc) +
    (cl ? '' : pick('b', '_g', T('Orden'), T(BY[by]))) +
    `<button class="dir" data-m="o" aria-label="${T(dir > 0 ? 'Orden ascendente: invertir' : 'Orden descendente: invertir')}">${svg(dir > 0 ? '_up' : '_dn')}</button>`
  const dk = (k, n, on, i = k, t = k) =>
    `<button data-to="${t}" aria-pressed="${on}">${ico('_' + i, '', '', SYS[i]?.img)}<span>${n}</span></button>`
  const lxb = d ? dk('linux', 'Linux', !!S().lx, 'linux', distro) : ''
  const btn = (k) => dk(k, SYS[k].n, k == to)
  $('dk').innerHTML =
    opts(SYS)
      .filter(([, x]) => x.s.includes(sec) && !x.lx)
      .map(([k]) => btn(k))
      .join('') + lxb
  const on = [fl, fs, fc, !$('dv').hidden && dev != 'hide'].filter(Boolean).length
  $('fbtn').innerHTML = `${svg('_flt')}<span>${T('Filtros')}</span>${on ? `<b>${on}</b>` : ''}`
  $('fbtn').setAttribute('aria-expanded', fopen)
  $('flt').classList.toggle('open', fopen)
  $('lx').hidden = !S().lx
  $('lx').innerHTML = S().lx
    ? `<div class="di" role="group" aria-label="${T('Distribución de Linux')}">${LX.map((k) => dk(k, SYS[k].n, k == to)).join('')}</div>` +
      sources()
    : ''
  const live = L.filter((o) => !o.off),
    av = live.filter((o) => stat(o) == 'k').length
  $('sub').textContent = cl
    ? T('Servicios que corren en servidores de terceros')
    : T('{0} de {1} en {2}', av, live.length, S().n)
  $('n').textContent = cl
    ? T(v.length == 1 ? '{0} servicio' : '{0} servicios', v.length)
    : T(v.length == 1 ? '{0} app' : '{0} apps', v.length)
  const G = {
    az: [['', '', () => 1]],
    c: cats().map((c) => [c, c, (o) => o.cat == c]),
    p: Object.keys(SIZE).map((k) => ['_' + k, SIZE[k], (o) => size(o) == k])
  }[cl ? 'c' : by]
  if (dir < 0) G.reverse()
  let h = G.map(([g, t, f]) => {
    const l = v.filter(f)
    if (by == 'p') l.sort((a, b) => dir * (a.mb - b.mb))
    return l.length
      ? (t ? `<h2>${svg(g)}${E(T(t))}</h2>` : '') + `<div class="g">${l.map(cell).join('')}</div>`
      : ''
  }).join('')
  if (cl && h)
    h =
      `<p class="note">${T('Las insignias marcan lo que uso a veces, lo que usé antes y lo recomendado.')}</p>` +
      h
  $('list').innerHTML = h || `<p>${T('Ninguna app coincide con los filtros.')}</p>`
  url()
}

// La vista queda en la dirección para poder compartirla. Sin parámetros mandan las preferencias guardadas
const url = () => {
  const p = new URLSearchParams(
    Object.entries({
      s: sec != 'd' && sec,
      os: to != DEF[sec] && to,
      lic: fl,
      cat: fc,
      st: fs,
      dev: dev != 'hide' && dev,
      q: $('q').value.trim()
    }).filter(([, v]) => v)
  ).toString()
  history.replaceState(null, '', location.pathname + (p ? '?' + p : '') + location.hash)
}
function fromUrl() {
  const p = new URLSearchParams(location.search),
    g = (k) => p.get(k) || ''
  if (![...p.keys()].some((k) => ['s', 'os', 'lic', 'cat', 'st', 'dev', 'q'].includes(k))) return
  sec = ok(g('s'), SEC, 'd')
  to = last[sec] = SYS[g('os')]?.s.includes(sec) ? g('os') : DEF[sec]
  if (SYS[to].lx) distro = to
  fl = ok(g('lic'), LIC, '')
  fc = g('cat')
  fs = ['k', 'off', ...Object.keys(USE)].includes(g('st')) ? g('st') : ''
  dev = ok(g('dev'), DEV, 'hide')
  $('q').value = g('q')
}

const sources = () =>
  to == 'nixos'
    ? ''
    : `<div class="how"><h2>${T('Instalar con')}</h2><div class="src">${opts(SRC)
        .map(
          ([k, x]) =>
            `<button data-src="${k}" aria-pressed="${k == src}">${k == 'native' ? S().pm : x.n}</button>`
        )
        .join(
          ''
        )}</div></div><p>${src == 'native' ? T('Usa los paquetes de {0}. Lo que falte, con Flatpak.', S().n) : T('Primero {0}. Lo que falte, con los paquetes de {1} o Flatpak.', SRC[src].n, S().n)}</p>`

/* ---------- Comandos ---------- */
const one = (p) => {
  const [m, ...r] = p.split(':'),
    n = r.join(':'),
    g = MGR.find((x) => x[0] == m)
  return m == 'nix'
    ? (to == 'nixos'
        ? 'nix profile install nixpkgs#'
        : 'NIXPKGS_ALLOW_UNFREE=1 nix profile install --impure nixpkgs#') + n
    : m == 'snap-classic'
      ? 'sudo snap install --classic ' + n
      : (g[2] || g[1]) + n
}
function command() {
  const g = {},
    man = []
  let skip = 0,
    n = 0
  for (const o of shown().filter((o) => !o.ext)) {
    if (o.off || stat(o) != 'k') {
      skip++
      continue
    }
    const [m, ...r] = pkg(o).split(':'),
      id = r.join(':')
    if (!/^[\w.+@\/-]+$/.test(id)) man.push(o.name)
    else {
      ;(g[m] ??= new Set()).add(id)
      n++
    }
  }
  if (g.aur && g.pacman) {
    g.aur = new Set([...g.pacman, ...g.aur])
    delete g.pacman
  }
  const c =
    g.nix && to == 'nixos'
      ? `nixpkgs.config.allowUnfree = true;\nenvironment.systemPackages = with pkgs; [\n  ${[...g.nix].join(' ')}\n];`
      : MGR.filter((x) => g[x[0]])
          .map((x) => x[1] + [...g[x[0]]].map((n) => (x[0] == 'nix' ? 'nixpkgs#' + n : n)).join(' '))
          .concat([...(g['snap-classic'] || [])].map((n) => 'sudo snap install --classic ' + n))
          .join(' && ')
  return { c, man, skip, n }
}
const https = (u) => (/^https:\/\//.test(u || '') ? u : '')
const play = (o) =>
    /^[\w.]+$/.test(o.android || '') && !o.noplay
      ? 'https://play.google.com/store/apps/details?id=' + o.android
      : '',
  apple = (o) => (/^[\w./-]+$/.test(o.appstore || '') ? 'https://apps.apple.com/app/' + o.appstore : '')
const prep = () => {
  const x = SYS[to],
    p = SRC[src].pre
  return x.flat && sec != 'm'
    ? [...(to != 'arch' || src == 'flatpak' ? [x.flat, REMOTE] : []), typeof p == 'string' ? p : p?.[to]]
        .filter(Boolean)
        .map((c) => T(c))
        .join('\n')
    : ''
}
function install() {
  const r = command(),
    pre = prep()
  $('ct').textContent = T('Instalar en {0}', S().n)
  $('ci').textContent = T('{0} de las apps que ves con los filtros puestos. {1}', r.n, T(S().tip || ''))
  $('srcd').innerHTML = S().lx ? sources() : ''
  $('pr').hidden = !pre
  $('prc').textContent = pre
  $('code').textContent = r.c || T('Nada con estos filtros')
  $('cp').hidden = !r.c
  $('man').textContent =
    (r.man.length ? T('A mano ({0}): {1}. ', r.man.length, r.man.join(', ')) : '') +
    (r.skip ? T('Fuera del comando por su estado: {0}.', r.skip) : '')
}

/* ---------- Ficha ---------- */
const row = (id, t, x) => `<li>${ico('_' + id, '', '', SYS[id]?.img)}<span>${t}: ${x}</span></li>`
function detail() {
  const o = ITEMS.find((x) => x.id == cur)
  if (!o) {
    $('da').close()
    return
  }
  const s = stat(o),
    n = info(o),
    p = sec != 'm' && s == 'k' ? pkg(o) : '',
    a = (u, t, g) => (u ? `<a href="${E(u)}" target="_blank" rel="noopener">${svg(g)}${t}</a>` : ''),
    ms = (o.pkg.win || '').slice(7)
  const box = (t, c) =>
    `<h3>${t}</h3><div class="cmd"><code>${E(c)}</code><button data-cp="${E(c)}" aria-label="${T('Copiar')}">${svg('_cp')}</button></div>`
  const other =
    sec != 'd'
      ? ''
      : opts(SYS)
          .filter(([k, x]) => x.s.includes(sec) && k != to)
          .map(([k, x]) => {
            const z = stat(o, k),
              q = pkg(o, k).split(':')
            return row(
              k,
              x.n,
              z != 'k'
                ? T(ST[z]).toLowerCase()
                : q[1]
                  ? `${q[0] == 'cask' ? 'brew cask' : q[0]} <code>${E(q.slice(1).join(':'))}</code>`
                  : T('instalación manual')
            )
          })
          .join('')
  $('det').innerHTML =
    `<div class="hd">${ico(o.id, o.cat, '', o.icon)}<h2>${E(o.name)}<small>${E(T(o.cat))} · ${LIC[o.lic]}${o.ext ? '' : ' · ' + T(KIND[o.kind])}${sec == 'd' ? ' · ' + (o.mb ? o.mb.toLocaleString(LANG) + ' MB' : T(SIZE[size(o)]) + T(' (estimado)')) : ''}</small></h2><button class="r" data-x aria-label="${T('Cerrar')}">${svg('_x')}</button></div>
${o.desc ? `<p>${E(T(o.desc))}</p>` : ''}${o.sec == 'c' && use(o) != 'mine' ? `<p><b>${T(USE1[use(o)])}</b></p>` : ''}<div class="go">${a(https(o.web), T('Web oficial'), '_web')}${a(https(o.repo), T('Código'), 'Desarrollo')}${sec == 'm' ? a(play(o), 'Google Play', '_shop') + a(apple(o), 'App Store', '_shop') : ''}${/^9[A-Z0-9]{11}$/.test(ms) ? a('https://apps.microsoft.com/detail/' + ms, 'Microsoft Store', '_shop') : ''}</div>
${s != 'k' || n ? `<p>${s != 'k' ? `<b>${T('{0} en {1}.', T(ST[s]), S().n)}</b> ` : ''}${E(n)}</p>` : ''}
${p ? box(T('Instalar en {0}', S().n), one(p)) : sec != 'm' && s == 'k' && !o.ext ? `<p>${T('En {0} se instala a mano desde su web.', S().n)}</p>` : ''}
${o.keep ? `<h3>${T(o.sec == 'c' ? 'Si cambias de proveedor o cuenta' : 'Al cambiar de equipo')}</h3><div class="kp">${svg(o.keep.how == 'login' ? '_cloud' : '_file')}<span>${T({ login: 'Se recupera al iniciar sesión. ', critical: 'Sin copia se pierde. ', config: 'Configuración que conservar. ' }[o.keep.how] || '')}${E(T(o.keep.what))}</span></div>` : ''}
${other ? `<details><summary>${T('Otros sistemas')}</summary><ul class="os">${other}</ul></details>` : ''}
<div class="st" role="status"></div>`
}

const say = (t) => document.querySelectorAll('.st').forEach((e) => (e.textContent = t))
const copy = async (t) => {
  try {
    await navigator.clipboard.writeText(t)
    say(T('Copiado'))
  } catch {
    say(T('No se pudo copiar. Selecciona el texto a mano.'))
  }
}

/* ---------- Eventos ---------- */
function bind() {
  const near = (e, a) => e.target.closest(`[data-${a}]`)?.dataset[a]
  const redo = (q) => {
    draw()
    document.querySelector(q)?.focus({ preventScroll: true })
  }
  $('sec').onclick = (e) => {
    const k = near(e, 'sec')
    if (!k) return
    sec = k
    to = last[k]
    fs = fc = ''
    ls('sec', k)
    redo(`[data-sec=${k}]`)
    scrollTo(0, 0)
  }
  $('kd').onclick = (e) => {
    const k = near(e, 'kd')
    if (k === undefined) return
    fl = k
    ls('lic', k)
    redo(`[data-kd="${k}"]`)
  }
  $('fs').onclick = (e) => {
    const k = near(e, 'st')
    if (k === undefined) return
    fs = fs == k ? '' : k
    redo(`[data-st="${k}"]`)
  }
  const goTo = (t) => {
    to = last[sec] = t
    if (SYS[t].lx) {
      distro = t
      ls('ds', t)
    }
    ls(KEY[sec], t)
  }
  $('fbtn').onclick = () => {
    fopen = !fopen
    redo('#fbtn')
  }
  $('dk').onclick = (e) => {
    const t = near(e, 'to')
    if (t) {
      if (fs != 'off') fs = ''
      goTo(t)
      redo(`#dk [data-to=${t}]`)
    }
  }
  const pickSrc = (e) => {
    const k = near(e, 'src')
    if (!k) return false
    src = k
    ls('src', k)
    return true
  }
  $('lx').onclick = (e) => {
    const t = near(e, 'to')
    if (t) {
      goTo(t)
      redo(`#lx [data-to=${t}]`)
    } else if (pickSrc(e)) redo(`#lx [data-src=${src}]`)
  }
  $('srcd').onclick = (e) => {
    if (pickSrc(e)) {
      draw()
      install()
      $('srcd').querySelector(`[data-src=${src}]`).focus()
    }
  }
  $('q').addEventListener('input', draw)
  $('dvs').onclick = (e) => {
    const k = near(e, 'dev')
    if (!k) return
    dev = k
    ls('dev', k)
    fc = ''
    redo(`[data-dev=${k}]`)
  }
  $('pk').onclick = (e) => {
    const m = near(e, 'm')
    if (!m) return
    if (m == 'o') {
      dir = -dir
      ls('dir', dir)
      redo('[data-m=o]')
      return
    }
    menu = m
    const L = inSec(),
      n = (k, f) => L.filter((o) => hit(o, k) && f(o)).length,
      it = (v, g, t, on, c) =>
        `<button data-v="${E(v)}" aria-pressed="${on}">${svg(g)}<span>${E(T(t))}</span>${c === undefined ? '' : `<b>${c}</b>`}</button>`
    $('mt').textContent = T({ c: 'Categoría', b: 'Ordenar por' }[m])
    $('mn').innerHTML =
      m == 'c'
        ? it(
            '',
            '_all',
            'Todas',
            !fc,
            n('c', () => 1)
          ) +
          cats()
            .map((x) => [x, n('c', (o) => o.cat == x)])
            .filter(([x, c]) => c || x == fc)
            .map(([x, c]) => it(x, x, x, fc == x, c))
            .join('')
        : opts(BY)
            .filter(([k]) => k != 'p' || sec == 'd')
            .map(([k, x]) => it(k, { az: '_az', c: '_all', p: '_P' }[k], x, by == k))
            .join('')
    $('dm').showModal()
  }
  $('mn').onclick = (e) => {
    const v = near(e, 'v')
    if (v === undefined) return
    if (menu == 'c') fc = v
    else {
      by = v
      ls('by', by)
    }
    $('dm').close()
    redo(`[data-m=${menu}]`)
  }
  $('list').onclick = (e) => {
    const i = near(e, 'i')
    if (!i) return
    cur = i
    detail()
    $('da').showModal()
  }
  $('det').onclick = (e) => {
    const c = near(e, 'cp')
    if (c) copy(c)
  }
  $('cmd').onclick = () => {
    say('')
    install()
    $('dc').showModal()
  }
  $('cp').onclick = () => copy(command().c)
  $('cpr').onclick = () => copy($('prc').textContent)
  $('md').onclick = () =>
    copy(
      `# ${T(SEC[sec].n)}: ${S().n}\n` +
        ['x', 'p', 'r', 'k']
          .map((k) => {
            const l = shown().filter((o) => stat(o) == k)
            return l.length
              ? `\n## ${T(ST[k])} (${l.length})\n` +
                  l
                    .map(
                      (o) => `- ${o.name}${info(o) ? ': ' + info(o) : ''}${https(o.web) ? ` <${o.web}>` : ''}`
                    )
                    .join('\n') +
                  '\n'
              : ''
          })
          .join('')
    )
  const bag = (h) =>
    inSec()
      .filter((o) => o.keep?.how == h && !o.off && !['past', 'rec'].includes(o.use))
      .sort((a, b) => same(a.name, b.name))
  const KEEP = [
    ['critical', 'Sin copia se pierde', '_file'],
    ['config', 'Configuración que quiero conservar', '_file'],
    ['login', 'Basta con iniciar sesión', '_cloud']
  ]
  const FILES = [
    'Fotos e imágenes',
    'Vídeos',
    'Audios y grabaciones',
    'Textos y documentos',
    'Descargas que solo están en el móvil',
    'Archivos de las apps de mensajería'
  ]
  const SYNC =
    '<p>Para sincronizar las copias con el PC, sin nube: <a href="https://syncthing.net/" target="_blank" rel="noopener">Syncthing</a> (en Android, Syncthing-Fork). Guarda ahí las copias que exportes.</p>'
  $('bag').onclick = () => {
    say('')
    $('bl').innerHTML =
      KEEP.map(([h, t, g]) => {
        const l = bag(h)
        return l.length
          ? `<h3>${T(t)} (${l.length})</h3>` +
              (h == 'login'
                ? `<p>${l.map((o) => E(o.name)).join(', ')}.</p>`
                : l
                    .map(
                      (o) =>
                        `<div class="kp">${svg(g)}<span><b>${E(o.name)}</b><br>${E(T(o.keep.what))}</span></div>`
                    )
                    .join(''))
          : ''
      }).join('') +
      (sec == 'm'
        ? `<h3>${T('Tus archivos')}</h3><ul>${FILES.map((f) => `<li>${T(f)}</li>`).join('')}</ul>` + T(SYNC)
        : '')
    $('db').showModal()
  }
  $('bc').onclick = () =>
    copy(
      KEEP.map(([h, t]) =>
        bag(h).length
          ? `# ${T(t)}\n${bag(h)
              .map((o) => `- [ ] ${o.name}${o.keep.what ? ': ' + T(o.keep.what) : ''}`)
              .join('\n')}`
          : ''
      )
        .concat(sec == 'm' ? `# ${T('Tus archivos')}\n${FILES.map((f) => `- [ ] ${T(f)}`).join('\n')}` : [])
        .filter(Boolean)
        .join('\n\n')
    )
  $('apps')
    .querySelectorAll('dialog')
    .forEach((d) =>
      d.addEventListener('click', (e) => {
        if (e.target == d || e.target.closest('[data-x]')) d.close()
      })
    )
  $('da').addEventListener('close', () => {
    const i = cur
    cur = ''
    ;[...document.querySelectorAll('[data-i]')].find((b) => b.dataset.i == i)?.focus({ preventScroll: true })
  })
}

/* ---------- Armazón ---------- */
const x = () => `<button class="r" data-x aria-label="${T('Cerrar')}"></button>`
const shell =
  () => `<div class="head"><div class="bar"><div><h1>${T('Mis apps')}</h1><p class="sub" id="sub"></p></div><button class="r" id="cmd" aria-label="${T('Comando de instalación')}" title="${T('Comando de instalación')}"></button><button class="r" id="bag" aria-label="${T('Qué conservar al cambiar')}" title="${T('Qué conservar al cambiar')}"></button></div><div id="sec" role="group" aria-label="${T('Sección')}"></div>
<div id="dk" role="group" aria-label="${T('Sistema de destino')}"></div>
<div id="lx" hidden></div>
<div class="top"><label class="s"><span id="gs"></span><input id="q" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${T('Buscar apps…')}" aria-label="${T('Buscar apps')}"></label><button id="fbtn" aria-controls="flt"></button></div>
<div id="flt"><div id="kd" role="group" aria-label="${T('Licencia')}"></div><div class="row" id="fs" role="group" aria-label="${T('Estado')}"></div><div class="pk" id="pk"></div>
<div class="dv" id="dv" hidden><span id="dvl"></span><div id="dvs" role="group" aria-labelledby="dvl"></div></div></div><div class="cnt" id="n" role="status"></div></div>
<div id="list"></div>
<dialog id="da" aria-label="${T('Detalle de la app')}"><div class="in" id="det"></div></dialog>
<dialog id="dm" aria-label="${T('Opciones')}"><div class="in"><div class="hd"><h2 id="mt"></h2>${x()}</div><div class="mn" id="mn"></div></div></dialog>
<dialog id="dc" aria-label="${T('Comandos')}"><div class="in"><div class="hd"><h2 id="ct"></h2>${x()}</div><p id="ci"></p><div id="srcd"></div><details id="pr"><summary>${T('Preparar el sistema (solo la primera vez)')}</summary><pre id="prc" tabindex="0"></pre><button class="b" id="cpr">${T('Copiar preparación')}</button></details><pre id="code" tabindex="0"></pre><p id="man"></p><div class="act"><button class="b" id="cp">${T('Copiar comando')}</button><button class="b" id="md">${T('Copiar lista')}</button></div><div class="st" role="status"></div></div></dialog>
<dialog id="db" aria-label="${T('Qué conservar al cambiar')}"><div class="in"><div class="hd"><h2>${T('Qué conservar')}</h2>${x()}</div><div id="bl"></div><div class="act"><button class="b" id="bc">${T('Copiar lista')}</button></div><div class="st" role="status"></div></div></dialog>
<div class="about"><details><summary>${T('Sobre esta lista')}</summary>
<p>${T('Las aplicaciones que uso y qué pasa con cada una al cambiar de sistema. La mantengo a mano.')}</p>
<p>${T('El peso es una estimación por tramos: ligera, menos de 100 MB; media, hasta 1 GB; pesada, más. Ningún comando de instalación está probado: revísalo antes de ejecutarlo. La licencia de cada app también puede tener errores.')}</p></details></div>`

/* ---------- Arranque ---------- */
const P = (d) =>
  `<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`
const GLYPH = {
  _foss: P('M8 7l-5 5 5 5M16 7l5 5-5 5'),
  _free: P('M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z'),
  _flt: P('M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'),
  _paid: P('M5 9h14l-1 11H6zM9 9V7a3 3 0 016 0v2')
}
async function boot() {
  try {
    const j = async (f) => {
      const r = await fetch(BASE + f)
      if (!r.ok) throw f
      return r.json()
    }
    const [en, ic, ...L] = await Promise.all([
      LANG == 'en' ? j('data/en.json') : {},
      j('data/icons.json'),
      ...Object.values(SEC).map((s) => j(`data/${s.f}.json`))
    ])
    EN = en
    Object.assign(ic.glyph, GLYPH)
    IC = { ...ic, at: Object.fromEntries(ic.sprite.map((k, i) => [k, i])) }
    ITEMS = Object.keys(SEC).flatMap((k, i) => L[i].map((r) => norm({ ...r, sec: k })))
  } catch {
    $('apps').innerHTML =
      `<p>${LANG == 'en' ? 'The list could not be loaded. Reload the page.' : 'No se pudo cargar la lista. Recarga la página.'}</p>`
    return
  }
  $('apps').innerHTML = shell()
  bind()
  fromUrl()
  $('gs').innerHTML = svg('_s')
  $('cmd').innerHTML = svg('Terminal')
  $('bag').innerHTML = svg('_bag')
  document.querySelectorAll('.hd [data-x]').forEach((b) => (b.innerHTML = svg('_x')))
  draw()
}
boot()
