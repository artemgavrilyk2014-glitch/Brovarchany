function migrate(raw = {}) {
  if (
    !raw ||
    typeof raw !== 'object' ||
    Array.isArray(raw) ||
    ![undefined, 1, 2].includes(raw.saveVersion)
  )
    throw Error('Невідома версія сейва')
  const {
    distance = 0,
    score = 0,
    car = 0,
    paint = '#ec643b',
    weather = 0,
    passenger = true,
    money = raw.cash ?? 0,
    garage = raw.cars ?? [0],
  } = raw
  const validCar = (id) => Number.isInteger(id) && id >= 0 && id < 10
  if (
    !Array.isArray(garage) ||
    !garage.every(validCar) ||
    !validCar(car) ||
    ![0, 1, 2].includes(weather) ||
    typeof passenger !== 'boolean' ||
    typeof paint !== 'string' ||
    !/^#[0-9a-f]{6}$/i.test(paint) ||
    ![money, distance, score].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER,
    )
  )
    throw Error('Пошкоджений сейв')
  return {
    distance,
    score,
    car,
    paint,
    weather,
    passenger,
    money,
    garage: [...new Set(garage)],
    saveVersion: 2,
  }
}
if (typeof module !== 'undefined') module.exports = migrate
