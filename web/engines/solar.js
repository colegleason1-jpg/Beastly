export function day(power, capacity, load) {
  const levels = []
  let charge = capacity / 2,
    unmet = 0
  for (let h = 0; h < 24; h++) {
    const sun = Math.max(0, Math.sin((Math.PI * (h - 5.5)) / 12))
    const net = charge + sun * power - load
    unmet += Math.max(0, -net)
    charge = Math.min(capacity, Math.max(0, net))
    levels.push(charge)
  }
  return { charge, unmet, levels }
}
