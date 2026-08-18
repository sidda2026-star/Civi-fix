import os
import json
import math
import logging
import httpx
from datetime import datetime
from typing import Dict, Any, Optional, List

logger = logging.getLogger("civicfix.ai")

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.3-70b-versatile"

def get_groq_api_key() -> Optional[str]:
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    return api_key if api_key else None

def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates geographical distance between two GPS coordinates in meters."""
    R = 6371000  # Radius of earth in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 1)

# ==========================================
# 1. RESIDENT AI: ISSUE ANALYSIS
# ==========================================

def deterministic_fallback_analysis(title: str, description: str, category_hint: Optional[str] = None) -> Dict[str, Any]:
    text = f"{title} {description}".lower()
    
    # 1. Category Detection
    category = "Other"
    department = "Public Works Department"
    
    if any(k in text for k in ["pothole", "crater", "road crack", "asphalt", "bump", "pavement crack"]):
        category = "Pothole"
        department = "Road Maintenance & Highways"
    elif any(k in text for k in ["garbage", "trash", "waste", "dumping", "litter", "refuse", "debris", "filth"]):
        category = "Garbage"
        department = "Solid Waste Management"
    elif any(k in text for k in ["streetlight", "street light", "lamp", "dark", "bulb", "flickering", "lighting", "pole"]):
        category = "Streetlight"
        department = "Municipal Electrical Services"
    elif any(k in text for k in ["water leak", "pipe burst", "pipe", "pipeline", "gushing", "water supply", "valve"]):
        category = "Water Leakage"
        department = "Water Supply & Utilities"
    elif any(k in text for k in ["drain", "drainage", "sewage", "sewer", "clogged", "overflow", "gutter", "stagnant"]):
        category = "Drainage"
        department = "Drainage & Sewerage Board"
    elif any(k in text for k in ["tree", "branch", "fallen", "uprooted", "trunk", "foliage"]):
        category = "Fallen Tree"
        department = "Parks & Horticulture"
    elif any(k in text for k in ["footpath", "sidewalk", "divider", "pavement", "bridge", "railing", "manhole", "barrier"]):
        category = "Road Damage"
        department = "Public Infrastructure Division"
    elif category_hint and category_hint != "Other":
        category = category_hint

    # 2. Severity & Priority Reason Detection
    severity = "Medium"
    priority_reason = f"Standard civic grievance for {category} requiring routine municipal inspection and repair."
    
    high_urgency_words = ["danger", "hazard", "school", "hospital", "market", "main road", "highway", "accident", "emergency", "severe", "huge", "deep", "flooding", "burst", "open manhole", "exposed wire"]
    critical_words = ["electric shock", "exposed high voltage", "major collapse", "trapped", "gas leak", "active hazard to life", "catastrophic"]

    if any(k in text for k in critical_words):
        severity = "Critical"
        priority_reason = "Severe public safety hazard identified with active risk of injury, electrocution, or major infrastructure collapse."
    elif any(k in text for k in high_urgency_words):
        severity = "High"
        priority_reason = f"Located in a high-traffic pedestrian or vehicle corridor with elevated safety and traffic disruption risks."
    elif any(k in text for k in ["minor", "small", "paint", "faded", "isolated", "aesthetic"]):
        severity = "Low"
        priority_reason = "Non-hazardous civic issue with low immediate safety impact, suitable for scheduled routine maintenance."

    # 3. Suggested Action
    actions = {
        "Pothole": "Inspect the location, place temporary cautionary markers, and dispatch asphalt cold-mix repair crew.",
        "Garbage": "Dispatch sanitary clearing compactor truck and sanitize the surrounding waste collection perimeter.",
        "Streetlight": "Dispatch electrical bucket-truck to replace damaged lamp luminaire and inspect underground feeder circuit.",
        "Water Leakage": "Isolate localized pipeline valve immediately to prevent potable water loss and arrange pipe welding.",
        "Drainage": "Deploy suction and de-silting jetting vehicle to clear obstruction and prevent backflow waterlogging.",
        "Fallen Tree": "Deploy quick-response chainsaw crew to cut fallen limb, clear vehicular carriageway, and transport timber.",
        "Road Damage": "Inspect structural foundation, barricade damaged section, and prepare surface restoration plan.",
        "Other": "Assign field inspector for on-site verification and dispatch relevant maintenance contractor."
    }
    suggested_action = actions.get(category, actions["Other"])

    summary = f"A {category.lower()} issue has been reported: '{title}'. {description[:120]}."

    return {
        "category": category,
        "severity": severity,
        "summary": summary,
        "priority_reason": priority_reason,
        "suggested_action": suggested_action,
        "recommended_department": department,
        "estimated_department": department,
        "is_ai_fallback": True,
        "ai_model": "CivicFix Heuristic Engine (Deterministic Fallback)"
    }

async def analyze_issue_with_ai(title: str, description: str, category_hint: Optional[str] = None) -> Dict[str, Any]:
    api_key = get_groq_api_key()
    if not api_key:
        logger.info("No GROQ_API_KEY set. Using deterministic fallback analysis.")
        return deterministic_fallback_analysis(title, description, category_hint)

    prompt = f"""You are CivicFix AI, an expert municipal engineering and civic triage assistant.
