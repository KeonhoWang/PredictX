# PredictX — AI Predictive Maintenance

An AI-powered predictive maintenance system that estimates the Remaining Useful Life (RUL) of turbofan engines using machine learning and historical sensor measurements.

**Live Demo:** [https://predict-x-pi.vercel.app](https://predict-x-pi.vercel.app)
**Backend API:** [https://predictx-itlc.onrender.com](https://predictx-itlc.onrender.com)
**API Health:** [https://predictx-itlc.onrender.com/health](https://predictx-itlc.onrender.com/health)

## Overview

PredictX is a full-stack machine learning application designed to estimate how many operating cycles remain before a turbofan engine reaches the end of its useful life.

The project uses NASA's C-MAPSS FD001 dataset and explores sensor-based degradation analysis, temporal feature engineering, gradient boosting, and ensemble learning.

The trained models are integrated into a FastAPI backend and an interactive React dashboard, allowing users to select sample engines and obtain RUL predictions based on historical sensor readings.

## Key Features

- Turbofan engine sensor data analysis
- Temporal feature engineering using rolling statistics
- Multiple machine learning model experiments
- Two-model HistGradientBoostingRegressor ensemble
- Engine-level Remaining Useful Life predictions
- Interactive React dashboard
- Sensor measurement visualization
- REST API built with FastAPI
- Automated backend tests
- Official NASA test dataset evaluation
- Cloud deployment using Render and Vercel

## Live Application

The application provides an interactive dashboard where users can:

- Select from 100 sample turbofan engines.
- Generate Remaining Useful Life predictions.
- View the latest engine operating cycle.
- Explore historical sensor measurements.
- Monitor backend API connectivity.

## Model Performance

The final ensemble was evaluated using the 100 official NASA FD001 test engines.

| Metric | Test Performance |
| ------ | ---------------: |
| MAE    | **12.19 cycles** |
| RMSE   | **17.47 cycles** |
| R²     |       **0.8099** |

The ensemble combines two HistGradientBoostingRegressor models using 10-cycle and 20-cycle rolling windows, with equal weighting.

Predictions are capped at 125 cycles.

The reported metrics are from the official test evaluation of the development models. The final saved models were subsequently retrained using the complete training dataset.

For detailed evaluation results, see [Model Evaluation](docs/model_evaluation.md).

## Technology Stack

**Machine Learning & Data Science**

- Python
- Pandas
- NumPy
- Scikit-learn
- Joblib
- Jupyter Notebook

**Backend**

- FastAPI
- Uvicorn
- Pydantic

**Frontend**

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts

**Testing & Deployment**

- Pytest
- Git and GitHub
- Render (Backend)
- Vercel (Frontend)

## Machine Learning Approach

The development process included:

1. Exploratory data analysis of the NASA C-MAPSS dataset.
2. Engine-level training and validation splitting.
3. Baseline Random Forest model development.
4. Hyperparameter optimization using GroupKFold cross-validation.
5. Remaining Useful Life target capping at 125 cycles.
6. Temporal feature engineering using rolling means, rolling standard deviations, and cycle-to-cycle differences.
7. HistGradientBoostingRegressor experiments using different rolling windows.
8. Equal-weight ensemble development.
9. Final evaluation using the official NASA test dataset.

## Project Structure

```text
PredictX/
├── data/
│   ├── raw/
│   └── processed/
├── docs/
│   ├── figures/
│   └── model_evaluation.md
├── models/
│   ├── predictx_gb_window10.joblib
│   ├── predictx_gb_window20.joblib
│   └── ensemble_config.json
├── notebooks/
│   └── 01_data_exploration.ipynb
├── src/
│   └── predictx/
│       ├── api/
│       ├── data/
│       ├── features/
│       └── models/
├── frontend/
│   ├── public/
│   └── src/
├── tests/
├── README.md
└── requirements.txt
```

## Dataset

**NASA C-MAPSS FD001 Turbofan Engine Degradation Dataset**

The dataset contains:

- 100 training engines
- 100 test engines
- 21 sensor measurements
- 3 operational settings
- Multivariate time-series operating data

The official test dataset includes separate Remaining Useful Life labels for evaluating predictions.

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/KeonhoWang/PredictX.git
cd PredictX
```

### 2. Create a Python environment

```bash
python -m venv .venv
source .venv/bin/activate
```

### 3. Install backend dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the backend

```bash
uvicorn predictx.api.main:app --app-dir src --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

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
- [x] FastAPI prediction backend
- [x] Automated backend tests
- [x] React and TypeScript dashboard
- [x] Sensor measurement visualization
- [x] Frontend/backend integration
- [x] GitHub repository setup
- [x] Backend deployment on Render
- [x] Frontend deployment on Vercel

## Limitations

PredictX is a research and portfolio prototype.

The model's predictions are based on the NASA C-MAPSS FD001 dataset and may not generalize to different engine types or real-world operating environments.

Additional evaluation, uncertainty estimation, and operational validation are necessary before any industrial deployment.

Predictions should not be used as the sole basis for real-world maintenance decisions.

## License

Dataset and project licensing information should be reviewed before redistribution.
