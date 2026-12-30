
import os

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from predictx.models.inference import predict_engine_rul


app = FastAPI(
    title="PredictX API",
    description="AI-powered predictive maintenance and RUL prediction.",
    version="1.0.0",
)


# Configure allowed frontend origins.
# Multiple origins can be separated by commas.
origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)

allowed_origins = [
    origin.strip()
    for origin in origins.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    readings: list[dict[str, float]]


@app.get("/")
def home():
    return {
        "message": "Welcome to PredictX API",
        "status": "running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }


@app.post("/predict")
def predict(request: PredictRequest):
    try:
        df = pd.DataFrame(request.readings)

        required_columns = (
            ["unit_number", "time_in_cycles"]
            + [f"op_setting_{i}" for i in range(1, 4)]
            + [f"sensor_{i}" for i in range(1, 22)]
        )

        if df.empty:
            raise ValueError(
                "At least one sensor reading is required."
            )

        missing = set(required_columns) - set(df.columns)

        if missing:
            raise ValueError(
                f"Missing required columns: {sorted(missing)}"
            )

        if df["unit_number"].nunique() != 1:
            raise ValueError(
                "Only one engine can be predicted per request."
            )

        if df[required_columns].isnull().any().any():
            raise ValueError(
                "Sensor readings cannot contain missing values."
            )

        if not df[required_columns].map(
            lambda value: isinstance(value, (int, float))
        ).all().all():
            raise ValueError(
                "All sensor readings must be numeric."
            )

        if (df["time_in_cycles"] <= 0).any():
            raise ValueError(
                "Cycle numbers must be positive."
            )

        if df["time_in_cycles"].duplicated().any():
            raise ValueError(
                "Duplicate cycle numbers are not allowed."
            )

        if not df["time_in_cycles"].is_monotonic_increasing:
            raise ValueError(
                "Readings must be ordered by cycle number."
            )

        prediction = predict_engine_rul(df)

        return {
            "unit_number": int(df["unit_number"].iloc[0]),
            "latest_cycle": int(df["time_in_cycles"].max()),
            "predicted_rul": round(prediction, 2),
            "unit": "cycles",
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )
