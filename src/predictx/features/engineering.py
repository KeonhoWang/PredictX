import pandas as pd


TEMPORAL_SENSORS = [
    "sensor_9",
    "sensor_11",
    "sensor_4",
    "sensor_14",
    "sensor_12",
    "sensor_7",
    "sensor_15",
    "sensor_2",
    "sensor_13",
    "sensor_21",
]


def create_temporal_features(df, window):
    df = df.sort_values(
        ["unit_number", "time_in_cycles"]
    ).copy()

    for sensor in TEMPORAL_SENSORS:
        grouped = df.groupby("unit_number")[sensor]

        df[f"{sensor}_rolling_mean"] = grouped.transform(
            lambda x: x.rolling(
                window=window,
                min_periods=1
            ).mean()
        )

        df[f"{sensor}_rolling_std"] = grouped.transform(
            lambda x: x.rolling(
                window=window,
                min_periods=2
            ).std()
        ).fillna(0)

        df[f"{sensor}_difference"] = (
            grouped.diff().fillna(0)
        )

    return df