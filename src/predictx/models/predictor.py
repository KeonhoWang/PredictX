import joblib
import json
from pathlib import Path


# Locate the project root
PROJECT_ROOT = Path(__file__).resolve().parents[3]
MODEL_DIR = PROJECT_ROOT / "models"


# Load ensemble configuration
with open(MODEL_DIR / "ensemble_config.json", "r") as file:
    config = json.load(file)


# Load trained models
model_10 = joblib.load(
    MODEL_DIR / config["models"][0]
)

model_20 = joblib.load(
    MODEL_DIR / config["models"][1]
)


def predict_rul(X_10, X_20):
    prediction_10 = model_10.predict(X_10)
    prediction_20 = model_20.predict(X_20)

    prediction = (prediction_10 + prediction_20) / 2

    return prediction.clip(0, config["rul_cap"])