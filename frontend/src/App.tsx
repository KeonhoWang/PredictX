import { useEffect, useState } from "react";
import { checkAPIHealth, predictRUL } from "./api";
import type { PredictionResponse, SensorReading } from "./api";
import { loadSampleEngine } from "./data";
import SensorChart from "./components/SensorChart";

function App() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [apiOnline, setApiOnline] = useState(false);

  const [engineId, setEngineId] = useState("1");
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [predictionError, setPredictionError] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);

  const [engineReadings, setEngineReadings] = useState<SensorReading[]>([]);
  const [selectedSensor, setSelectedSensor] = useState("sensor_9");

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const result = await checkAPIHealth();
        setApiStatus(result.status);
        setApiOnline(true);
      } catch {
        setApiStatus("Offline");
        setApiOnline(false);
      }
    };

    checkHealth();

    const interval = setInterval(checkHealth, 10000);

    return () => clearInterval(interval);
  }, []);

  const handlePrediction = async () => {
    const id = Number(engineId);

    if (!Number.isInteger(id) || id < 1 || id > 100) {
      setPredictionError("Please enter an engine ID between 1 and 100.");
      return;
    }

    setIsPredicting(true);
    setPrediction(null);
    setPredictionError("");
    setEngineReadings([]);

    try {
      const readings = await loadSampleEngine(id);

      setEngineReadings(readings);

      const result = await predictRUL(readings);

      setPrediction(result);
    } catch (error) {
      setPredictionError(
        error instanceof Error ? error.message : "Prediction failed.",
      );
      setEngineReadings([]);
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-800 bg-slate-900 p-6 md:block">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Predict<span className="text-cyan-400">X</span>
        </h1>

        <p className="mt-2 text-xs text-slate-500">PREDICTIVE MAINTENANCE</p>

        <nav className="mt-12 space-y-2">
          <div className="rounded-lg bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-400">
            Dashboard
          </div>

          <div className="rounded-lg px-4 py-3 text-sm text-slate-400">
            Engine Monitoring
          </div>

          <div className="rounded-lg px-4 py-3 text-sm text-slate-400">
            Predictions
          </div>

          <div className="rounded-lg px-4 py-3 text-sm text-slate-400">
            Model Performance
          </div>
        </nav>

        <div className="absolute bottom-6 left-6 text-xs text-slate-600">
          PredictX v1.0.0
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-800 px-8 py-6">
          <div>
            <h2 className="text-xl font-semibold">Dashboard</h2>
            <p className="mt-1 text-sm text-slate-500">
              Predictive maintenance overview
            </p>
          </div>

          <div
            className={`rounded-full border px-4 py-2 text-xs ${
              apiOnline
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : "border-red-500/20 bg-red-500/10 text-red-400"
            }`}
          >
            API: {apiStatus}
          </div>
        </header>

        <div className="space-y-8 p-8">
          {/* Welcome */}
          <section>
            <h2 className="text-2xl font-semibold">Engine Health Overview</h2>

            <p className="mt-2 text-sm text-slate-400">
              Monitor engine performance and estimate remaining useful life.
            </p>
          </section>

          {/* Overview Cards */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Monitored Engines",
                value: "100",
                detail: "NASA FD001 dataset",
              },
              {
                label: "Latest Predicted RUL",
                value: prediction ? prediction.predicted_rul.toFixed(2) : "—",
                detail: prediction ? "Cycles remaining" : "Awaiting prediction",
              },
              {
                label: "Model MAE",
                value: "12.19",
                detail: "Cycles · Official test set",
              },
              {
                label: "Model R²",
                value: "0.8099",
                detail: "Official test set",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <p className="text-sm text-slate-400">{item.label}</p>
                <p className="mt-4 text-3xl font-semibold">{item.value}</p>
                <p className="mt-2 text-xs text-slate-500">{item.detail}</p>
              </div>
            ))}
          </section>

          {/* Prediction and Model Information */}
          <section className="grid gap-5 xl:grid-cols-2">
            {/* Prediction Panel */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-semibold">RUL Prediction</h3>

              <p className="mt-2 text-sm text-slate-400">
                Estimate the remaining useful life of an engine using its
                historical sensor readings.
              </p>

              <div className="mt-6">
                <label htmlFor="engineId" className="text-sm text-slate-400">
                  Engine ID (1–100)
                </label>

                <input
                  id="engineId"
                  type="number"
                  min="1"
                  max="100"
                  value={engineId}
                  onChange={(e) => setEngineId(e.target.value)}
                  placeholder="Enter engine ID"
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <button
                onClick={handlePrediction}
                disabled={isPredicting || !apiOnline}
                className="mt-5 w-full rounded-lg bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPredicting
                  ? "Analyzing Engine..."
                  : "Predict Remaining Useful Life"}
              </button>

              {predictionError && (
                <div className="mt-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  {predictionError}
                </div>
              )}

              {prediction && (
                <div className="mt-6 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-5">
                  <p className="text-sm text-slate-400">Prediction Result</p>

                  <p className="mt-3 text-4xl font-bold text-cyan-400">
                    {prediction.predicted_rul.toFixed(2)}
                    <span className="ml-2 text-base font-normal text-slate-400">
                      cycles
                    </span>
                  </p>

                  <div className="mt-5 space-y-3 border-t border-slate-800 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Engine ID</span>
                      <span>{prediction.unit_number}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Latest Cycle</span>
                      <span>{prediction.latest_cycle}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Prediction Unit</span>
                      <span>{prediction.unit}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Model Information */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-semibold">Model Information</h3>

              <div className="mt-6 space-y-5">
                {[
                  ["Algorithm", "HistGradientBoosting"],
                  ["Ensemble", "50/50 Averaging"],
                  ["Rolling Windows", "10 / 20 cycles"],
                  ["RUL Cap", "125 cycles"],
                  ["Dataset", "NASA C-MAPSS FD001"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <span className="text-sm text-slate-400">{label}</span>

                    <span className="text-right text-sm font-medium">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Sensor Monitoring */}
          {engineReadings.length > 0 && (
            <section className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold">Sensor Monitoring</h2>

                <p className="mt-2 text-sm text-slate-400">
                  Historical sensor measurements for Engine {engineId}.
                </p>
              </div>

              <div className="max-w-sm">
                <label
                  htmlFor="sensorSelect"
                  className="text-sm text-slate-400"
                >
                  Select Sensor
                </label>

                <select
                  id="sensorSelect"
                  value={selectedSensor}
                  onChange={(e) => setSelectedSensor(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
                >
                  {Array.from({ length: 21 }, (_, index) => (
                    <option key={index + 1} value={`sensor_${index + 1}`}>
                      Sensor {index + 1}
                    </option>
                  ))}
                </select>
              </div>

              <SensorChart
                readings={engineReadings}
                sensorName={selectedSensor}
              />

              <p className="text-xs text-slate-500">
                Showing {engineReadings.length} historical readings across
                Engine {engineId}'s available cycles.
              </p>
            </section>
          )}

          {/* Model Performance */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-semibold">Official Test Performance</h3>

            <p className="mt-2 text-sm text-slate-400">
              Evaluation across 100 unseen test engines.
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {[
                ["MAE", "12.19", "Cycles"],
                ["RMSE", "17.47", "Cycles"],
                ["R² Score", "0.8099", "Official test set"],
              ].map(([label, value, detail]) => (
                <div key={label}>
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="mt-2 text-2xl font-semibold">{value}</p>
                  <p className="text-xs text-slate-500">{detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-slate-800 pt-6 text-center text-xs text-slate-600">
            PredictX · AI-powered predictive maintenance · NASA C-MAPSS FD001
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
