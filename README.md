# Compare job offers

[Open the app](https://lstehlik2809.github.io/job-comparator/) · [A bet on a new job](https://blog-about-people-analytics.netlify.app/posts/2023-06-28-job-comparator/) by Luděk Stehlík

Estimate how satisfied you might be with up to ten jobs. Choose the number of offers, use **Edit job** to switch between them, and enter a satisfaction range for each of nine factors. Set shared weights from 0 to 5, then run the comparison. **Try an example** loads three fictional offers. **How it works** includes the research references.

Open `docs/index.html` directly or serve the `docs` folder. There are no build steps, external libraries or server calls for calculations. Reloading clears all entries.

## Model

A range from L to H gives a midpoint of (L + H) / 2 and a standard deviation of (H − L) / (2 × 2.326). The overall mean is the average of the midpoints weighted by the personal weights. The factors are treated as independent, so the overall variance is the sum of squared products of weight and standard deviation divided by the squared sum of the weights. A range therefore sets the uncertainty of a score and never a factor's influence on it. A zero weight excludes the factor. At least one weight must be positive.

Until December 2026 the app, like the original Shiny version, also weighted factors by precision. A single narrow range could then outweigh all the others. Scores from the two versions are not comparable.

An exact value represents a point mass. The overall score is exact only when every included factor has an exact value. Each run generates 10,000 untruncated normal scores per job. The curves use Gaussian kernel smoothing, scaled to equal peak height. Dashed lines show the simulated quartiles. The table also gives the analytical mean and standard deviation.

Treat the estimates as a way to explore your assumptions and decide what to ask in an interview.
