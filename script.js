'use strict'
const el = id => document.getElementById(id)
const set = (id, value) => {
  if (el(id).textContent !== value) el(id).textContent = value
}
const transform = (id, pose) => el(id).setAttribute('transform', pose)

function skyline() {
  let buildings = ''
  for (let i = 0; i < 41; i++) {
    const x = (i * 47) % 1020 - 20
    const h = 48 + (i * 79 % 117) * (x > 495 && x < 790 ? .37 : 1)
    const fill = ['#b69091','#a38490','#877f97','#686f90'][Math.floor(i / 11)]
    buildings += `<g transform="translate(${x} 354)" fill="${fill}">
      <path d="M0 0v-${h}h10v-7h17v7h15V0Z"/>
      <rect y="-${h}" width="40" height="${h}" fill="url(#windows)"/></g>`
  }
  el('city').innerHTML = buildings
  el('bridge').innerHTML = `<path d="M0 305H1000" stroke="#485273" stroke-width="9"/>
    <use href="#tower" x="356" y="365"/><use href="#tower" x="865" y="365"/>
    <path d="M0 285Q176 314 356 222Q611 368 865 222L1000 280" stroke="#495574" stroke-width="4" fill="none"/>` +
    Array.from({length:23}, (_, i) => {
      const x = (i+1)/24
      return `<path d="M${356+509*x} ${222+292*x*(1-x)}V305" stroke="#485273" stroke-width="2"/>`
    }).join('')
  el('trees').innerHTML = '<path d="M0 366H495V390H0Z"/>' + Array.from({length:34}, (_,i) =>
    `<circle cx="${i*17-50}" cy="${365-i*13%24}" r="${26+i*17%25}"/>`).join('')
}

let run, span, time, frame, previous, challenge = false

function drawRail() {
  span = Math.min(672, 249 / Math.sin(run.slope))
  const width = span * Math.cos(run.slope)
  const rise = span * Math.sin(run.slope)
  const steps = Math.max(1, Math.round(rise / 24))
  let stairs = 'M190 491'
  for (let i=0; i<steps; i++) stairs += `h${width/steps}v-${rise/steps}`
  el('stairs').innerHTML = `<path d="${stairs}H1020V560H190Z" fill="url(#concrete)" stroke="#485571" stroke-width="5"/>
    <path d="M190 498L${190+width} ${498-rise}H1020" stroke="#676c83" stroke-width="9" fill="none"/>`
  el('rail').innerHTML = [0,.33,.67,1].map(f =>
    `<path d="M${190+width*f} ${437-rise*f}v68" stroke="#19283f" stroke-width="10"/>`).join('') +
    `<g transform="translate(190 437) rotate(${-run.angle})" stroke-linecap="round">
      <path d="M-32 0H${span+32}" stroke="#142139" stroke-width="17"/>
      <path d="M-32 -4H${span+32}" stroke="#77efe1" stroke-width="5"/></g>`
}
const bars = document.querySelectorAll('.bar span')
function render() {
  const data = run.at(time)
  const done = time >= run.duration
  const offset = span * data.distance / run.length
  transform('rider', `translate(190 437) rotate(${-run.angle}) translate(${offset} -16) scale(1.4)`)
  const lean = run.angle * .8 + 4 * Math.sin(time*9)
  transform('body', `translate(0 -14) rotate(${lean}) translate(0 14)`)
  // Rotate the hip and knees with the torso, anchor the feet to the deck.
  function leg(id, x, knee, hip) {
    const a = lean * Math.PI / 180
    el(id).setAttribute('d', `M${hip} -51 L${knee} -34 L${x*Math.cos(a)} ${-14-x*Math.sin(a)}`)
  }
  leg('backleg', -22, -10, -18)
  leg('frontleg', 20, 22, -2)
  set('timer', time.toFixed(2)+' s')
  set('state', done ? (run.cleared ? 'Rail cleared' : 'Stopped short') : frame ? 'Sliding' : time ? 'Paused' : 'Ready')
  el('state').dataset.ok = done && run.cleared
  set('play', frame ? 'Ⅱ Pause' : done ? '↻ Replay' : time ? '▶︎ Resume' : '▶︎ Launch')
  el('scrub').value = time / run.duration * 1000
  ;['kinetic','potential','heat'].forEach((id,i) => {
    bars[i].style.width = 100 * data[id]/run.total + '%'
    set(id, data[id].toFixed(1)+' J')
  })
  for (const id of ['velocity','distance','height']) set(id, data[id].toFixed(2)+(id==='velocity'?' m/s':' m'))
}
function seek(t=0) {
  cancelAnimationFrame(frame)
  frame = null
  time = t
  render()
}
function tick(now) {
  time = Math.min(run.duration, time + Math.max(0,now-previous) * Number(el('rate').value)/1000)
  previous = now
  frame = time < run.duration ? requestAnimationFrame(tick) : null
  render()
}
function launch() {
  if (time >= run.duration) time = 0
  previous = performance.now()
  frame = requestAnimationFrame(tick)
  render()
}
el('play').onclick = () => frame ? seek(time) : launch()
el('reset').onclick = () => seek()
el('scrub').oninput = e => seek(run.duration * (e.target.value / 1000))

