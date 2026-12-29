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
    record = 0,
    daylight = 4,
    updatedAt = 0,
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
    ![0, 1, 2, 3, 4].includes(daylight) ||
    !validCar(car) ||
    ![0, 1, 2].includes(weather) ||
    typeof passenger !== 'boolean' ||
    typeof paint !== 'string' ||
    !/^#[0-9a-f]{6}$/i.test(paint) ||
    ![money, distance, score, record, updatedAt].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER,
    )
  )
    throw Error('Пошкоджений сейв')
  return {
    distance,
    score,
    record,
    daylight,
    updatedAt,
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
