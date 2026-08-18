import httpx
import sys

# Force UTF-8 output encoding for Windows command line compatibility
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://127.0.0.1:8000"

def run_tests():
    print("==================================================")
    print("CIVICFIX FULL-STACK & GENERATIVE AI VERIFICATION")
    print("==================================================")

    client = httpx.Client(base_url=BASE_URL, timeout=10.0)

    # 1. Health check
    r = client.get("/api/health")
    assert r.status_code == 200, f"Health check failed: {r.text}"
    print("[PASS] 1. Health check passed:", r.json())

    # 2. Get Categories
    r = client.get("/api/categories")
    assert r.status_code == 200
    categories = r.json()
    assert "Pothole" in categories
    print(f"[PASS] 2. Categories retrieved: {len(categories)} categories")

    # 3. AI Improve Description
    r = client.post("/api/ai/improve-description", json={
        "title": "road crack",
        "description": "big crack on road dangerous",
        "category": "Road Damage"
    })
    assert r.status_code == 200
    imp = r.json()
    assert len(imp["improved_description"]) > len(imp["original_description"])
    print(f"[PASS] 3. [AI Improve Description] passed: '{imp['improved_description'][:65]}...'")

    # 4. AI Duplicate / Similar Issue Detection
    r = client.post("/api/ai/check-duplicates", json={
        "title": "pothole on road",
        "description": "big pothole",
        "category": "Pothole",
        "latitude": 12.9716,
        "longitude": 77.5946
    })
    assert r.status_code == 200
    dup = r.json()
    print(f"[PASS] 4. [AI Similar Issue Detection] passed: has_similar={dup['has_similar']}, explanation={dup.get('explanation')}")

    # 5. AI Analysis Endpoint (Category, Severity, Summary, Action, Dept)
    ai_payload = {
        "title": "Large pothole near Main Road",
        "description": "There is a large pothole on the road that is difficult for vehicles to avoid.",
        "category": "Pothole"
    }
    r = client.post("/api/ai/analyze", json=ai_payload)
    assert r.status_code == 200, f"AI analyze failed: {r.text}"
    ai_res = r.json()
    assert ai_res["category"] == "Pothole"
    assert ai_res["severity"] in ["High", "Medium", "Critical"]
    dept = ai_res.get("recommended_department") or ai_res.get("estimated_department")
    print(f"[PASS] 5. [AI Grievance Analysis] passed: [Severity: {ai_res['severity']}, Dept: {dept}]")

    # 6. Report / Create New Issue
    issue_payload = {
        "title": "Large pothole near Main Road",
        "description": "There is a large pothole on the road that is difficult for vehicles to avoid.",
        "category": ai_res["category"],
        "severity": ai_res["severity"],
        "priority": ai_res["severity"],
        "latitude": 12.9716,
        "longitude": 77.5946,
        "location_name": "MG Road near Metro Station",
        "landmark": "Opposite Cafe Coffee Day",
        "image_path": "/sample_images/pothole.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": ai_res["summary"],
        "ai_priority_reason": ai_res["priority_reason"],
        "ai_suggested_action": ai_res["suggested_action"],
        "ai_department": dept
    }
    r = client.post("/api/issues", json=issue_payload)
    assert r.status_code == 201, f"Issue creation failed: {r.text}"
    created_issue = r.json()
    issue_id = created_issue["id"]
    print(f"[PASS] 6. Created new civic grievance: ID = {issue_id}, Status = {created_issue['status']}")

    # 7. Fetch Single Issue Detail
    r = client.get(f"/api/issues/{issue_id}")
    assert r.status_code == 200
    assert r.json()["title"] == "Large pothole near Main Road"
    assert len(r.json()["updates"]) >= 1
    print(f"[PASS] 7. Verified single issue detail & timeline for {issue_id}")

    # 8. Fetch Map Points
    r = client.get("/api/issues/map")
    assert r.status_code == 200
    map_points = r.json()
    assert any(p["id"] == issue_id for p in map_points)
    print(f"[PASS] 8. Map points verified: {len(map_points)} active map markers")

    # 9. Admin Dashboard Stats
    r = client.get("/api/admin/dashboard")
    assert r.status_code == 200
    stats = r.json()
    assert stats["total_reports"] >= 1
    print(f"[PASS] 9. Admin dashboard stats passed: Total = {stats['total_reports']}, New = {stats['new_reports']}")

    # 10. AI Dashboard Situation Overview
    r = client.post("/api/ai/dashboard-overview", json={
        "total_reports": stats["total_reports"],
        "new_reports": stats["new_reports"],
        "in_progress": stats["in_progress"],
        "resolved": stats["resolved"],
        "high_priority_count": stats["high_priority_count"],
        "category_counts": stats["category_counts"],
        "status_counts": stats["status_counts"]
    })
    assert r.status_code == 200
    overview = r.json()
    assert len(overview["summary_bullets"]) >= 1
    print(f"[PASS] 10. [AI Situation Overview] passed: '{overview['headline']}' with {len(overview['summary_bullets'])} summary bullets")

    # 11. Generate Admin Brief (6 Sections)
    brief_payload = {
        "issue_id": issue_id,
        "title": created_issue["title"],
        "description": created_issue["description"],
        "category": created_issue["category"],
        "severity": created_issue["severity"],
        "location_name": created_issue["location_name"],
        "status": created_issue["status"]
    }
    r = client.post("/api/ai/admin-brief", json=brief_payload)
    assert r.status_code == 200, f"Admin brief failed: {r.text}"
    brief = r.json()
    assert "suggested_next_step" in brief
    print(f"[PASS] 11. [6-Section Admin Brief] passed: Next Step = '{brief['suggested_next_step']}'")

    # 12. AI Priority Assessment
    r = client.post("/api/ai/priority-assessment", json={
        "issue_id": issue_id,
        "title": created_issue["title"],
        "description": created_issue["description"],
        "category": created_issue["category"],
        "severity": created_issue["severity"],
        "location_name": created_issue["location_name"]
    })
    assert r.status_code == 200
    prio = r.json()
    assert len(prio["reasons"]) >= 1
    print(f"[PASS] 12. [AI Priority Assessment] passed: Level = {prio['priority_level']}, Score = {prio['priority_score']}/100")

    # 13. Admin Status Transition
    status_payload = {
        "status": "In Progress",
        "note": "Road repair crew dispatched with asphalt compactor under Work Order #RM-901.",
        "updated_by": "Chief Road Engineer"
    }
    r = client.put(f"/api/admin/issues/{issue_id}/status", json=status_payload)
    assert r.status_code == 200
    updated_issue = r.json()
    assert updated_issue["status"] == "In Progress"
    print(f"[PASS] 13. Admin updated status to 'In Progress' for {issue_id}")

    # 14. Check Resident In-App Notifications
    r = client.get("/api/notifications?email=resident@civicfix.demo")
    assert r.status_code == 200
    notifs = r.json()
    assert any(n["issue_id"] == issue_id for n in notifs)
    print(f"[PASS] 14. Resident notification received: '{notifs[0]['title']}: {notifs[0]['message'][:50]}...'")

    print("==================================================")
    print("ALL 14 END-TO-END VERIFICATION TESTS PASSED (100%)!")
    print("==================================================")

if __name__ == "__main__":
    run_tests()
