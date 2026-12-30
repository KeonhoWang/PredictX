const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export interface HealthResponse {
  status: string;
}

export interface SensorReading {
  unit_number: number;
  time_in_cycles: number;
  op_setting_1: number;
  op_setting_2: number;
  op_setting_3: number;
  [key: `sensor_${number}`]: number;
}

export interface PredictionResponse {
  unit_number: number;
  latest_cycle: number;
  predicted_rul: number;
  unit: string;
}

export async function checkAPIHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error("Unable to connect to PredictX API.");
  }

  return response.json();
}

export async function predictRUL(
  readings: SensorReading[],
): Promise<PredictionResponse> {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ readings }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Prediction failed.");
  }

  return data;
}
