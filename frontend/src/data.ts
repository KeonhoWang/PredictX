import type { SensorReading } from "./api";

export async function loadSampleEngine(
  engineId: number,
): Promise<SensorReading[]> {
  const response = await fetch(`/samples/engine_${engineId}.json`);

  if (!response.ok) {
    throw new Error(`Sample data for Engine ${engineId} not found.`);
  }

  const data = await response.json();

  return data.readings;
}
