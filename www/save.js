function migrate(raw = {}) {
  if (
    !raw ||
    typeof raw !== 'object' ||
    Array.isArray(raw) ||
    ![undefined, 1, 2].includes(raw.saveVersion)
  )
    throw Error('Невідома версія сейва')
  const money = raw.money ?? raw.cash ?? 0,
    garage = raw.garage ?? raw.cars ?? [0]
  if (!Array.isArray(garage) || !Number.isFinite(money))
    throw Error('Пошкоджений сейв')
  return {
    distance: 0,
    score: 0,
    car: 0,
    paint: '#ec643b',
    weather: 0,
    passenger: true,
    ...raw,
    money,
    garage,
    saveVersion: 2,
  }
}
if (typeof module !== 'undefined') module.exports = migrate
