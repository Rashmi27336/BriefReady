
def calculate_readiness(analysis):
    requirements = analysis.get("requirements", [])
    missing_decisions = analysis.get("missing_decisions", [])
    vague_terms = analysis.get("vague_terms", [])

    confirmed = sum(
        1 for item in requirements
        if item.get("status") == "confirmed"
    )

    unclear = sum(
        1 for item in requirements
        if item.get("status") == "unclear"
    )

    missing_requirements = sum(
        1 for item in requirements
        if item.get("status") == "missing"
    )

    missing = len(missing_decisions) + missing_requirements
    vague_count = len(vague_terms)

    total = confirmed + unclear + missing

    if total == 0:
        score = 0
    else:
        score = round(
            (confirmed / total) * 100
            - min(15, vague_count * 2)
        )

    score = max(0, min(100, score))

    if score >= 80:
        level = "Ready for review"
        message = "Most requirements are clear. Review remaining details."
    elif score >= 55:
        level = "Needs clarification"
        message = "Some important project details need clarification."
    else:
        level = "Not ready to estimate"
        message = "Clarify the missing requirements before starting."

    return {
        "score": score,
        "level": level,
        "message": message,
        "confirmed_count": confirmed,
        "unclear_count": unclear,
        "missing_count": missing,
        "vague_count": vague_count
    }
