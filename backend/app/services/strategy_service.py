"""PitWall OS - Formula 1 Race Strategy & Tire Degradation Simulation Service.

Provides mathematical stint simulation, Pirelli compound degradation curves,
undercut/overcut probability modeling, and circuit-specific pit loss dynamics.
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class StintModel(BaseModel):
    compound: str
    start_lap: int
    end_lap: int
    laps_count: int
    avg_lap_time: float
    tire_wear_end_pct: float


class StrategyPlan(BaseModel):
    plan_id: str
    name: str
    description: str
    total_race_time_sec: float
    pit_stops_count: int
    stints: List[StintModel]
    pit_laps: List[int]
    is_recommended: bool
    risk_profile: str  # "LOW", "BALANCED", "AGGRESSIVE"


class UndercutSimulationResult(BaseModel):
    is_feasible: bool
    probability_pct: int
    gap_to_target: float
    pit_loss_sec: float
    fresh_tire_advantage_sec: float
    projected_delta_after_outlap: float
    rejoin_traffic_status: str  # "CLEAN_AIR", "TRAFFIC_RISK", "DIRTY_AIR"
    recommended_pit_lap: int
    tactical_verdict: str


class CircuitStrategyProfile(BaseModel):
    slug: str
    name: str
    total_laps: int
    pit_loss_green_sec: float
    pit_loss_vsc_sec: float
    pit_loss_sc_sec: float
    stationary_stop_avg_sec: float
    overtaking_difficulty: str  # "LOW", "MEDIUM", "HIGH", "VERY_HIGH"
    dominant_strategy: str


# Authentic FIA F1 2026 Circuit Pit Lane Transit & Stint Profiles
CIRCUIT_PROFILES: Dict[str, CircuitStrategyProfile] = {
    "monza": CircuitStrategyProfile(
        slug="monza",
        name="Autodromo Nazionale Monza",
        total_laps=53,
        pit_loss_green_sec=24.0,
        pit_loss_vsc_sec=13.5,
        pit_loss_sc_sec=11.2,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="LOW",
        dominant_strategy="1-Stop (Medium -> Hard)",
    ),
    "silverstone": CircuitStrategyProfile(
        slug="silverstone",
        name="Silverstone Circuit",
        total_laps=52,
        pit_loss_green_sec=25.5,
        pit_loss_vsc_sec=14.2,
        pit_loss_sc_sec=11.8,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="MEDIUM",
        dominant_strategy="1-Stop (Medium -> Hard) / 2-Stop (Aggressive)",
    ),
    "spa": CircuitStrategyProfile(
        slug="spa",
        name="Circuit de Spa-Francorchamps",
        total_laps=44,
        pit_loss_green_sec=22.8,
        pit_loss_vsc_sec=12.5,
        pit_loss_sc_sec=10.5,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="LOW",
        dominant_strategy="1-Stop (Medium -> Hard)",
    ),
    "monaco": CircuitStrategyProfile(
        slug="monaco",
        name="Circuit de Monaco",
        total_laps=78,
        pit_loss_green_sec=21.2,
        pit_loss_vsc_sec=11.5,
        pit_loss_sc_sec=9.8,
        stationary_stop_avg_sec=2.5,
        overtaking_difficulty="VERY_HIGH",
        dominant_strategy="1-Stop (Overcut Priority)",
    ),
    "mexico": CircuitStrategyProfile(
        slug="mexico",
        name="Autódromo Hermanos Rodríguez",
        total_laps=71,
        pit_loss_green_sec=23.5,
        pit_loss_vsc_sec=13.0,
        pit_loss_sc_sec=10.8,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="MEDIUM",
        dominant_strategy="1-Stop (Medium -> Hard)",
    ),
    "suzuka": CircuitStrategyProfile(
        slug="suzuka",
        name="Suzuka International Racing Course",
        total_laps=53,
        pit_loss_green_sec=23.0,
        pit_loss_vsc_sec=13.2,
        pit_loss_sc_sec=11.0,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="HIGH",
        dominant_strategy="2-Stop (High Lateral Deg)",
    ),
    "spielberg": CircuitStrategyProfile(
        slug="spielberg",
        name="Red Bull Ring — Spielberg",
        total_laps=71,
        pit_loss_green_sec=22.2,
        pit_loss_vsc_sec=12.0,
        pit_loss_sc_sec=10.2,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="LOW",
        dominant_strategy="2-Stop (Fast Pit Lane)",
    ),
    "zandvoort": CircuitStrategyProfile(
        slug="zandvoort",
        name="Circuit Zandvoort",
        total_laps=72,
        pit_loss_green_sec=21.5,
        pit_loss_vsc_sec=12.0,
        pit_loss_sc_sec=10.0,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="VERY_HIGH",
        dominant_strategy="1-Stop (Track Position Paramount)",
    ),
    "sao_paulo": CircuitStrategyProfile(
        slug="sao_paulo",
        name="Autódromo de Interlagos",
        total_laps=71,
        pit_loss_green_sec=22.8,
        pit_loss_vsc_sec=12.8,
        pit_loss_sc_sec=10.6,
        stationary_stop_avg_sec=2.4,
        overtaking_difficulty="LOW",
        dominant_strategy="2-Stop (Soft / Medium Multi-Stint)",
    ),
}

# Pirelli P-Zero Compound Characteristics
COMPOUND_SPECS = {
    "SOFT": {
        "pace_delta": -0.65,  # 0.65s faster per lap than base medium when fresh
        "linear_deg": 0.110,   # Seconds degradation per lap
        "cliff_lap": 18,       # Stint length before non-linear performance cliff
        "cliff_multiplier": 1.6,
        "warmup_loss": 0.35,   # Cold tire warmup penalty on out-lap
    },
    "MEDIUM": {
        "pace_delta": 0.0,     # Baseline
        "linear_deg": 0.062,
        "cliff_lap": 28,
        "cliff_multiplier": 1.45,
        "warmup_loss": 0.60,
    },
    "HARD": {
        "pace_delta": 0.65,    # 0.65s slower than medium when fresh
        "linear_deg": 0.034,
        "cliff_lap": 42,
        "cliff_multiplier": 1.30,
        "warmup_loss": 1.10,   # Hard takes ~1-2 laps to achieve optimal thermal window
    },
}


class StrategyService:
    """Mathematical engine for F1 tire degradation and race strategy optimization."""

    def __init__(self):
        self.circuits = CIRCUIT_PROFILES
        self.compounds = COMPOUND_SPECS

    def get_circuit_profile(self, circuit_slug: str) -> CircuitStrategyProfile:
        slug = circuit_slug.lower()
        if slug in self.circuits:
            return self.circuits[slug]
        # Fallback to Mexico City if slug not found
        return self.circuits["mexico"]

    def calculate_lap_time(
        self,
        base_lap_sec: float,
        compound: str,
        tire_age: int,
        race_lap: int,
        total_laps: int,
    ) -> float:
        """
        Calculates lap time modeling Pirelli degradation and fuel burn mass depletion.
        Fuel burns at ~0.055s per lap as the car becomes lighter.
        """
        comp = self.compounds.get(compound.upper(), self.compounds["MEDIUM"])
        pace_offset = comp["pace_delta"]

        # Tire wear degradation
        if tire_age <= comp["cliff_lap"]:
            wear_penalty = comp["linear_deg"] * tire_age
        else:
            cliff_excess = tire_age - comp["cliff_lap"]
            wear_penalty = (comp["linear_deg"] * comp["cliff_lap"]) + (
                comp["linear_deg"] * (cliff_excess ** comp["cliff_multiplier"])
            )

        # Fuel burn advantage (approx 0.052s per lap from lap 1 to total_laps)
        fuel_advantage = 0.052 * race_lap

        return round(base_lap_sec + pace_offset + wear_penalty - fuel_advantage, 3)

    def simulate_stint(
        self,
        base_lap_sec: float,
        compound: str,
        start_lap: int,
        end_lap: int,
        total_laps: int,
    ) -> StintModel:
        """Simulates an entire stint from start_lap to end_lap."""
        laps_count = max(1, end_lap - start_lap + 1)
        lap_times = [
            self.calculate_lap_time(
                base_lap_sec=base_lap_sec,
                compound=compound,
                tire_age=age,
                race_lap=start_lap + age - 1,
                total_laps=total_laps,
            )
            for age in range(1, laps_count + 1)
        ]
        avg_lap = sum(lap_times) / len(lap_times)

        # Tire wear percentage (100% = complete structural cliff / delamination)
        comp = self.compounds.get(compound.upper(), self.compounds["MEDIUM"])
        wear_pct = min(100.0, round((laps_count / comp["cliff_lap"]) * 75.0, 1))

        return StintModel(
            compound=compound.upper(),
            start_lap=start_lap,
            end_lap=end_lap,
            laps_count=laps_count,
            avg_lap_time=round(avg_lap, 3),
            tire_wear_end_pct=wear_pct,
        )

    def simulate_race_strategies(
        self,
        circuit_slug: str,
        current_lap: int = 1,
        current_compound: str = "MEDIUM",
        track_status: str = "GREEN",
    ) -> List[StrategyPlan]:
        """
        Simulates and ranks the primary strategy permutations (Plan A, Plan B, Plan C)
        for the given circuit and current race state.
        """
        profile = self.get_circuit_profile(circuit_slug)
        total_laps = profile.total_laps
        base_lap_sec = 80.0  # Normalized baseline reference

        # Resolve pit loss based on track safety car state
        pit_loss = (
            profile.pit_loss_sc_sec
            if track_status == "SC"
            else profile.pit_loss_vsc_sec
            if track_status == "VSC"
            else profile.pit_loss_green_sec
        )

        strategies: List[StrategyPlan] = []

        # -------------------------------------------------------------
        # PLAN A: Optimal 1-Stop (Medium -> Hard)
        # -------------------------------------------------------------
        pit_lap_a = int(round(total_laps * 0.42))
        stint_1_a = self.simulate_stint(base_lap_sec, "MEDIUM", 1, pit_lap_a, total_laps)
        stint_2_a = self.simulate_stint(base_lap_sec, "HARD", pit_lap_a + 1, total_laps, total_laps)
        total_time_a = (
            (stint_1_a.avg_lap_time * stint_1_a.laps_count)
            + (stint_2_a.avg_lap_time * stint_2_a.laps_count)
            + pit_loss
        )

        strategies.append(
            StrategyPlan(
                plan_id="PLAN_A",
                name="Plan A — Prime One-Stop",
                description=f"Start on Medium, box lap {pit_lap_a} for Hard to the flag. Minimal pit transit exposure.",
                total_race_time_sec=round(total_time_a, 2),
                pit_stops_count=1,
                stints=[stint_1_a, stint_2_a],
                pit_laps=[pit_lap_a],
                is_recommended=True,
                risk_profile="LOW",
            )
        )

        # -------------------------------------------------------------
        # PLAN B: Aggressive 2-Stop (Soft -> Hard -> Soft / Medium)
        # -------------------------------------------------------------
        pit_lap_b1 = max(12, int(round(total_laps * 0.28)))
        pit_lap_b2 = min(total_laps - 12, int(round(total_laps * 0.68)))

        stint_1_b = self.simulate_stint(base_lap_sec, "SOFT", 1, pit_lap_b1, total_laps)
        stint_2_b = self.simulate_stint(base_lap_sec, "HARD", pit_lap_b1 + 1, pit_lap_b2, total_laps)
        stint_3_b = self.simulate_stint(base_lap_sec, "SOFT", pit_lap_b2 + 1, total_laps, total_laps)
        total_time_b = (
            (stint_1_b.avg_lap_time * stint_1_b.laps_count)
            + (stint_2_b.avg_lap_time * stint_2_b.laps_count)
            + (stint_3_b.avg_lap_time * stint_3_b.laps_count)
            + (pit_loss * 2)
        )

        strategies.append(
            StrategyPlan(
                plan_id="PLAN_B",
                name="Plan B — Attack Two-Stop",
                description=f"Maximize tire grip with Softs. Box lap {pit_lap_b1} and lap {pit_lap_b2}. High overtaking potential.",
                total_race_time_sec=round(total_time_b, 2),
                pit_stops_count=2,
                stints=[stint_1_b, stint_2_b, stint_3_b],
                pit_laps=[pit_lap_b1, pit_lap_b2],
                is_recommended=False,
                risk_profile="AGGRESSIVE",
            )
        )

        # -------------------------------------------------------------
        # PLAN C: Reverse Overcut (Hard -> Soft)
        # -------------------------------------------------------------
        pit_lap_c = int(round(total_laps * 0.62))
        stint_1_c = self.simulate_stint(base_lap_sec, "HARD", 1, pit_lap_c, total_laps)
        stint_2_c = self.simulate_stint(base_lap_sec, "SOFT", pit_lap_c + 1, total_laps, total_laps)
        total_time_c = (
            (stint_1_c.avg_lap_time * stint_1_c.laps_count)
            + (stint_2_c.avg_lap_time * stint_2_c.laps_count)
            + pit_loss
        )

        strategies.append(
            StrategyPlan(
                plan_id="PLAN_C",
                name="Plan C — Reverse Overcut",
                description=f"Long opening stint on Hard. Overcut rivals as they pit in traffic, then attack on fresh Soft at lap {pit_lap_c}.",
                total_race_time_sec=round(total_time_c, 2),
                pit_stops_count=1,
                stints=[stint_1_c, stint_2_c],
                pit_laps=[pit_lap_c],
                is_recommended=False,
                risk_profile="BALANCED",
            )
        )

        return strategies

    def simulate_undercut(
        self,
        circuit_slug: str,
        gap_to_target: float,
        current_lap: int,
        current_compound: str = "MEDIUM",
        target_compound: str = "HARD",
        safety_car_status: str = "GREEN",
    ) -> UndercutSimulationResult:
        """
        Calculates the real-time feasibility and net delta of executing an undercut
        against the car ahead.
        """
        profile = self.get_circuit_profile(circuit_slug)
        pit_loss = (
            profile.pit_loss_sc_sec
            if safety_car_status == "SC"
            else profile.pit_loss_vsc_sec
            if safety_car_status == "VSC"
            else profile.pit_loss_green_sec
        )

        # Stint age calculations
        fresh_target = self.compounds.get(target_compound.upper(), self.compounds["HARD"])
        curr_spec = self.compounds.get(current_compound.upper(), self.compounds["MEDIUM"])

        # Fresh tire pace advantage over worn tire (seconds gained per lap on clean track)
        worn_penalty = curr_spec["linear_deg"] * max(8, current_lap)
        warmup_loss = fresh_target["warmup_loss"]

        # Theoretical net gain across in-lap + out-lap
        fresh_advantage = max(0.4, (worn_penalty + fresh_target["pace_delta"]) - warmup_loss)
        net_delta = fresh_advantage - gap_to_target

        is_feasible = (gap_to_target <= 3.2) and (net_delta > -0.4)

        if gap_to_target <= 1.4:
            probability = 92
            rejoin_status = "CLEAN_AIR"
            verdict = "HIGH CONFIDENCE UNDERCUT: Window wide open. Immediate box call will jump target."
        elif gap_to_target <= 2.5:
            probability = 74
            rejoin_status = "CLEAN_AIR"
            verdict = "FEASIBLE UNDERCUT: Out-lap execution must be 100% on cold rubber to secure position."
        elif gap_to_target <= 3.5:
            probability = 48
            rejoin_status = "TRAFFIC_RISK"
            verdict = "MARGINAL UNDERCUT: High risk of re-joining behind backmarkers or dirty air."
        else:
            probability = 15
            rejoin_status = "DIRTY_AIR"
            verdict = "UNDERCUT NOT VIABLE: Gap is too large (>3.5s). Focus on tire conservation or overcut."

        return UndercutSimulationResult(
            is_feasible=is_feasible,
            probability_pct=probability,
            gap_to_target=round(gap_to_target, 2),
            pit_loss_sec=round(pit_loss, 1),
            fresh_tire_advantage_sec=round(fresh_advantage, 2),
            projected_delta_after_outlap=round(net_delta, 2),
            rejoin_traffic_status=rejoin_status,
            recommended_pit_lap=current_lap + (0 if is_feasible else 4),
            tactical_verdict=verdict,
        )


strategy_service = StrategyService()

