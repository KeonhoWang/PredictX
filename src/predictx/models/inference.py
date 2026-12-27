import pandas as pd

from predictx.features.engineering import create_temporal_features
from predictx.models.predictor import predict_rul, model_10, model_20


def predict_engine_rul(df):
    """
    Predict remaining useful life for one engine
    using its historical sensor readings.
    """

    if df.empty:
        raise ValueError("Input data cannot be empty.")

    if df["unit_number"].nunique() != 1:
        raise ValueError("Input must contain data for exactly one engine.")

    # Generate features for both rolling windows
    features_10 = create_temporal_features(df, window=10)
    features_20 = create_temporal_features(df, window=20)

    # Select the exact feature columns used during training
    X_10 = features_10[model_10.feature_names_in_].iloc[[-1]]
    X_20 = features_20[model_20.feature_names_in_].iloc[[-1]]

    # Generate ensemble prediction
    prediction = predict_rul(X_10, X_20)

    return float(prediction[0])