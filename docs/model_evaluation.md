# PredictX — Model Evaluation

## 1. Project Overview

PredictX is a predictive-maintenance machine learning project designed to estimate the Remaining Useful Life (RUL) of turbofan engines using NASA C-MAPSS FD001 data.

The system uses sensor measurements and temporal features to estimate how many operating cycles remain before an engine reaches its end of life.

## 2. Dataset

- Dataset: NASA C-MAPSS FD001
- Training observations: 20,631
- Official test observations: 13,096
- Training engines: 100
- Test engines: 100
- Original features: 24
- Engineered features: 54
- RUL cap: 125 cycles

## 3. Feature Engineering

Temporal features were generated for 10 selected sensors:

- Rolling mean
- Rolling standard deviation
- Difference from the previous cycle

Two rolling-window configurations were evaluated:

- 10-cycle window
- 20-cycle window

All temporal features use current and historical observations only.

## 4. Model Architecture

Two HistGradientBoostingRegressor models were trained independently.

| Model                     | Rolling Window |
| ------------------------- | -------------: |
| Gradient Boosting Model 1 |      10 cycles |
| Gradient Boosting Model 2 |      20 cycles |

An ensemble combines their predictions using simple averaging:

Prediction = (Model 1 + Model 2) / 2

## 5. Official Test Evaluation

Evaluation was performed on the 100 official NASA test engines.

| Metric | 10-cycle GB | 20-cycle GB |   Ensemble |
| ------ | ----------: | ----------: | ---------: |
| MAE    |       12.70 |       12.79 |  **12.19** |
| RMSE   |       18.18 |       17.76 |  **17.47** |
| R²     |      0.7941 |      0.8035 | **0.8099** |

The ensemble achieved the strongest overall performance.

## 6. Category-Level Evaluation

| RUL Category     |   MAE | Mean Error | Samples |
| ---------------- | ----: | ---------: | ------: |
| Critical (0–30)  |  9.28 |      +7.94 |      25 |
| Moderate (31–75) | 16.45 |      +8.49 |      18 |
| Healthy (76–125) | 12.12 |      -0.52 |      57 |

Positive mean error indicates RUL overestimation.

The model shows a tendency to overestimate remaining useful life in critical and moderate categories.

## 7. Final Model Artifacts

The final models were retrained using all 20,631 training observations.

Saved files:

- `models/predictx_gb_window10.joblib`
- `models/predictx_gb_window20.joblib`
- `models/ensemble_config.json`

Both saved models were successfully reloaded and verified to accept 54 input features.

## 8. Limitations and Future Improvements

- Critical-engine RUL overestimation requires further investigation.
- Evaluation is based on 100 official test engines.
- More robust validation across additional operating conditions and datasets is needed.
- Prediction uncertainty should be considered before any real maintenance decisions.
- The current model is a research and portfolio prototype, not a certified industrial maintenance system.
