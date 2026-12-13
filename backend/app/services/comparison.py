def compare_analyses(old_analysis, new_analysis):

    old_requirements = old_analysis.get("requirements", [])
    new_requirements = new_analysis.get("requirements", [])

    old_items = {
        item.get("text", "").strip().lower(): item
        for item in old_requirements
    }

    new_items = {
        item.get("text", "").strip().lower(): item
        for item in new_requirements
    }

    added = [
        item for key, item in new_items.items()
        if key not in old_items
    ]

    removed = [
        item for key, item in old_items.items()
        if key not in new_items
    ]

    status_changed = []

    for key in old_items.keys() & new_items.keys():
        old_status = old_items[key].get("status")
        new_status = new_items[key].get("status")

        if old_status != new_status:
            status_changed.append({
                "requirement": new_items[key].get("text"),
                "old_status": old_status,
                "new_status": new_status
            })

    return {
        "added": added,
        "removed": removed,
        "status_changed": status_changed,
        "summary": {
            "added_count": len(added),
            "removed_count": len(removed),
            "status_changed_count": len(status_changed)
        }
    }