const units = {speed:' m/s', angle:'°',length:' m',mu:'',mass:' kg'}
function configure() {
  const values = {}
  for (const [id,unit] of Object.entries(units)) {
    values[id] = Number(el(id).value)
    document.querySelector('output[for="'+id+'"]').value = values[id] + unit
  }
  run = railRun(values)
  set('target', run.minimum ? run.minimum.toFixed(2)+' m/s' : 'Any positive speed')
  set('total', run.total.toFixed(1)+' J total')
  drawRail()
  seek()
}
el('settings').oninput = configure
el('defaults').onclick = () => {
  for (const id of Object.keys(units)) el(id).value = el(id).defaultValue
  configure()
}

const questions = [
  ['Which launch speed is the lowest that clears a 2 m rail at 20° with μ = 0.20?', ['3 m/s','4 m/s','5 m/s','6 m/s'], 2,
   'The threshold is 4.56 m/s. Of these choices, 5 m/s is the first that reaches the tip.'],
  ['At 5 m/s, a 60 kg rider starts with 750 J. What if the combined mass doubles?', ['375 J','750 J','1,500 J','3,000 J'], 2,
   'Kinetic energy is ½mv². Doubling mass doubles the energy but keeps the same travel time.'],
  ['On a flat 2 m rail with μ = 0.20, how much energy does a 60 kg rider transfer to heat at 5 m/s?', ['0 J','235.4 J','514.6 J','750 J'], 1,
   'Friction does negative work. The thermal energy gained is 0.20 × 60 × 9.81 × 2 ≈ 235.4 J.'],
  ['With zero friction and no incline, what is the exit speed for a launch at 5 m/s?', ['5 m/s','0 m/s','2.5 m/s','10 m/s'], 0,
   'No heat or height is gained. All 750 J remain kinetic.']
]
let index, score
function ask() {
  el('defaults').onclick()
  if (index===1) el('mass').value = 120
  if (index>=2) el('angle').value = 0
  if (index===3) el('mu').value = 0
  configure()
  const [prompt, choices, correct, explanation] = questions[index]
  set('mode', `Question ${index+1} of ${questions.length}`)
  set('question',prompt)
  set('feedback','')
  el('next').hidden = true
  el('options').replaceChildren(...choices.map((choice,i) => {
    const button = document.createElement('button')
    button.textContent = choice
    button.onclick = () => {
      const buttons = el('options').children
      for (const b of buttons) b.disabled = true
      buttons[correct].className = 'correct'
      if (i===correct) score++
      else button.className = 'wrong'
      const last = index===questions.length-1
      set('feedback', (i===correct?'Correct! ':'The answer is '+choices[correct]+'. ')+explanation+(last?` Score: ${score}/${questions.length}.`:''))
      set('next',last?'Try again':'Next question →')
      el('next').hidden = false
      seek()
      launch()
    }
    return button
  }))
}
el('next').onclick = () => {
  index = (index+1)%questions.length
  if (!index) score = 0
  ask()
}
const lead = el('lead').textContent
let saved
function switchMode(active) {
  if (active===challenge) return
  challenge = active
  el('challenge').setAttribute('aria-pressed',active)
  el('sandbox').setAttribute('aria-pressed',!active)
  for (const id of ['settings','defaults','threshold']) el(id).hidden = active
  el('quiz').hidden = !active
  set('lead',active?'Predict the outcome, then watch the energy change during the run.':lead)
  if (active) {
    saved = Object.keys(units).map(id => [id,el(id).value])
    index = score = 0
    ask()
  } else {
    for (const [id,value] of saved) el(id).value = value
    set('mode','Run setup')
    configure()
  }
}
el('sandbox').onclick = () => switchMode(false)
el('challenge').onclick = () => switchMode(true)
skyline()
configure()