Analyze the following civic issue report submitted by a resident:

Title: {title}
Description: {description}
Initial Category Hint: {category_hint or 'None'}

Valid Categories:
- Pothole
- Garbage
- Streetlight
- Water Leakage
- Drainage
- Road Damage
- Fallen Tree
- Other

Valid Severity Levels:
- Low
- Medium
- High
- Critical

Respond ONLY with a valid JSON object strictly matching this schema:
{{
  "category": "One of the valid categories above",
  "severity": "Low | Medium | High | Critical",
  "summary": "Concise 1-2 sentence operational summary of the issue",
  "priority_reason": "Clear explanation of why this severity level was assigned and potential public risks",
  "suggested_action": "Specific tactical action step for municipal workers",
  "recommended_department": "Name of responsible municipal department (e.g., Road Maintenance, Solid Waste Management, Electrical Department, Water & Sewerage, Parks & Forestry)"
}}
"""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": "You are a specialized municipal civic issue classification AI. You only reply with valid JSON. Do not invent departments or coordinates."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"}
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(GROQ_API_URL, json=payload, headers=headers)
            
            if response.status_code == 200:
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                parsed = json.loads(content)
                dept = parsed.get("recommended_department") or parsed.get("estimated_department", "Public Works Department")
                
                return {
                    "category": parsed.get("category", "Other"),
                    "severity": parsed.get("severity", "Medium"),
                    "summary": parsed.get("summary", title),
                    "priority_reason": parsed.get("priority_reason", "Assessed based on civic impact and safety hazard."),
                    "suggested_action": parsed.get("suggested_action", "Schedule on-site inspection and necessary repairs."),
                    "recommended_department": dept,
                    "estimated_department": dept,
                    "is_ai_fallback": False,
                    "ai_model": f"Groq {GROQ_MODEL}"
                }
            else:
                logger.warning(f"Groq API status {response.status_code}. Using fallback.")
                return deterministic_fallback_analysis(title, description, category_hint)
    except Exception as e:
        logger.warning(f"Groq API error: {e}. Using fallback.")
        return deterministic_fallback_analysis(title, description, category_hint)

# ==========================================
# 2. RESIDENT AI: IMPROVE DESCRIPTION
# ==========================================

def deterministic_improve_description(title: str, description: str, category_hint: Optional[str] = None) -> Dict[str, Any]:
    text = description.strip()
    cat = category_hint or "civic issue"
    
    improvements = [
        "Expanded concise keywords into full descriptive sentences.",
        "Added context on potential vehicle, pedestrian, or neighborhood impact.",
        "Formulated clear municipal grievance phrasing for field inspection."
    ]

    if len(text.split()) < 4:
        improved = f"There is an active {cat.lower()} concern at the reported location ({title}). The condition may cause safety hazards and inconvenience for passing vehicles and pedestrians, and requires municipal inspection and timely repair."
    else:
        improved = f"There is a reported issue regarding {title.lower()}: {text}. This situation creates noticeable inconvenience and potential safety risks for residents in the immediate vicinity, requiring field inspection and appropriate remedial action by municipal authorities."

    return {
        "original_description": description,
        "improved_description": improved,
        "key_improvements": improvements,
        "is_ai_fallback": True
    }

async def improve_description_with_ai(title: str, description: str, category_hint: Optional[str] = None) -> Dict[str, Any]:
    api_key = get_groq_api_key()
    if not api_key:
        return deterministic_improve_description(title, description, category_hint)

    prompt = f"""You are CivicFix Report Assistant. A resident has submitted a brief or informal description of a civic issue:

Title: {title}
Original Description: {description}
Category: {category_hint or 'Unspecified'}

Your task is to rephrase and expand this into a clear, professional, well-structured civic grievance report (2 to 3 sentences).
It should clearly state what the problem is, why it creates difficulty or safety risks for residents/vehicles, and request appropriate municipal inspection.
Do NOT invent new facts or non-existent landmarks.

