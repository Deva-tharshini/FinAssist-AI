import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.ai.evidence_assessor import assess_claims
from backend.app.ai.schemas import Claim


DATASET_PATH = (
    Path(__file__).parent / "evidence_assessment_cases.json"
)


def load_dataset():
    with open(DATASET_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


def prepare_evidence(case):
    """Convert dataset evidence into the expected input format."""

    return [
        {
            "evidence_id": item["evidence_id"],
            "retrieved_text": item["text"],
            "relevance_score": 1.0,
            "source_metadata": {
                "document_title": "Synthetic Evaluation Data",
                "source_name": "FinAssist Evaluation Dataset"
            }
        }
        for item in case["evidence"]
    ]


def evaluate_case(case):
    case_id = case["case_id"]
    evidence = prepare_evidence(case)

    # Handle multiple-claim evaluation.
    if case.get("category") == "multiple_claims":

        claims = [
            Claim(
                claim_id=item["claim_id"],
                claim_text=item["text"]
            )
            for item in case["claims"]
        ]

        assessments = assess_claims(claims, evidence)

        if len(assessments) != len(claims):
            raise RuntimeError(
                "Assessment count does not match claim count."
            )

        expected_results = {
            item["claim_id"]: item["expected_status"]
            for item in case["claims"]
        }

        actual_results = {
            item.claim_id: item.status
            for item in assessments
        }

        claim_results = []

        for claim_id, expected in expected_results.items():

            actual = actual_results.get(claim_id)

            claim_results.append({
                "claim_id": claim_id,
                "expected": expected,
                "actual": actual,
                "result": (
                    "PASS"
                    if actual == expected
                    else "FAIL"
                )
            })

        overall_result = (
            "PASS"
            if all(
                item["result"] == "PASS"
                for item in claim_results
            )
            else "FAIL"
        )

        return {
            "case_id": case_id,
            "result": overall_result,
            "claim_results": claim_results
        }

    # Handle normal single-claim evaluation.
    claim = Claim(
        claim_id="C1",
        claim_text=case["claim"]
    )

    assessments = assess_claims([claim], evidence)

    if len(assessments) != 1:
        raise RuntimeError(
            "Expected exactly one claim assessment."
        )

    actual_status = assessments[0].status
    expected_status = case["expected_status"]

    return {
        "case_id": case_id,
        "expected": expected_status,
        "actual": actual_status,
        "result": (
            "PASS"
            if actual_status == expected_status
            else "FAIL"
        )
    }


def main():

    dataset = load_dataset()
    results = []

    print("\nFinAssist AI - Evidence Assessment Evaluation")
    print("=" * 55)

    for case in dataset["cases"]:

        try:
            result = evaluate_case(case)

        except Exception as error:
            result = {
                "case_id": case["case_id"],
                "result": "ERROR",
                "reason": str(error)
            }

        results.append(result)

        print(f"\nCase: {result['case_id']}")

        if result["result"] == "ERROR":

            print("Result: ERROR")
            print("Reason:", result["reason"])

        elif "claim_results" in result:

            for claim in result["claim_results"]:

                print(f"\n  Claim: {claim['claim_id']}")
                print("  Expected:", claim["expected"])
                print("  Actual:", claim["actual"])
                print("  Result:", claim["result"])

            print("\nOverall Case Result:", result["result"])

        else:

            print("Expected:", result["expected"])
            print("Actual:", result["actual"])
            print("Result:", result["result"])

    passed = sum(
        item["result"] == "PASS"
        for item in results
    )

    failed = sum(
        item["result"] == "FAIL"
        for item in results
    )

    errors = sum(
        item["result"] == "ERROR"
        for item in results
    )

    total = len(results)

    print("\n" + "=" * 55)
    print("EVALUATION SUMMARY")
    print("=" * 55)

    print("Total cases:", total)
    print("Passed:", passed)
    print("Failed:", failed)
    print("Errors:", errors)
    print("Skipped: 0")

    if total > 0:
        accuracy = (passed / total) * 100
        print(f"Accuracy: {accuracy:.2f}%")
    else:
        print("Accuracy: Not available")

    print("=" * 55)


if __name__ == "__main__":
    main()