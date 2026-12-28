import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { SensorReading } from "../api";

interface SensorChartProps {
  readings: SensorReading[];
  sensorName: string;
}

function SensorChart({ readings, sensorName }: SensorChartProps) {
  const chartData = readings.map((reading) => ({
    cycle: reading.time_in_cycles,
    value: reading[sensorName as keyof SensorReading] as number,
  }));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-white">
          {sensorName.replace("_", " ").toUpperCase()}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Sensor measurements over engine cycles
        </p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="cycle"
              stroke="#94a3b8"
              tick={{ fontSize: 11 }}
              label={{
                value: "Engine Cycle",
                position: "insideBottom",
                offset: -5,
                fill: "#94a3b8",
                fontSize: 11,
              }}
            />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} width={65} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#f8fafc",
              }}
              labelStyle={{ color: "#94a3b8" }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#22d3ee"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SensorChart;
