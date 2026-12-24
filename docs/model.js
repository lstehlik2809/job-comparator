"use strict";

// Weighted average of the range midpoints. Ranges are treated as independent,
// so they set the uncertainty of the score and never a factor's influence on it.
function estimate(ranges, weights) {
  let total = 0, sum = 0, squares = 0;
  ranges.forEach(([low, high], i) => {
    const w = weights[i];
    total += w;
    sum += w * (low + high) / 2;
    squares += (w * (high - low) / 4.652) ** 2;
  });
  return total ? { mean: sum / total, variance: squares / total ** 2 } : null;
}

function simulate({ mean, variance }) {
  const sd = Math.sqrt(variance);
  const samples = new Float64Array(10000);
  for (let i = 0; i < samples.length; i += 2) {
    const radius = sd * Math.sqrt(-2 * Math.log(1 - Math.random()));
    const angle = 2 * Math.PI * Math.random();
    samples[i] = mean + radius * Math.cos(angle);
    samples[i+1] = mean + radius * Math.sin(angle);
  }
  samples.sort();
  const quartiles = [.25,.5,.75].map(q => {
    const pos = (samples.length - 1) * q;
    const i = Math.floor(pos);
    return samples[i] + (pos-i) * (samples[i+1]-samples[i]);
  });
  return { mean, sd, samples, quartiles };
}

// Gaussian kernel density on a fine grid, using binned observations.
function density({ samples, sd, mean }) {
  if (!sd) return [[mean, 1]];
  const h = .9 * sd * samples.length ** (-.2);
  const step = h / 8;
  const start = samples[0] - 4*h;
  const bins = new Float64Array(Math.ceil((samples.at(-1)-start)/step)+34);
  for (const x of samples) bins[Math.round((x-start)/step)]++;
  const kernel = Array.from({length:65}, (_,i) => Math.exp(-.5*((i-32)/8)**2));
  const values = Array.from(bins, (_,i) => kernel.reduce((v,k,j) => v+k*(bins[i+j-32] || 0), 0));
  const peak = Math.max(...values);
  return values.map((v,i) => [start+i*step, v/peak]);
}
