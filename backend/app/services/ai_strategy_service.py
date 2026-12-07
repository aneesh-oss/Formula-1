"""PitWall OS - Autonomous AI Race Strategist & Chief Pit Wall Engineer Service.

Connects to the Google Gemini API to synthesize real-time telemetry, tire degradation,
circuit pit loss, and traffic windows into high-adrenaline tactical radio commands.
Features a deterministic local fallback engine to guarantee zero runtime downtime.
"""

import logging
import os
import re
import time
from typing import Any, Dict, Optional
import httpx
from opentelemetry.trace import StatusCode
from pydantic import BaseModel, Field

from app.services.strategy_service import strategy_service, UndercutSimulationResult
from app.telemetry import chaos_state, get_tracer, telemetry_registry

logger = logging.getLogger("pitwall.ai.strategy")
tracer = get_tracer("pitwall.ai.strategy")


class AIStrategyRequest(BaseModel):
    circuit_slug: str = "monza"
    driver_code: str = "VER"
    driver_name: str = "Max Verstappen"
    team_name: str = "Oracle Red Bull Racing"
    current_lap: int = 18
    total_laps: int = 53
    current_compound: str = "MEDIUM"
    tire_age: int = 18
    gap_ahead: float = 1.8
    gap_behind: float = 4.2
    target_driver: str = "NOR"
    safety_car_status: str = "GREEN"  # "GREEN", "VSC", "SC", "RED"


class AIStrategyResponse(BaseModel):
    recommendation: str
    radio_call: str
    confidence_pct: int
    strategic_rationale: str
    traffic_risk_assessment: str
    undercut_threat_level: str  # "CRITICAL", "ELEVATED", "MODERATE", "LOW"
    plan_b_contingency: str
    optimal_pit_lap: int
    is_live_ai_generated: bool
    ai_model_used: str


