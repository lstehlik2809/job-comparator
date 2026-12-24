# Compare job offers

[Open the app](https://lstehlik2809.github.io/job-comparator/) · [A bet on a new job](https://blog-about-people-analytics.netlify.app/posts/2023-06-28-job-comparator/) by Luděk Stehlík

Estimate how satisfied you might be with up to ten jobs. Choose the number of offers, use **Edit job** to switch between them, and enter a satisfaction range for each of nine factors. Set shared weights from 0 to 5, then run the comparison. **Try an example** loads three fictional offers. **How it works** includes the research references.

Open `docs/index.html` directly or serve the `docs` folder. There are no build steps, external libraries or server calls for calculations. Reloading clears all entries.

## Model

The model is Bayesian. Each factor starts from the same neutral prior, a normal distribution with mean 50 whose central 98% spans 0 to 100, so its standard deviation is 100 / (2 × 2.326). The entered range is the evidence. A range from L to H has a midpoint of (L + H) / 2 and a standard deviation of (H − L) / (2 × 2.326).

The posterior of a factor combines the prior and the evidence by precision, the reciprocal of variance. With width D = H − L, the evidence gets a share of k = 1 / (1 + (D / 100)²). The posterior mean is 50 + k × (midpoint − 50) and the posterior variance is k times the variance of the evidence. A narrow range moves its factor almost all the way to the midpoint, while a wide one leaves it closer to 50.

The overall mean is the average of the posterior means weighted by the personal weights. The factors are treated as independent, so the overall variance is the sum of squared weights times posterior variances divided by the squared sum of the weights. A narrow range therefore makes its own factor more certain without outweighing the others. A zero weight excludes the factor. At least one weight must be positive.

An exact value replaces the prior completely. The overall score is exact only when every included factor has an exact value. Each run generates 10,000 untruncated normal scores per job. The curves use Gaussian kernel smoothing, scaled to equal peak height. Dashed lines show the simulated quartiles. The table also gives the analytical mean and standard deviation.

Treat the estimates as a way to explore your assumptions and decide what to ask in an interview.
