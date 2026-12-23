# Compare job offers

[Open the app](https://lstehlik2809.github.io/job-comparator/) · [A bet on a new job](https://blog-about-people-analytics.netlify.app/posts/2023-06-28-job-comparator/) by Luděk Stehlík

Estimate how satisfied you might be with up to ten jobs. Choose the number of offers, use **Edit job** to switch between them, and enter a satisfaction range for each of nine factors. Set shared weights from 0 to 5, then run the comparison. **Try an example** loads three fictional offers. **How it works** includes the research references.

Open `docs/index.html` directly or serve the `docs` folder. There are no build steps, external libraries or server calls for calculations. Reloading clears all entries.

## Model

A range from L to H gives a midpoint of (L + H) / 2 and a standard deviation of (H − L) / (2 × 2.326). Precision is the reciprocal of variance. The overall mean uses the product of precision and personal weight. The overall variance is the reciprocal of the sum of precisions over positive-weight factors. A zero weight excludes the factor. At least one weight must be positive.

An exact value represents a point mass. If several active ranges have zero width, the app uses their weighted average as the common-width limit. Each run generates 10,000 untruncated normal scores per job. The curves use Gaussian kernel smoothing, scaled to equal peak height. Dashed lines show the simulated quartiles. The table also gives the analytical mean and standard deviation.

Treat the estimates as a way to explore your assumptions and decide what to ask in an interview.
