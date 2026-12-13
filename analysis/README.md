# S_NAr held-out pilot

Source: Dalland et al., Reaction Chemistry & Engineering (2026), DOI
10.1039/D6RE00214E; processed time–concentration workbook C1_E1.xlsx at
https://github.com/ddalland/SAKE/blob/7d729e4504508b433cd02e6d033e05a6b5a93a5d/SAKE%20datasets/C1_E1.xlsx.

For independent reproduction, place the workbook in `data/C1_E1.xlsx`, install
numpy, pandas, scipy and openpyxl in a suitable Python environment, and run
`python snar_pilot.py` from that working directory. The script compares two
empirical rate laws, weighting the two training segments equally by mean
squared error and not using future segments to estimate rate coefficients.
Both later predictions condition on the first measured concentrations of
that segment, exclude that first time from scoring, and freeze coefficients.
No segment is an independent chemical replicate. No uncertainty or
mechanistic identification is claimed from individual sample points.