class AIRaceStrategistService:
    """Orchestrates AI race strategy consultations via Gemini API with guaranteed fallback."""

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "")
        self.base_url = "https://generativelanguage.googleapis.com/v1beta/models"
        # Primary models to query
        self.preferred_models = [
            "gemini-flash-latest",
            "gemini-3.8-flash",
            "gemini-2.5-flash-lite",
        ]

    async def generate_strategy_counsel(
        self, req: AIStrategyRequest
    ) -> AIStrategyResponse:
        """Generates real-time Chief Race Strategist insights and tactical radio commands."""
        t0 = time.perf_counter()
        with tracer.start_as_current_span("gen_ai.strategy.consult") as span:
            span.set_attribute("f1.driver", req.driver_code)
            span.set_attribute("f1.circuit", req.circuit_slug)
            span.set_attribute("f1.lap", req.current_lap)
            span.set_attribute("f1.track_status", req.safety_car_status)

            # 1. First run the mathematical undercut and stint simulation
            undercut_sim: UndercutSimulationResult = strategy_service.simulate_undercut(
                circuit_slug=req.circuit_slug,
                gap_to_target=req.gap_ahead,
                current_lap=req.current_lap,
                current_compound=req.current_compound,
                safety_car_status=req.safety_car_status,
            )

            circuit_profile = strategy_service.get_circuit_profile(req.circuit_slug)

            # 2. Check Chaos Fault Injection or attempt live Gemini AI synthesis
            if chaos_state.force_ai_fallback:
                span.set_attribute("chaos.force_ai_fallback", True)
                span.set_status(StatusCode.ERROR, "Chaos fault injection forced AI deterministic fallback")
                logger.warning("Chaos mode active: forcing AI deterministic fallback for %s", req.driver_code)
            elif self.api_key:
                for model_name in self.preferred_models:
                    try:
                        result = await self._query_gemini(
                            model_name=model_name,
                            req=req,
                            undercut_sim=undercut_sim,
                            circuit_profile=circuit_profile,
                        )
                        if result:
                            span.set_attribute("gen_ai.system", "google_gemini")
                            span.set_attribute("gen_ai.request.model", model_name)
                            span.set_attribute("gen_ai.response.is_fallback", False)
                            return result
                    except Exception as e:
                        logger.warning(
                            f"Gemini model {model_name} invocation failed or timed out: {e}. Attempting next strategy."
                        )

            # 3. Deterministic High-Fidelity Motorsport Fallback
            with tracer.start_as_current_span("gen_ai.fallback.evaluate") as fb_span:
                fb_span.set_attribute("gen_ai.system", "pitwall_deterministic")
                fb_span.set_attribute("gen_ai.response.is_fallback", True)
                res = self._generate_deterministic_fallback(req, undercut_sim, circuit_profile)
                latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
                telemetry_registry.record_ai_metric(
                    model="deterministic_fallback",
                    duration_ms=latency_ms,
                    is_fallback=True,
                    is_error=chaos_state.force_ai_fallback,
                )
                span.set_attribute("gen_ai.system", "pitwall_deterministic")
                span.set_attribute("gen_ai.response.is_fallback", True)
                logger.info(
                    f"Engaging deterministic Chief Race Strategist engine for {req.driver_code} at {req.circuit_slug}."
                )
                return res

    async def _query_gemini(
        self,
        model_name: str,
        req: AIStrategyRequest,
        undercut_sim: UndercutSimulationResult,
        circuit_profile: Any,
    ) -> Optional[AIStrategyResponse]:
        """Calls Google Gemini API via HTTP with low latency and structured prompts."""
        url = f"{self.base_url}/{model_name}:generateContent?key={self.api_key}"

        system_instruction = (
            f"You are the Chief Race Strategist for {req.team_name} commanding driver #{req.driver_code} ({req.driver_name}). "
            f"Current race is at {circuit_profile.name} (Lap {req.current_lap}/{req.total_laps}). "
            f"Track Status: {req.safety_car_status}. Gap ahead to #{req.target_driver}: {req.gap_ahead}s. "
            f"Tire: {req.current_compound} ({req.tire_age} laps old). "
            f"Pit loss delta under {req.safety_car_status}: {undercut_sim.pit_loss_sec}s. "
            f"Undercut feasibility: {undercut_sim.is_feasible} (Probability: {undercut_sim.probability_pct}%). "
            "Respond strictly in authentic Formula 1 pit wall voice (like Gianpiero Lambiase or Peter Bonnington). "
            "Output your answer in the following exact format:\n"
            "RECOMMENDATION: <Punchy 1-sentence decision>\n"
            "RADIO: <Authentic verbatim team radio transmission to the driver>\n"
            "CONFIDENCE: <Number 0-100>\n"
            "RATIONALE: <2-sentence tactical data rationale with tire wear and pit loss figures>\n"
            "TRAFFIC: <Analysis of re-entry clean air vs dirty air>\n"
            "THREAT: <CRITICAL | ELEVATED | MODERATE | LOW>\n"
            "PLAN_B: <Contingency plan if Safety Car or rival reacts>"
        )

        payload = {
            "contents": [
                {
                    "parts": [
                        {
                            "text": (
                                f"Analyze current race telemetry: Driver {req.driver_name} ({req.driver_code}) "
                                f"is on lap {req.current_lap}/{req.total_laps} on {req.current_compound} ({req.tire_age} laps old). "
                                f"Chasing {req.target_driver} ahead by {req.gap_ahead}s. Pit loss is {undercut_sim.pit_loss_sec}s. "
                                f"Track status is {req.safety_car_status}. Provide urgent pit wall strategy instruction."
                            )
                        }
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.4,
                "maxOutputTokens": 350,
            },
        }

        async with httpx.AsyncClient(timeout=4.5) as client:
            t0 = time.perf_counter()
            with tracer.start_as_current_span("gen_ai.gemini.request") as g_span:
                g_span.set_attribute("gen_ai.system", "google_gemini")
                g_span.set_attribute("gen_ai.request.model", model_name)
                try:
                    resp = await client.post(url, json=payload)
                    latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
                    g_span.set_attribute("http.status_code", resp.status_code)
                    if resp.status_code == 200:
                        data = resp.json()
                        usage = data.get("usageMetadata", {})
                        in_tokens = int(usage.get("promptTokenCount", 0) or 0)
                        out_tokens = int(usage.get("candidatesTokenCount", 0) or 0)
                        g_span.set_attribute("gen_ai.usage.input_tokens", in_tokens)
                        g_span.set_attribute("gen_ai.usage.output_tokens", out_tokens)
                        text = (
                            data.get("candidates", [{}])[0]
                            .get("content", {})
                            .get("parts", [{}])[0]
                            .get("text", "")
                        )
                        if text:
                            telemetry_registry.record_ai_metric(
                                model=model_name,
                                duration_ms=latency_ms,
                                is_fallback=False,
                                is_error=False,
                                input_tokens=in_tokens,
                                output_tokens=out_tokens,
                            )
                            return self._parse_gemini_output(text, req, undercut_sim, model_name)
                    else:
                        g_span.set_status(StatusCode.ERROR, f"Gemini HTTP {resp.status_code}")
                        g_span.set_attribute("gen_ai.error_status", resp.status_code)
                except Exception as exc:
                    g_span.record_exception(exc)
                    g_span.set_status(StatusCode.ERROR, str(exc))
                    raise

        return None

    def _parse_gemini_output(
        self,
        text: str,
        req: AIStrategyRequest,
        undercut_sim: UndercutSimulationResult,
        model_name: str,
    ) -> AIStrategyResponse:
        """Parses structured F1 pit wall text generated by Gemini."""
        def extract(label: str, default: str) -> str:
            match = re.search(rf"{label}:\s*(.*)", text, re.IGNORECASE)
            return match.group(1).strip() if match else default

        rec = extract("RECOMMENDATION", f"BOX LAP {undercut_sim.recommended_pit_lap} FOR HARD")
        radio = extract("RADIO", f"{req.driver_name.split()[-1]}, box this lap. Box, box. Push on in-lap.")
        conf_str = extract("CONFIDENCE", str(undercut_sim.probability_pct))
        try:
            confidence = int(re.search(r"\d+", conf_str).group(0))
        except Exception:
            confidence = undercut_sim.probability_pct

        rationale = extract("RATIONALE", undercut_sim.tactical_verdict)
        traffic = extract("TRAFFIC", f"Re-joins in {undercut_sim.rejoin_traffic_status.replace('_', ' ')}.")
        threat = extract("THREAT", "CRITICAL" if undercut_sim.is_feasible else "MODERATE")
        plan_b = extract("PLAN_B", "If VSC deploys, extend stint 5 laps for cheap pit stop.")

        return AIStrategyResponse(
            recommendation=rec,
            radio_call=radio,
            confidence_pct=min(99, max(20, confidence)),
            strategic_rationale=rationale,
            traffic_risk_assessment=traffic,
            undercut_threat_level=threat,
            plan_b_contingency=plan_b,
            optimal_pit_lap=undercut_sim.recommended_pit_lap,
            is_live_ai_generated=True,
            ai_model_used=model_name,
        )

    def _generate_deterministic_fallback(
        self,
        req: AIStrategyRequest,
        sim: UndercutSimulationResult,
        circuit_profile: Any,
    ) -> AIStrategyResponse:
        """High-precision deterministic pit wall strategy engine when offline or rate-limited."""
        driver_last = req.driver_name.split()[-1]
        target = req.target_driver

        if req.safety_car_status in ("SC", "VSC"):
            recommendation = (
                f"CHEAP PIT STOP WINDOW DEPLOYED ({req.safety_car_status}): BOX IMMEDIATELY"
            )
            radio_call = (
                f"{driver_last}, {req.safety_car_status} deployed! Pit confirm, pit confirm! Box, box for Hard compound!"
            )
            rationale = (
                f"Pit loss drops from {circuit_profile.pit_loss_green_sec}s to {sim.pit_loss_sec}s under {req.safety_car_status}. "
                f"Taking the stop now saves ~{round(circuit_profile.pit_loss_green_sec - sim.pit_loss_sec, 1)}s of track transit."
            )
            confidence = 96
            threat = "CRITICAL"
            traffic = "Clear re-entry. Pack is delta-governed, preserving relative track buffer."
            plan_b = "If pit lane entry is blocked, stay out and request safety car delta delta."
            optimal_lap = req.current_lap

        elif sim.is_feasible:
            recommendation = (
                f"TRIGGER UNDERCUT: BOX LAP {req.current_lap} FOR FRESH HARD"
            )
            radio_call = (
                f"{driver_last}, we are boxing this lap to undercut {target}. Give everything on in-lap, warm tires on exit."
            )
            rationale = (
                f"Gap to {target} is {req.gap_ahead}s. Fresh tire out-lap provides a +{sim.fresh_tire_advantage_sec}s delta, "
                f"yielding a projected net lead of +{abs(sim.projected_delta_after_outlap)}s after pit exit."
            )
            confidence = sim.probability_pct
            threat = "CRITICAL"
            traffic = f"Re-entry status: {sim.rejoin_traffic_status.replace('_', ' ')}. Estimated 2.8s clean window ahead of midfield."
            plan_b = f"If {target} pits ahead, stay out for 4 laps to reverse the delta and execute Plan C overcut."
            optimal_lap = req.current_lap

        else:
            recommendation = (
                f"EXTEND STINT (PLAN C OVERCUT): PROTECT TIRE LIFE TO LAP {req.current_lap + 5}"
            )
            radio_call = (
                f"{driver_last}, gap to {target} is {req.gap_ahead}s — undercut is closed. Manage Phase 2 temperatures, extend to Lap {req.current_lap + 5}."
            )
            rationale = (
                f"Target is outside the 3.0s undercut window. Pitting now yields negative delta ({sim.projected_delta_after_outlap}s) "
                f"and drops the car into traffic. Overcut offers higher tire offset in the final stint."
            )
            confidence = 82
            threat = "MODERATE"
            traffic = "Traffic congestion between P7–P12. Extending stint avoids queue behind DRS train."
            plan_b = "Monitor sudden VSC or front-wing damage on rivals to pull trigger on emergency stop."
            optimal_lap = req.current_lap + 5

        return AIStrategyResponse(
            recommendation=recommendation,
            radio_call=radio_call,
            confidence_pct=confidence,
            strategic_rationale=rationale,
            traffic_risk_assessment=traffic,
            undercut_threat_level=threat,
            plan_b_contingency=plan_b,
            optimal_pit_lap=optimal_lap,
            is_live_ai_generated=False,
            ai_model_used="PitWall OS Strategic Inference Engine (Deterministic Fallback)",
        )


ai_strategy_service = AIRaceStrategistService()

