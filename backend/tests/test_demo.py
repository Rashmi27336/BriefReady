import os
import unittest
from app.analyzer import demo_analysis, verify_evidence


class DemoAnalyzerTests(unittest.TestCase):
    def test_evidence_is_copied_from_original_request(self):
        source = "Build a modern website quickly. Include a contact form."
        result = demo_analysis(source)
        for item in result.requirements:
            if item.evidence:
                self.assertIn(item.evidence.casefold(), source.casefold())
        for item in result.vague_terms:
            self.assertIn(item.evidence.casefold(), source.casefold())

    def test_vague_terms_are_flagged(self):
        result = demo_analysis("Create a modern and simple website ASAP.")
        self.assertGreaterEqual(len(result.vague_terms), 2)
        self.assertTrue(any(item.status == "unclear" for item in result.requirements))

    def test_missing_decisions_generate_questions(self):
        result = demo_analysis("Build a website.")
        self.assertGreater(len(result.missing_decisions), 0)
        self.assertGreater(len(result.client_questions), 0)

    def test_unverified_requirement_evidence_is_removed(self):
        source = "Build a portfolio website."
        result = demo_analysis(source)
        result.requirements.append(result.requirements[0].model_copy(update={"id": "bad", "evidence": "This phrase is not in source"}))
        verified = verify_evidence(result, source)
        self.assertFalse(any(item.id == "bad" for item in verified.requirements))


if __name__ == "__main__":
    unittest.main()
