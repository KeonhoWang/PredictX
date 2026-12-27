
import pytest
from fastapi.testclient import TestClient

from predictx.api.main import app

client = TestClient(app)


def create_valid_reading(cycle=1, engine=1):
    reading = {
        "unit_number": engine,
        "time_in_cycles": cycle,
        "op_setting_1": 0.1,
        "op_setting_2": 0.2,
        "op_setting_3": 100.0,
    }

    for i in range(1, 22):
        reading[f"sensor_{i}"] = 100.0

    return reading


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_valid_prediction(monkeypatch):
    from predictx.api import main

    monkeypatch.setattr(
        main,
        "predict_engine_rul",
        lambda df: 42.5
    )

    payload = {
        "readings": [
            create_valid_reading(cycle=1),
            create_valid_reading(cycle=2),
        ]
    }

    response = client.post("/predict", json=payload)

    assert response.status_code == 200
    assert response.json()["predicted_rul"] == 42.5
    assert response.json()["unit_number"] == 1


def test_missing_columns():
    payload = {
        "readings": [
            {
                "unit_number": 1,
                "time_in_cycles": 1,
            }
        ]
    }

    response = client.post("/predict", json=payload)

    assert response.status_code == 400
    assert "Missing required columns" in response.json()["detail"]


def test_duplicate_cycles():
    reading = create_valid_reading(cycle=1)

    payload = {
        "readings": [
            reading,
            reading.copy(),
        ]
    }

    response = client.post("/predict", json=payload)

    assert response.status_code == 400
    assert "Duplicate cycle numbers" in response.json()["detail"]


def test_multiple_engines():
    payload = {
        "readings": [
            create_valid_reading(cycle=1, engine=1),
            create_valid_reading(cycle=2, engine=2),
        ]
    }

    response = client.post("/predict", json=payload)

    assert response.status_code == 400
    assert "Only one engine" in response.json()["detail"]


def test_unordered_cycles():
    payload = {
        "readings": [
            create_valid_reading(cycle=2),
            create_valid_reading(cycle=1),
        ]
    }

    response = client.post("/predict", json=payload)

    assert response.status_code == 400
    assert "ordered by cycle number" in response.json()["detail"]
