"use client";

import { useState } from "react";
import { Gauge, Zap, Flame, Award, ChevronDown, ChevronUp } from "lucide-react";

interface SpeedTrapRecord {
  pos: number;
  driver: string;
  name: string;
  team: string;
  teamColor: string;
  stSpeed: number; // Speed trap at end of main straight (km/h)
  i1Speed: number; // Intermediate 1
  i2Speed: number; // Intermediate 2
  flSpeed: number; // Finish line speed
  deltaToFastest: number; // km/h
}

const SPEED_DATA_2026: SpeedTrapRecord[] = [
  { pos: 1, driver: "HAM", name: "Lewis Hamilton", team: "Ferrari", teamColor: "#e10600", stSpeed: 354.8, i1Speed: 312.4, i2Speed: 298.5, flSpeed: 301.2, deltaToFastest: 0.0 },
  { pos: 2, driver: "RUS", name: "George Russell", team: "Mercedes", teamColor: "#00d2be", stSpeed: 353.6, i1Speed: 311.9, i2Speed: 297.8, flSpeed: 300.5, deltaToFastest: -1.2 },
  { pos: 3, driver: "LEC", name: "Charles Leclerc", team: "Ferrari", teamColor: "#e10600", stSpeed: 352.9, i1Speed: 310.8, i2Speed: 298.1, flSpeed: 299.8, deltaToFastest: -1.9 },
  { pos: 4, driver: "VER", name: "Max Verstappen", team: "Red Bull", teamColor: "#0600ef", stSpeed: 351.4, i1Speed: 309.5, i2Speed: 299.2, flSpeed: 299.0, deltaToFastest: -3.4 },
  { pos: 5, driver: "ANT", name: "Kimi Antonelli", team: "Mercedes", teamColor: "#00d2be", stSpeed: 350.8, i1Speed: 310.2, i2Speed: 296.4, flSpeed: 298.6, deltaToFastest: -4.0 },
  { pos: 6, driver: "NOR", name: "Lando Norris", team: "McLaren", teamColor: "#ff8000", stSpeed: 349.5, i1Speed: 308.7, i2Speed: 297.0, flSpeed: 297.4, deltaToFastest: -5.3 },
  { pos: 7, driver: "PIA", name: "Oscar Piastri", team: "McLaren", teamColor: "#ff8000", stSpeed: 348.9, i1Speed: 307.9, i2Speed: 296.2, flSpeed: 296.8, deltaToFastest: -5.9 },
  { pos: 8, driver: "BEA", name: "Oliver Bearman", team: "Haas", teamColor: "#b6babd", stSpeed: 347.2, i1Speed: 306.4, i2Speed: 294.8, flSpeed: 295.2, deltaToFastest: -7.6 },
  { pos: 9, driver: "COL", name: "Franco Colapinto", team: "Alpine", teamColor: "#ff87bc", stSpeed: 346.5, i1Speed: 305.8, i2Speed: 294.1, flSpeed: 294.8, deltaToFastest: -8.3 },
  { pos: 10, driver: "HUL", name: "Nico Hülkenberg", team: "Sauber", teamColor: "#52e252", stSpeed: 345.8, i1Speed: 305.1, i2Speed: 293.7, flSpeed: 294.0, deltaToFastest: -9.0 },
];

export default function SpeedTrapMatrix() {
  const [sortField, setSortField] = useState<"stSpeed" | "i1Speed" | "i2Speed" | "flSpeed">("stSpeed");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const sortedData = [...SPEED_DATA_2026].sort((a, b) => {
    return sortAsc ? a[sortField] - b[sortField] : b[sortField] - a[sortField];
  });

  const handleSort = (field: "stSpeed" | "i1Speed" | "i2Speed" | "flSpeed") => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="rounded-2xl border border-pitwall-border bg-[#0d1017] p-4 sm:p-6 shadow-2xl space-y-4 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f2633] pb-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
            <Gauge className="h-3.5 w-3.5" />
            <span>Official FIA Speed Trap Velocity Matrix</span>
          </div>
          <h3 className="text-lg font-black text-white font-sans">
            Intermediate Velocities &amp; Main Straight Terminal Speeds
          </h3>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1.5 bg-[#161b24] border border-[#2d3748] px-3 py-1.5 rounded-lg">
            <Flame className="h-3.5 w-3.5 text-red-500 animate-pulse" />
            <span className="text-gray-400">SESSION PEAK:</span>
            <span className="text-white font-bold">354.8 km/h (HAM)</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#1f2633] text-[11px] text-gray-400 uppercase tracking-wider bg-[#12161f]/50">
              <th className="py-2.5 px-3">Pos</th>
              <th className="py-2.5 px-3">Driver</th>
              <th className="py-2.5 px-3">Team</th>
              <th
                className="py-2.5 px-3 cursor-pointer hover:text-white"
                onClick={() => handleSort("stSpeed")}
              >
                <div className="flex items-center space-x-1">
                  <span className="text-amber-400 font-bold">Speed Trap (ST)</span>
                  {sortField === "stSpeed" && (sortAsc ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                </div>
              </th>
              <th
                className="py-2.5 px-3 cursor-pointer hover:text-white"
                onClick={() => handleSort("i1Speed")}
              >
                <div className="flex items-center space-x-1">
                  <span>Int 1 (I1)</span>
                  {sortField === "i1Speed" && (sortAsc ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                </div>
              </th>
              <th
                className="py-2.5 px-3 cursor-pointer hover:text-white"
                onClick={() => handleSort("i2Speed")}
              >
                <div className="flex items-center space-x-1">
                  <span>Int 2 (I2)</span>
                  {sortField === "i2Speed" && (sortAsc ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                </div>
              </th>
              <th
                className="py-2.5 px-3 cursor-pointer hover:text-white"
                onClick={() => handleSort("flSpeed")}
              >
                <div className="flex items-center space-x-1">
                  <span>Finish Line (FL)</span>
                  {sortField === "flSpeed" && (sortAsc ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                </div>
              </th>
              <th className="py-2.5 px-3 text-right">Delta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171d27]">
            {sortedData.map((row, idx) => (
              <tr
                key={row.driver}
                className="hover:bg-[#151a24] transition-colors"
              >
                <td className="py-2.5 px-3 font-bold text-gray-400">{idx + 1}</td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-1.5 h-4 rounded-full"
                      style={{ backgroundColor: row.teamColor }}
                    />
                    <span className="font-black text-white">{row.driver}</span>
                    <span className="text-gray-400 text-[10px] hidden sm:inline">
                      {row.name}
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-3 text-gray-300">{row.team}</td>
                <td className="py-2.5 px-3">
                  <span className={`font-black ${row.deltaToFastest === 0 ? "text-amber-400 font-extrabold" : "text-white"}`}>
                    {row.stSpeed.toFixed(1)} km/h
                  </span>
                </td>
                <td className="py-2.5 px-3 text-gray-300">{row.i1Speed.toFixed(1)} km/h</td>
                <td className="py-2.5 px-3 text-gray-300">{row.i2Speed.toFixed(1)} km/h</td>
                <td className="py-2.5 px-3 text-gray-300">{row.flSpeed.toFixed(1)} km/h</td>
                <td className="py-2.5 px-3 text-right">
                  <span className={row.deltaToFastest === 0 ? "text-amber-400 font-bold" : "text-gray-500"}>
                    {row.deltaToFastest === 0 ? "FASTEST" : `${row.deltaToFastest.toFixed(1)} km/h`}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

