"""PitWall OS - Formula 1 Race Strategy & AI Pit Wall Router."""

import logging
from typing import Any, Dict, List
from fastapi import APIRouter, status
from pydantic import BaseModel

from app.services.strategy_service import (
    strategy_service,
    CircuitStrategyProfile,
    StrategyPlan,
    UndercutSimulationResult,
)
from app.services.ai_strategy_service import (
    ai_strategy_service,
    AIStrategyRequest,
    AIStrategyResponse,
)
from app.telemetry import get_tracer

logger = logging.getLogger("pitwall.api.strategy")
tracer = get_tracer("pitwall.api.strategy")

router = APIRouter(prefix="/api/v1/strategy", tags=["Race Strategy & AI Decision Engine"])


class StrategySimulationRequest(BaseModel):
    circuit_slug: str = "monza"
    current_lap: int = 18
    current_compound: str = "MEDIUM"
    gap_ahead: float = 1.8
    safety_car_status: str = "GREEN"  # "GREEN", "VSC", "SC"


class StrategySimulationResponse(BaseModel):
    circuit: CircuitStrategyProfile
    strategies: List[StrategyPlan]
    undercut: UndercutSimulationResult


@router.get(
    "/circuits",
    response_model=List[CircuitStrategyProfile],
    status_code=status.HTTP_200_OK,
    summary="Get all circuit pit loss, track overtaking profiles, and lap counts",
)
async def get_strategy_circuits() -> List[CircuitStrategyProfile]:
    """Returns authentic circuit pit lane transit loss times and dominant strategies."""
    with tracer.start_as_current_span("strategy.get_circuits"):
        return list(strategy_service.circuits.values())


@router.post(
    "/simulate",
    response_model=StrategySimulationResponse,
    status_code=status.HTTP_200_OK,
    summary="Simulate multi-stint race strategies, degradation curves, and undercut windows",
)
async def simulate_strategy(req: StrategySimulationRequest) -> StrategySimulationResponse:
    """Simulates 1-stop and 2-stop tire permutations and calculates real-time undercut feasibility."""
    with tracer.start_as_current_span("strategy.simulate") as span:
        span.set_attribute("f1.circuit", req.circuit_slug)
        span.set_attribute("f1.current_lap", req.current_lap)
        span.set_attribute("f1.track_status", req.safety_car_status)

        profile = strategy_service.get_circuit_profile(req.circuit_slug)
        strategies = strategy_service.simulate_race_strategies(
            circuit_slug=req.circuit_slug,
            current_lap=req.current_lap,
            current_compound=req.current_compound,
            track_status=req.safety_car_status,
        )
        undercut = strategy_service.simulate_undercut(
            circuit_slug=req.circuit_slug,
            gap_to_target=req.gap_ahead,
            current_lap=req.current_lap,
            current_compound=req.current_compound,
            safety_car_status=req.safety_car_status,
        )

        return StrategySimulationResponse(
            circuit=profile,
            strategies=strategies,
            undercut=undercut,
        )


@router.post(
    "/ai-recommendation",
    response_model=AIStrategyResponse,
    status_code=status.HTTP_200_OK,
    summary="Consult the Chief Race Strategist AI for live tactical orders and team radio commands",
)
async def get_ai_strategy_recommendation(req: AIStrategyRequest) -> AIStrategyResponse:
    """Synthesizes live telemetry, tire life, and gap matrices into authoritative team radio calls."""
    with tracer.start_as_current_span("strategy.ai_recommendation") as span:
        span.set_attribute("f1.driver", req.driver_code)
        span.set_attribute("f1.circuit", req.circuit_slug)
        span.set_attribute("f1.lap", req.current_lap)

        return await ai_strategy_service.generate_strategy_counsel(req)

