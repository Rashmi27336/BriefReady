def analyze_risks(analysis):
    risks = []

    missing = analysis.get("missing_decisions", [])
    vague = analysis.get("vague_terms", [])
    requirements = analysis.get("requirements", [])

    for item in missing:
        priority = item.get("priority", "important")

        risks.append({
            "title": item.get("decision", "Unresolved decision"),
            "description": item.get(
                "why_it_matters",
                "This decision needs clarification."
            ),
            "severity": (
                "high" if priority == "critical" else "medium"
            ),
            "category": "Missing information",
            "recommendation": (
                "Ask the client to confirm this before work begins."
            )
        })

    for item in vague:
        risks.append({
            "title": f"Ambiguous wording: {item.get('term', 'Unknown')}",
            "description": item.get(
                "why_unclear",
                "The requirement is not measurable."
            ),
            "severity": "medium",
            "category": "Ambiguity",
            "recommendation": item.get(
                "clarification_hint",
                "Request a measurable explanation."
            )
        })

    for item in requirements:
        if item.get("status") == "unclear":
            risks.append({
                "title": item.get("text", "Unclear requirement"),
                "description": item.get(
                    "reason",
                    "The requirement needs clarification."
                ),
                "severity": "high",
                "category": "Requirement uncertainty",
                "recommendation": (
                    "Clarify the expected outcome with the client."
                )
            })

    high = sum(1 for risk in risks if risk["severity"] == "high")
    medium = sum(1 for risk in risks if risk["severity"] == "medium")

    return {
        "total_risks": len(risks),
        "high_risks": high,
        "medium_risks": medium,
        "risks": risks
    }