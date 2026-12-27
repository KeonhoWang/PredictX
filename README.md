# PredictX — AI Predictive Maintenance

An AI-powered predictive maintenance system that estimates the Remaining Useful Life (RUL) of turbofan engines using machine learning and historical sensor measurements.

## Overview

PredictX uses NASA's C-MAPSS FD001 dataset to develop machine learning models capable of estimating how many operating cycles remain before an engine reaches its end of life.

The project explores sensor-based degradation analysis, temporal feature engineering, gradient boosting, and ensemble learning.

## Key Features

- Turbofan engine sensor data analysis
- Temporal feature engineering using rolling statistics
- Multiple machine learning model experiments
- Two-model Gradient Boosting ensemble
- Engine-level RUL predictions
- Official NASA test dataset evaluation

## Model Performance

Evaluated on the 100 official NASA FD001 test engines.

| Metric | Ensemble Performance |
| ------ | -------------------: |
| MAE    |     **12.19 cycles** |
| RMSE   |     **17.47 cycles** |
| R²     |           **0.8099** |

The ensemble combines two HistGradientBoostingRegressor models using 10-cycle and 20-cycle rolling windows.

## Technology Stack

- Python
- Pandas and NumPy
- Scikit-learn
- Matplotlib and Seaborn
- Joblib
- Jupyter Notebook

## Project Structure

```text
PredictX/
├── data/
│   ├── raw/
│   └── processed/
├── docs/
│   └── model_evaluation.md
├── models/
│   ├── predictx_gb_window10.joblib
│   ├── predictx_gb_window20.joblib
│   └── ensemble_config.json
├── notebooks/
│   └── 01_data_exploration.ipynb
├── src/
│   └── predictx/
│       ├── data/
│       ├── features/
│       ├── models/
│       └── api/
├── tests/
├── README.md
└── requirements.txt
```

## Dataset

NASA C-MAPSS FD001 turbofan engine degradation dataset.

The dataset includes:

- 100 training engines
- 100 test engines
- 21 sensor measurements
- 3 operational settings

## Current Development Status

- [x] Dataset preparation
- [x] Exploratory data analysis
- [x] Baseline model development
- [x] Hyperparameter experiments
- [x] Temporal feature engineering
- [x] Ensemble model development
- [x] Official NASA test evaluation
- [x] Final model training and saving
- [x] Model evaluation documentation
- [ ] Prediction API development
- [ ] Frontend dashboard
- [ ] Integration testing

## Limitations

PredictX is currently a research and portfolio prototype. Its predictions should not be used as the sole basis for real-world maintenance decisions.

Further evaluation, uncertainty estimation, and operational validation are required before industrial use.

## License

Dataset and project licensing information should be reviewed before redistribution.
