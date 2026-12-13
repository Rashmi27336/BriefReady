def calculate_readiness(analysis):
    requirements = analysis.get("requirements", [])
    missing = analysis.get("missing_decisions", [])
    vague = analysis.get("vague_terms", [])

    confirmed = sum(
        1 for item in requirements
        if item.get("status") == "confirmed"
    )

    unclear = sum(
        1 for item in requirements
        if item.get("status") == "unclear"
    )

    total = confirmed + unclear + len(missing)

    if total == 0:
        score = 0
    else:
        score = round((confirmed / total) * 100)

    if missing:
        score = min(score, 95)

    if score >= 80:
        level = "Ready"
        message = "The project has a strong foundation."
    elif score >= 50:
        level = "Needs clarification"
        message = "Some important details remain unresolved."
    else:
        level = "Not ready"
        message = "Clarify important requirements before starting."

    return {
        "score": score,
        "level": level,
        "message": message,
        "confirmed_count": confirmed,
        "unclear_count": unclear,
        "missing_count": len(missing),
        "vague_count": len(vague)
    }