const finish = 5880,
  bridgeAt = 4780
const signs = [
  'ТЕРМІНАЛ',
  'ФОКСТРОТ',
  'ЕПІЦЕНТР',
  'РИНОК',
  'ПАРК ШЕВЧЕНКА',
  'АТБ',
  'АВРОРА',
  "McDonald's",
  'КАВА',
  'VARUS',
  'ПАРК ПЕРЕМОГИ',
  'Грушевського × Героїв Небесної Сотні',
  'КРАМНИЦЯ',
  'БРОВАРИ → КИЇВ',
]
const turns = [740, 940, 1340]
const stops = signs.map((name, i) => [i === 0 ? 119 : 40 + i * 100, name])
stops.push([bridgeAt, 'Міст через Дніпро'], [finish, 'Київ • Правий берег'])
function nextStop(d) {
  let i = 0
  while (i < stops.length - 1 && d >= stops[i][0]) i++
  return i
}
function navigation(d, weather = 0) {
  for (let j = 0; j < turns.length; j++) {
    const gap = turns[j] - d
    if (gap < 155 && gap > -48)
      return (
        (j === 0 ? '← Наліво · ' : '→ Направо · ') +
        signs[j === 0 ? 7 : j === 1 ? 9 : 13] +
        (gap > 48
          ? ' · ' + Math.ceil(gap - 48) + ' м'
          : weather === 1
            ? ' · 35 км/год'
            : ' · 55 км/год')
      )
  }
  const i = nextStop(d),
    stop = stops[i]
  const arrow =
    i === 7 ? '← Наліво біля ' : i === 9 || i === 13 ? '→ Направо • ' : '↑ '
  return (
    (i < 8 ? 'Київська · ' : '') +
    arrow +
    stop[1] +
    ' · ' +
    Math.ceil(stop[0] - d) +
    ' м'
  )
}
function bend(d, center) {
  const x = Math.max(0, Math.min(96, d - center + 48))
  if (x < 14) return (x * x) / 2296
  if (x > 82) return 1 - (96 - x) ** 2 / 2296
  return (x - 7) / 82
}
function heading(d) {
  return (
    (Math.PI / 2) * (-bend(d, turns[0]) + bend(d, turns[1]) + bend(d, turns[2]))
  )
}
const routeX = new Float64Array(6002),
  routeZ = new Float64Array(6002)
for (let i = 1; i < routeX.length; i++) {
  const a = heading(i - 0.5)
  routeX[i] = routeX[i - 1] + Math.sin(a)
  routeZ[i] = routeZ[i - 1] - Math.cos(a)
}
function coordinate(table, d) {
  const i = Math.floor(d)
  return table[i] + (table[i + 1] - table[i]) * (d - i)
}
const surfaces = ['Асфальт', 'Ожеледиця', 'Снігова каша', 'Замети']
const grip = [1, 0.32, 0.65, 0.46],
  resistance = [0, 0.4, 5, 22]
function surfaceAt(d, offset, weather, icy) {
  if (Math.abs(offset) > 5.65) return 3
  if (icy || weather === 1 || (d >= 4800 && d < 5100)) return 1
  return Math.abs(offset) > 4.2 || (weather === 0 && d % 500 > 325) ? 2 : 0
}
function acceleration(v, driveType, surface, gas, brake, hand) {
  const traction = grip[surface],
    power = driveType === 'AWD' ? 1.19 : driveType === 'RWD' ? 0.95 : 1
  const force = brake
    ? -48 * traction
    : gas
      ? (25 - 0.099 * v) * Math.min(1.1, traction * power)
      : -7
  return (
    force -
    resistance[surface] * Math.min(1, v / 45) -
    (hand ? 32 * traction : 0)
  )
}
if (typeof module !== 'undefined')
  module.exports = {
    navigation,
    heading,
    surfaceAt,
    acceleration,
    routeX,
    routeZ,
    stops,
  }
