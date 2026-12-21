// Closed-form motion along the rail. Inputs and outputs use SI units.
function railRun({speed, angle, length, mu, mass}) {
  const slope = angle * Math.PI / 180
  const gravity = 9.81 * Math.sin(slope)
  const friction = 9.81 * mu * Math.cos(slope)
  const deceleration = gravity + friction
  const minimum = Math.sqrt(2 * deceleration * length)
  const cleared = speed >= minimum
  const travel = cleared ? length : speed ** 2 / (2 * deceleration)
  const exit = cleared ? Math.sqrt(Math.max(0, speed ** 2 - minimum ** 2)) : 0
  // Average speed also works when the rail is flat and frictionless.
  const duration = 2 * travel / (speed + exit)
  const total = mass * speed ** 2 / 2
  function at(time) {
    const t = Math.min(duration, Math.max(0, time))
    const velocity = t === duration ? exit : speed - deceleration * t
    const distance = t === duration ? travel : (speed + velocity) * t / 2
    return {
      velocity, distance, height: distance * Math.sin(slope),
      kinetic: mass * velocity ** 2 / 2,
      potential: mass * gravity * distance,
      heat: mass * friction * distance
    }
  }
  return {at, slope, duration, minimum, cleared, total, angle, length}
}
