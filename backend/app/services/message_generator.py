def generate_client_message(analysis):

    questions = analysis.get("client_questions", [])

    if not questions:
        return (
            "Hello,\n\n"
            "Thank you for sharing the project requirements. "
            "We will review the brief and contact you if any "
            "additional clarification is required.\n\n"
            "Thank you."
        )

    priority_order = {
        "critical": 0,
        "important": 1,
        "optional": 2
    }

    sorted_questions = sorted(
        questions,
        key=lambda item: priority_order.get(
            item.get("priority", "optional"),
            2
        )
    )

    lines = [
        "Hello,",
        "",
        "Thank you for sharing your project requirements.",
        "Before we proceed, could you please clarify the following points?",
        ""
    ]

    for index, item in enumerate(sorted_questions, start=1):
        lines.append(
            f"{index}. {item.get('question', '')}"
        )

    lines.extend([
        "",
        "Your answers will help us prepare an accurate project brief "
        "and avoid misunderstandings.",
        "",
        "Thank you!"
    ])

    return "\n".join(lines)