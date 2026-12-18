
def generate_client_message(analysis, tone="professional"):

    questions = analysis.get("client_questions", [])

    priority_order = {
        "critical": 0,
        "important": 1,
        "optional": 2
    }

    questions = sorted(
        questions,
        key=lambda item: priority_order.get(
            item.get("priority", "optional"),
            2
        )
    )

    tone = str(tone).lower().strip()

    if tone == "friendly":
        greeting = "Hi!"
        introduction = (
            "Thanks for sharing your project idea. "
            "I have a few questions before we get started:"
        )
        closing = "Thanks! Looking forward to your response."

    elif tone == "formal":
        greeting = "Dear Client,"
        introduction = (
            "Thank you for providing your project requirements. "
            "Kindly clarify the following points:"
        )
        closing = (
            "Your clarification will help us prepare "
            "an accurate project scope.\n\nKind regards,"
        )

    else:
        greeting = "Hello,"
        introduction = (
            "Thank you for sharing your project requirements. "
            "Before proceeding, could you please clarify "
            "the following points?"
        )
        closing = (
            "Your answers will help us prepare an accurate "
            "project brief and avoid misunderstandings.\n\n"
            "Thank you!"
        )

    lines = [
        greeting,
        "",
        introduction,
        ""
    ]

    valid_questions = []

    for item in questions:
        if isinstance(item, str):
            question = item.strip()
        elif isinstance(item, dict):
            question = str(
                item.get("question", "")
            ).strip()
        else:
            question = ""

        if question:
            valid_questions.append(question)

    if valid_questions:
        for index, question in enumerate(
            valid_questions, start=1
        ):
            lines.append(f"{index}. {question}")
    else:
        lines.append(
            "Please review the prepared project brief "
            "and confirm that it matches your expectations."
        )

    lines.extend(["", closing])

    return "\n".join(lines)
