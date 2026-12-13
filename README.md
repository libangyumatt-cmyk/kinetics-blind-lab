# Kinetics Blind Lab

An interactive browser lab for distinguishing chemical kinetic models. The seven main levels cover intervention design, rate-law predictions, sampling budgets, adaptive sampling, Bayesian updating, branching, and reversible pathways. Two bonus experiments cover model checking on held-out observations and published SNAr data.

## Run locally

Serve the static files from the repository root. No JavaScript packages or build step are required.

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000/ in a browser. Level 7 includes the sampling notebook: set a first-reading forecast, plan two sample times, and keep, revise, or drop the second after the first reading.

## Tests

```sh
node --test tests/*.test.cjs
```

## Data and reproducibility

The main levels and the model-checking bonus use synthetic teaching data. The SNAr bonus uses processed concentration data by Dalland et al. ([paper](https://doi.org/10.1039/D6RE00214E)); see [analysis/README.md](analysis/README.md) for the source workbook and how to reproduce the model fits. The original workbook is not bundled.