Respond ONLY with valid JSON:
{{
  "improved_description": "The improved, polished 2-3 sentence description.",
  "key_improvements": [
    "Brief note on what was clarified",
    "Brief note on safety context added"
  ]
}}
"""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": "You are a helpful civic report writing assistant. Reply strictly with JSON."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.3,
        "response_format": {"type": "json_object"}
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(GROQ_API_URL, json=payload, headers=headers)
            if response.status_code == 200:
                parsed = json.loads(response.json()["choices"][0]["message"]["content"])
                return {
                    "original_description": description,
                    "improved_description": parsed.get("improved_description", description),
                    "key_improvements": parsed.get("key_improvements", ["Improved clarity and structure for municipal field review."]),
                    "is_ai_fallback": False
                }
            else:
                return deterministic_improve_description(title, description, category_hint)
    except Exception as e:
        logger.warning(f"Improve description Groq error: {e}. Using fallback.")
        return deterministic_improve_description(title, description, category_hint)

# ==========================================
# 3. ADMIN AI: GENERATE ADMIN BRIEF
# ==========================================

def deterministic_admin_brief(issue_dict: Dict[str, Any]) -> Dict[str, Any]:
    category = issue_dict.get("category", "General")
    severity = issue_dict.get("severity", "Medium")
    location_name = issue_dict.get("location_name", "the reported location")
    issue_id = issue_dict.get("id", "CF-0000")
    title = issue_dict.get("title", "")

    urgency_map = {"Critical": 95, "High": 80, "Medium": 50, "Low": 25}
    urgency_score = urgency_map.get(severity, 50)

    dept_map = {
        "Pothole": "Road Maintenance & Highways",
        "Garbage": "Solid Waste Management",
        "Streetlight": "Municipal Electrical Services",
        "Water Leakage": "Water Supply & Utilities",
        "Drainage": "Drainage & Sewerage Board",
        "Fallen Tree": "Parks & Forestry",
        "Road Damage": "Public Infrastructure Division"
    }
    department = dept_map.get(category, "Public Works Department")

    impact_map = {
        "Pothole": "May create vehicle damage, collision hazards for two-wheelers, and vehicular slowdowns.",
        "Garbage": "May attract pests, generate sanitation hazards, and block pedestrian sidewalk access.",
        "Streetlight": "Creates dark pedestrian stretches and heightens nocturnal traffic collision risks.",
        "Water Leakage": "May cause substantial treated drinking water loss and subterranean soil erosion.",
        "Drainage": "May cause backflow wastewater stagnation, mosquito breeding, and localized flash flooding.",
        "Fallen Tree": "Blocks vehicular thoroughfare and emergency vehicle transit routes.",
        "Road Damage": "Progressive structural deterioration posing trip and vehicle axle damage risks.",
    }
    impact = impact_map.get(category, "May cause public inconvenience and infrastructure degradation if unresolved.")

    next_step_map = {
        "Pothole": "Assign the report to the Road Maintenance asphalt dispatch unit for same-day patching.",
        "Garbage": "Assign report to the Ward Sanitation Supervisor for compactor truck routing.",
        "Streetlight": "Assign report to the Electrical Line Inspector for luminaire and feeder circuit testing.",
        "Water Leakage": "Dispatch emergency water pipe welding crew and verify feeder line valve isolation.",
        "Drainage": "Route work order to the Drainage jetting truck team for immediate desilting.",
        "Fallen Tree": "Dispatch quick-response chainsaw crew to clear carriageway obstruction.",
        "Road Damage": "Schedule site assessment by civil engineer and erect temporary safety barricades.",
    }
    next_step = next_step_map.get(category, f"Assign the report to the {department} team for inspection.")

    return {
        "issue_id": issue_id,
        "issue_summary": f"Reported {category.lower()} issue at {location_name}: '{title}'.",
        "impact": impact,
        "priority": severity,
        "priority_reason": f"The reported {category.lower()} is rated as {severity} severity based on potential safety impacts and public thoroughfare exposure.",
        "recommended_action": f"Inspect the location and arrange temporary warning measures followed by permanent repair.",
        "recommended_department": department,
        "suggested_next_step": next_step,
        "urgency_score": urgency_score,
        "is_ai_fallback": True
    }

async def generate_admin_brief(issue_dict: Dict[str, Any]) -> Dict[str, Any]:
    api_key = get_groq_api_key()
    if not api_key:
        return deterministic_admin_brief(issue_dict)

    title = issue_dict.get("title", "")
    description = issue_dict.get("description", "")
    category = issue_dict.get("category", "Other")
    severity = issue_dict.get("severity", "Medium")
    location_name = issue_dict.get("location_name", "Unspecified")
    issue_id = issue_dict.get("id", "CF-0000")

    prompt = f"""You are CivicFix Operations AI. Prepare an executive operational brief for the Municipal Administrator regarding civic grievance #{issue_id}.

