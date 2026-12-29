export function drawGarden(ctx, degrees, k, depth) {
  const angle = (degrees * Math.PI) / 180
  function branch(length, d) {
    ctx.save()
    ctx.lineWidth = 0.8 + d * d * 0.09
    ctx.strokeStyle = 'hsl(' + (86 + d * 8) + ' 46% ' + (80 - d * 4) + '%)'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -length)
    ctx.stroke()
    ctx.translate(0, -length)
    if (d > 1) {
      ctx.rotate(-angle)
      branch(length * k, d - 1)
      ctx.rotate(2 * angle)
      branch(length * k, d - 1)
    }
    ctx.restore()
  }
  ctx.fillStyle = '#081b19'
  ctx.fillRect(0, 0, 1000, 820)
  ctx.save()
  ctx.translate(500, 780)
  branch((740 * (1 - k)) / (1 - k ** depth), depth)
  ctx.restore()
}
