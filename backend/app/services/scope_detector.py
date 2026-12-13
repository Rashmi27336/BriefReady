import re


def normalize(text):
    return re.sub(
        r"\s+",
        " ",
        text.lower()
    ).strip()


def extract_phrases(text):
    sentences = re.split(r"(?<=[.!?])\s+|\n+", text)

    return [
        sentence.strip()
        for sentence in sentences
        if sentence.strip()
    ]


def detect_scope_changes(original, updated):
    original_phrases = extract_phrases(original)
    updated_phrases = extract_phrases(updated)

    old_normalized = {
        normalize(item)
        for item in original_phrases
    }

    new_normalized = {
        normalize(item)
        for item in updated_phrases
    }

    added = [
        item
        for item in updated_phrases
        if normalize(item) not in old_normalized
    ]

    removed = [
        item
        for item in original_phrases
        if normalize(item) not in new_normalized
    ]

    return {
        "original_count": len(original_phrases),
        "updated_count": len(updated_phrases),
        "added_requirements": added,
        "removed_requirements": removed,
        "change_count": len(added),
        "has_changes": bool(added or removed),
        "warning": (
            "New or removed request statements were detected. "
            "Review them before treating them as approved scope changes."
        )
    }