ISSUE DETAILS:
ID: {issue_id}
Title: {title}
Category: {category}
Severity: {severity}
Location: {location_name}
Description: {description}

Produce a structured operational brief in JSON:
{{
  "issue_summary": "Concise executive summary (1-2 sentences)",
  "impact": "Operational impact on road safety, public health, or traffic movement",
  "priority": "{severity}",
  "priority_reason": "Specific reasoning why this priority level was assigned",
  "recommended_action": "Tactical immediate administrative instruction for field crew",
  "recommended_department": "Name of responsible department",
  "suggested_next_step": "Clear next administrative action for the administrator to execute",
  "urgency_score": integer between 1 and 100
}}
"""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": "You are an executive municipal operations AI. Reply strictly with JSON."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"}
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(GROQ_API_URL, json=payload, headers=headers)
            if response.status_code == 200:
                parsed = json.loads(response.json()["choices"][0]["message"]["content"])
                return {
                    "issue_id": issue_id,
                    "issue_summary": parsed.get("issue_summary", f"{category} reported at {location_name}."),
                    "impact": parsed.get("impact", "May affect public safety and vehicular movement."),
                    "priority": parsed.get("priority", severity),
                    "priority_reason": parsed.get("priority_reason", f"Assessed as {severity} priority based on public safety."),
                    "recommended_action": parsed.get("recommended_action", "Inspect the location and arrange field repair."),
                    "recommended_department": parsed.get("recommended_department", "Public Works Department"),
                    "suggested_next_step": parsed.get("suggested_next_step", f"Assign the report to the responsible team for inspection."),
                    "urgency_score": parsed.get("urgency_score", 70),
                    "is_ai_fallback": False
                }
            else:
                return deterministic_admin_brief(issue_dict)
    except Exception as e:
        logger.warning(f"Groq admin brief error: {e}. Using fallback.")
        return deterministic_admin_brief(issue_dict)

# ==========================================
# 4. ADMIN AI: PRIORITY ASSESSMENT
# ==========================================

def assess_priority_explanation(issue_dict: Dict[str, Any]) -> Dict[str, Any]:
    severity = issue_dict.get("severity", "Medium")
    category = issue_dict.get("category", "Other")
    title = issue_dict.get("title", "")
    hours_pending = issue_dict.get("hours_pending", 0.0)

    reasons = []
    
    if severity == "Critical":
        reasons.append("Immediate public safety hazard or life-safety risk detected.")
        reasons.append("High probability of infrastructure damage or service disruption.")
        score = 95
    elif severity == "High":
        reasons.append("Significant civic infrastructure defect located in active urban corridor.")
        reasons.append("High pedestrian or vehicle traffic exposure increases accident risks.")
        score = 80
    elif severity == "Medium":
        reasons.append("Standard civic grievance requiring routine municipal intervention.")
        reasons.append("Moderate inconvenience to neighborhood residents.")
        score = 50
    else:
        reasons.append("Low immediate hazard risk; non-urgent cosmetic or isolated condition.")
        score = 25

    if category in ["Water Leakage", "Road Damage", "Drainage", "Fallen Tree"]:
        reasons.append(f"Hazard multiplier applied for {category} category.")
        score = min(100, score + 10)

    if hours_pending > 48:
        reasons.append(f"Pending SLA duration ({round(hours_pending, 1)} hrs) elevates triage priority.")
        score = min(100, score + 5)

    return {
        "priority_level": f"{severity.upper()} PRIORITY",
        "priority_score": score,
        "reasons": reasons,
        "explanation": "AI-assisted priority — administrator can override.",
        "is_ai_fallback": True
    }

# ==========================================
# 5. SIMILAR / DUPLICATE ISSUE DETECTION
# ==========================================

def detect_similar_issues_service(
    title: str,
    description: str,
    category: str,
    latitude: float,
    longitude: float,
    existing_issues: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Lightweight geospatial & categorical similarity detection.
    Finds existing open grievances within 500 meters with matching category or keywords.
    """
    query_text = f"{title} {description}".lower()
    
    for issue in existing_issues:
        # Skip resolved or rejected issues
        if issue.get("status") in ["Resolved", "Rejected"]:
            continue
            
        i_lat = issue.get("latitude")
        i_lng = issue.get("longitude")
        if not i_lat or not i_lng:
            continue

        dist_m = haversine_distance_meters(latitude, longitude, i_lat, i_lng)
        
        # Check if within 500 meters and same category or matching keywords
        same_category = issue.get("category") == category
        existing_text = f"{issue.get('title', '')} {issue.get('description', '')}".lower()
        
        keyword_overlap = False
        for kw in ["pothole", "garbage", "streetlight", "leak", "drain", "tree", "crack"]:
            if kw in query_text and kw in existing_text:
                keyword_overlap = True
                break

        if dist_m <= 500 and (same_category or keyword_overlap):
            cat_display = issue.get('category', 'civic issue').lower()
            explanation = f"A similar {cat_display} was already reported approximately {int(dist_m)} meters away."
            
            return {
                "has_similar": True,
                "similar_issue": {
                    "id": issue.get("id"),
                    "title": issue.get("title"),
                    "category": issue.get("category"),
                    "status": issue.get("status"),
                    "severity": issue.get("severity"),
                    "location_name": issue.get("location_name"),
                    "created_at": str(issue.get("created_at"))
                },
                "distance_meters": dist_m,
                "explanation": explanation
            }

    return {
        "has_similar": False,
        "similar_issue": None,
        "distance_meters": None,
        "explanation": None
    }

