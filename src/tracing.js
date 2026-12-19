// Ordered samples keep a scribble across the letter from completing a stroke.
export function sampleStroke(points, spacing = 4) {
  const samples = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing));
    for (let j = 1; j <= steps; j++) samples.push([a[0] + (b[0] - a[0]) * j / steps, a[1] + (b[1] - a[1]) * j / steps]);
  }
  return samples;
}

export function advanceStroke(samples, progress, point, tolerance = 25) {
  let next = progress;
  // Only the next short section counts, so jumping to the endpoint cannot win.
  for (let i = progress; i < Math.min(samples.length, progress + 7); i++) {
    if (Math.hypot(samples[i][0] - point[0], samples[i][1] - point[1]) <= tolerance) next = i;
  }
  return next;
}
