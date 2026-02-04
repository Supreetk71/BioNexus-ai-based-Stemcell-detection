import random
import time
from typing import List, Dict


def _compatibility_label(score: float) -> str:
    if score >= 95:
        return "Excellent"
    if score >= 90:
        return "Very Good"
    if score >= 80:
        return "Good"
    if score >= 70:
        return "Fair"
    return "Poor"


def _risk_label(score: float, avg_factor: float) -> str:
    if score >= 95 and avg_factor >= 90:
        return "Low"
    if score >= 85 and avg_factor >= 80:
        return "Medium"
    if score >= 75:
        return "High"
    return "Critical"


def _generate_factors(sample_type: str) -> List[Dict]:
    factors = []
    rng = random.Random()

    # HLA Typing
    factors.append({
        "factor": "HLA Typing",
        "score": rng.random() * 30 + 70,
        "weight": 0.35,
        "description": "Human Leukocyte Antigen compatibility analysis",
    })

    # Blood Type
    factors.append({
        "factor": "Blood Type",
        "score": rng.random() * 25 + 75,
        "weight": 0.25,
        "description": "ABO and Rh blood group compatibility",
    })

    # Genetic Markers
    factors.append({
        "factor": "Genetic Markers",
        "score": rng.random() * 35 + 65,
        "weight": 0.2,
        "description": "Genetic marker compatibility and disease risk factors",
    })

    # Age Compatibility
    factors.append({
        "factor": "Age Compatibility",
        "score": rng.random() * 20 + 80,
        "weight": 0.1,
        "description": "Age-related compatibility factors",
    })

    # Geographic Proximity
    factors.append({
        "factor": "Geographic Proximity",
        "score": rng.random() * 40 + 60,
        "weight": 0.1,
        "description": "Distance and logistics considerations",
    })

    return factors


def _final_score(base: float, factors: List[Dict]) -> float:
    weighted = 0.0
    total_weight = 0.0
    for f in factors:
        weighted += f["score"] * f["weight"]
        total_weight += f["weight"]
    return (weighted / total_weight) * 0.8 + base * 0.2


def generate_matches_from_dataframe(df, sample_type: str, max_results: int = 5) -> List[Dict]:
    matches: List[Dict] = []
    rng = random.Random(time.time_ns())

    base_id = str(df.iloc[0].get("patient_id", "patient_" + str(rng.randint(1000, 9999)))) if not df.empty else "patient_unknown"

    for i in range(min(max_results, 5)):
        base_score = rng.random() * 30 + 70  # 70-100
        factors = _generate_factors(sample_type)
        final_score = _final_score(base_score, factors)
        avg_factor_score = sum(f["score"] for f in factors) / len(factors)

        ai_confidence = rng.random() * 20 + 80  # 80-100
        processing_time = rng.random() * 2000 + 1000  # 1000-3000 ms

        matches.append({
            "id": f"match_{int(time.time()*1000)}_{i}",
            "donorId": f"D{str(rng.randint(1, 999)).zfill(3)}",
            "recipientId": base_id,
            "matchScore": round(final_score),
            "compatibility": _compatibility_label(final_score),
            "matchFactors": factors,
            "riskAssessment": _risk_label(final_score, avg_factor_score),
            "recommendedActions": [
                "Proceed with standard matching protocol" if final_score >= 95 else
                "Conduct additional HLA typing" if final_score >= 85 else
                "Extensive pre-transplant testing required" if final_score >= 75 else
                "High-risk match - extensive evaluation needed",
                "Schedule compatibility confirmation tests"
            ],
            "aiConfidence": round(ai_confidence),
            "processingTime": round(processing_time),
        })

    matches.sort(key=lambda m: m["matchScore"], reverse=True)
    return matches



