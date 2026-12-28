
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd

from predictx.models.inference import predict_engine_rul
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="PredictX API",
    description="AI-powered predictive maintenance and RUL prediction.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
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

        # Check for empty input
        if df.empty:
            raise ValueError(
                "At least one sensor reading is required."
            )

        # Check required columns
        missing = set(required_columns) - set(df.columns)

        if missing:
            raise ValueError(
                f"Missing required columns: {sorted(missing)}"
            )

        # Check that only one engine is provided
        if df["unit_number"].nunique() != 1:
            raise ValueError(
                "Only one engine can be predicted per request."
            )

        # Check missing values
        if df[required_columns].isnull().any().any():
            raise ValueError(
                "Sensor readings cannot contain missing values."
            )

        # Check numeric values
        if not df[required_columns].map(
            lambda value: isinstance(value, (int, float))
        ).all().all():
            raise ValueError(
                "All sensor readings must be numeric."
            )

        # Check positive cycle numbers
        if (df["time_in_cycles"] <= 0).any():
            raise ValueError(
                "Cycle numbers must be positive."
            )

        # Check duplicate cycles
        if df["time_in_cycles"].duplicated().any():
            raise ValueError(
                "Duplicate cycle numbers are not allowed."
            )

        # Check chronological order
        if not df["time_in_cycles"].is_monotonic_increasing:
            raise ValueError(
                "Readings must be ordered by cycle number."
            )

        # Generate prediction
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
            detail=str(error)
        )