# ==========================================
# 6. ADMIN AI: SITUATION OVERVIEW
# ==========================================

def deterministic_situation_overview(stats: Dict[str, Any]) -> Dict[str, Any]:
    total = stats.get("total_reports", 0)
    new_rep = stats.get("new_reports", 0)
    in_prog = stats.get("in_progress", 0)
    resolved = stats.get("resolved", 0)
    high_prio = stats.get("high_priority_count", 0)
    cat_counts = stats.get("category_counts", {})

    top_cat = "Pothole"
    top_count = 0
    if cat_counts:
        top_cat, top_count = max(cat_counts.items(), key=lambda x: x[1])

    bullets = [
        f"{total} total civic grievance records currently tracked in municipal database.",
        f"{high_prio} high or critical priority reports require urgent field intervention.",
        f"{top_cat} issues represent the largest category volume with {top_count} reported grievances.",
        f"{new_rep} newly submitted reports are currently awaiting initial administrative review.",
        f"{in_prog} issues are actively assigned to field maintenance units."
    ]

    takeaway = f"Focus priority dispatches on {top_cat} hazards and address the {new_rep} unassigned grievances to maintain response SLAs."

    return {
        "headline": "AI Municipal Situation Overview",
        "summary_bullets": bullets,
        "executive_takeaway": takeaway,
        "ai_generated_at": datetime.utcnow(),
        "is_ai_fallback": True
    }

async def generate_situation_overview_with_ai(stats: Dict[str, Any]) -> Dict[str, Any]:
    api_key = get_groq_api_key()
    if not api_key:
        return deterministic_situation_overview(stats)

    total = stats.get("total_reports", 0)
    new_rep = stats.get("new_reports", 0)
    in_prog = stats.get("in_progress", 0)
    resolved = stats.get("resolved", 0)
    high_prio = stats.get("high_priority_count", 0)
    cat_counts = stats.get("category_counts", {})

    prompt = f"""You are CivicFix Operations AI. Summarize the current real municipal database statistics for the City Administrator:

STATISTICS:
- Total Reports: {total}
- New Unreviewed Reports: {new_rep}
- In Progress: {in_prog}
- Resolved: {resolved}
- High/Critical Priority: {high_prio}
- Category Breakdown: {json.dumps(cat_counts)}

Do NOT fabricate numbers. Use only the provided statistics.
Produce a structured summary in JSON:
{{
  "headline": "Short executive title",
  "summary_bullets": [
    "Point 1 highlighting active count and urgency",
    "Point 2 highlighting dominant category",
    "Point 3 highlighting pending reviews or progress"
  ],
  "executive_takeaway": "One tactical recommendation for the administrator today"
}}
"""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": "You are a municipal intelligence AI. Reply strictly with valid JSON. Never invent statistics."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"}
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(GROQ_API_URL, json=payload, headers=headers)
            if response.status_code == 200:
                parsed = json.loads(response.json()["choices"][0]["message"]["content"])
                return {
                    "headline": parsed.get("headline", "AI Municipal Situation Overview"),
                    "summary_bullets": parsed.get("summary_bullets", []),
                    "executive_takeaway": parsed.get("executive_takeaway", "Prioritize pending urgent reviews."),
                    "ai_generated_at": datetime.utcnow(),
                    "is_ai_fallback": False
                }
            else:
                return deterministic_situation_overview(stats)
    except Exception as e:
        logger.warning(f"Situation overview error: {e}. Using fallback.")
        return deterministic_situation_overview(stats)
