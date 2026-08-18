from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from .models import User, Issue, IssueUpdate, AdminNote, Notification

SAMPLE_ISSUES = [
    {
        "id": "CF-1001",
        "title": "Large pothole near Main Road Intersection",
        "description": "Deep asphalt crater on the right carriageway creating hazard for two-wheelers and night traffic.",
        "category": "Pothole",
        "severity": "High",
        "priority": "High",
        "status": "In Progress",
        "latitude": 12.9716,
        "longitude": 77.5946,
        "location_name": "MG Road & Brigade Junction, Central Ward",
        "landmark": "Opposite Metro Station Exit B",
        "image_path": "/sample_images/pothole.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Substantial road cavity on high-density arterial road risking vehicular axle damage and motorcycle skidding.",
        "ai_priority_reason": "High-traffic intersection during peak hours; potential collision risk.",
        "ai_suggested_action": "Deploy rapid asphalt cold-patching unit and place reflective cautionary cones.",
        "ai_department": "Road Maintenance & Infrastructure",
        "days_ago": 3,
        "updates": [
            ("Submitted", "Issue logged by resident with geo-coordinates.", "System", 3),
            ("Under Review", "Automated AI triage confirmed High severity. Assigned to road engineer.", "Admin", 2),
            ("In Progress", "Road maintenance team dispatched with hot mix patcher.", "Roads Dept", 1)
        ],
        "admin_notes": [
            ("Contractor notified under Work Order #RM-882. ETA 24 hours.", "Chief Engineer")
        ]
    },
    {
        "id": "CF-1002",
        "title": "Garbage accumulation near Sector 4 Bus Shelter",
        "description": "Unattended municipal waste overflowing onto public pavement attracting stray animals and blocking commuter access.",
        "category": "Garbage",
        "severity": "Medium",
        "priority": "Medium",
        "status": "Assigned",
        "latitude": 12.9785,
        "longitude": 77.6012,
        "location_name": "Sector 4 Bus Terminal, West Extension",
        "landmark": "Near Public Library",
        "image_path": "/sample_images/garbage.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Municipal waste accumulation near transit point causing hygiene risks and pedestrian obstruction.",
        "ai_priority_reason": "Public transit zone with high daily footfall.",
        "ai_suggested_action": "Schedule immediate mechanical compactor pickup and place secondary waste bins.",
        "ai_department": "Solid Waste Management",
        "days_ago": 2,
        "updates": [
            ("Submitted", "Resident uploaded photographic grievance.", "System", 2),
            ("Assigned", "Assigned to Ward 14 Sanitation Inspector for cleanup.", "Sanitation Admin", 1)
        ],
        "admin_notes": [
            ("Sanitation vehicle #22 rerouted for midday clearance.", "Ward Supervisor")
        ]
    },
    {
        "id": "CF-1003",
        "title": "Non-functional streetlight on Community Park Walkway",
        "description": "Two consecutive streetlights are dark for past 4 days creating unsafe conditions for evening pedestrians.",
        "category": "Streetlight",
        "severity": "Medium",
        "priority": "Medium",
        "status": "Under Review",
        "latitude": 12.9654,
        "longitude": 77.5872,
        "location_name": "Silver Oak Park Perimeter, North Avenue",
        "landmark": "Behind Community Recreation Hall",
        "image_path": "/sample_images/streetlight.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Consecutive luminaire outage in pedestrian park corridor elevating evening safety concerns.",
        "ai_priority_reason": "Low-light safety hazard for walkers and vulnerable residents.",
        "ai_suggested_action": "Check underground feeder circuit and replace 120W LED luminaire.",
        "ai_department": "Municipal Electrical Services",
        "days_ago": 4,
        "updates": [
            ("Submitted", "Issue registered with coordinate verification.", "System", 4),
            ("Under Review", "Queued for electrical line testing.", "Admin", 3)
        ],
        "admin_notes": []
    },
    {
        "id": "CF-1004",
        "title": "High-pressure potable water pipeline leakage",
        "description": "Continuous freshwater gushing from cracked main pipeline under sidewalk, flooding nearby road curb.",
        "category": "Water Leakage",
        "severity": "Critical",
        "priority": "Critical",
        "status": "In Progress",
        "latitude": 12.9834,
        "longitude": 77.5912,
        "location_name": "Market Road, Block 3",
        "landmark": "Next to Central Vegetable Market",
        "image_path": "/sample_images/water_leak.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "High volume pressurized potable water burst risking road foundation erosion and clean water wastage.",
        "ai_priority_reason": "Massive loss of treated water and risk of subgrade cavitation.",
        "ai_suggested_action": "Isolate pipeline feeder valve immediately and deploy emergency pipe weld team.",
        "ai_department": "Water Supply & Utilities",
        "days_ago": 1,
        "updates": [
            ("Submitted", "Resident emergency report flagged by AI triage.", "System", 1),
            ("Under Review", "Escalated to critical queue.", "Admin", 1),
            ("In Progress", "Valve isolated; excavation and sleeve welding currently underway.", "Water Board", 0)
        ],
        "admin_notes": [
            ("Water supply temporarily rerouted via bypass 2B during repairs.", "Operations Control")
        ]
    },
    {
        "id": "CF-1005",
        "title": "Storm drainage blockage with stagnant wastewater",
        "description": "Drain outlet clogged with plastic bottles and silt, causing wastewater backflow into residential street.",
        "category": "Drainage",
        "severity": "High",
        "priority": "High",
        "status": "Submitted",
        "latitude": 12.9612,
        "longitude": 77.6095,
        "location_name": "Greenwood Layout, 4th Cross",
        "landmark": "Near Mother Dairy Booth",
        "image_path": "/sample_images/drainage.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Silt and plastic obstruction in primary storm gutter causing blackwater stagnation and flood hazard.",
        "ai_priority_reason": "Health hazard, foul odor, and imminent waterlogging if rain occurs.",
        "ai_suggested_action": "Deploy high-pressure water jetting truck and vacuum de-silter.",
        "ai_department": "Drainage & Sewerage Board",
        "days_ago": 1,
        "updates": [
            ("Submitted", "Resident submitted detailed description.", "System", 1)
        ],
        "admin_notes": []
    },
    {
        "id": "CF-1006",
        "title": "Large tree branch fallen across school access road",
        "description": "Storm wind snapped large bough of old banyan tree, blocking one complete lane of school transport route.",
        "category": "Fallen Tree",
        "severity": "High",
        "priority": "High",
        "status": "Resolved",
        "latitude": 12.9751,
        "longitude": 77.5810,
        "location_name": "St. Jude School Lane, Civil Lines",
        "landmark": "50 meters from School Gate 1",
        "image_path": "/sample_images/fallen_tree.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Substantial tree limb obstructing school zone roadway creating morning transit bottleneck.",
        "ai_priority_reason": "School bus transit lane blocked; student pedestrian safety.",
        "ai_suggested_action": "Deploy chainsaw quick-response crew, cut timber, and clear vehicular lane.",
        "ai_department": "Parks & Forestry Department",
        "days_ago": 5,
        "updates": [
            ("Submitted", "Reported by resident.", "System", 5),
            ("In Progress", "Horticulture chainsaw team on site.", "Admin", 5),
            ("Resolved", "Branch removed, wood cleared, and roadway fully reopened.", "Forestry Officer", 4)
        ],
        "admin_notes": [
            ("Timber transported to municipal depot. Roadway swept clean.", "Field Officer")
        ]
    },
    {
        "id": "CF-1007",
        "title": "Broken pedestrian pavement slabs and exposed rebar",
        "description": "Cracked concrete paver tiles with exposed rusty metal reinforcement endangering senior citizens.",
        "category": "Road Damage",
        "severity": "Medium",
        "priority": "Medium",
        "status": "Assigned",
        "latitude": 12.9890,
        "longitude": 77.6045,
        "location_name": "Commercial Plaza Footpath, East Gate",
        "landmark": "Adjacent to City Bank ATM",
        "image_path": "/sample_images/sidewalk.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Damaged pedestrian walkway tiles with protruding rebar posing trip and puncture hazard.",
        "ai_priority_reason": "Busy pedestrian commercial corridor; trip hazard.",
        "ai_suggested_action": "Level base with compacted aggregate and lay new anti-skid interlocking pavers.",
        "ai_department": "Public Infrastructure Division",
        "days_ago": 3,
        "updates": [
            ("Submitted", "Issue registered with photo proof.", "System", 3),
            ("Assigned", "Pavement contractor assigned for replacement.", "Admin", 2)
        ],
        "admin_notes": []
    },
    {
        "id": "CF-1008",
        "title": "Deep asphalt trench after utility cable laying",
        "description": "Unfilled excavated trench left open across residential road without warning lights or barricades.",
        "category": "Road Damage",
        "severity": "High",
        "priority": "High",
        "status": "Under Review",
        "latitude": 12.9680,
        "longitude": 77.6150,
        "location_name": "Palm Avenue, 7th Main",
        "landmark": "Near Sunrise Apartments",
        "image_path": "/sample_images/pothole.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Unrestored utility cut across roadway lacking mandatory safety barricades and warning signage.",
        "ai_priority_reason": "Severe hazard for night drivers and two-wheelers.",
        "ai_suggested_action": "Direct utility contractor to immediately barricade and lay WMM base course.",
        "ai_department": "Road Maintenance & Infrastructure",
        "days_ago": 2,
        "updates": [
            ("Submitted", "Issue filed by local resident association.", "System", 2),
            ("Under Review", "Reviewing telecom digging permit records.", "Admin", 1)
        ],
        "admin_notes": []
    },
    {
        "id": "CF-1009",
        "title": "Overflowing public waste bin near Children's Playground",
        "description": "Single municipal bin overflowing with plastic wrappers and beverage cartons for over 3 days.",
        "category": "Garbage",
        "severity": "Low",
        "priority": "Low",
        "status": "Resolved",
        "latitude": 12.9810,
        "longitude": 77.5780,
        "location_name": "Nehru Children's Park, West Gate",
        "landmark": "Inside Park Entrance",
        "image_path": "/sample_images/garbage.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Public recreational park bin full; waste spilling onto grass lawn.",
        "ai_priority_reason": "Recreational public park amenity requiring routine servicing.",
        "ai_suggested_action": "Empty bin and install twin segregated bins for plastic and wet waste.",
        "ai_department": "Solid Waste Management",
        "days_ago": 6,
        "updates": [
            ("Submitted", "Complaint registered.", "System", 6),
            ("In Progress", "Sanitation crew assigned to park route.", "Admin", 6),
            ("Resolved", "Bin emptied, washed, and additional 240L bin installed.", "Sanitation Lead", 5)
        ],
        "admin_notes": []
    },
    {
        "id": "CF-1010",
        "title": "Damaged pedestrian guard railing at canal bridge",
        "description": "Metal safety railing broken and dangling over drainage canal following a vehicle impact.",
        "category": "Road Damage",
        "severity": "Critical",
        "priority": "Critical",
        "status": "Submitted",
        "latitude": 12.9640,
        "longitude": 77.5990,
        "location_name": "Canal Link Road Bridge",
        "landmark": "Near Railway Overbridge Ramp",
        "image_path": "/sample_images/sidewalk.svg",
        "reporter_email": "resident@civicfix.demo",
        "ai_summary": "Compromised pedestrian bridge railing over deep drainage canal posing catastrophic fall hazard.",
        "ai_priority_reason": "High fall hazard over 15ft drop for pedestrians and cyclists.",
        "ai_suggested_action": "Install heavy concrete jersey barriers immediately and weld heavy-duty steel guardrails.",
        "ai_department": "Bridges & Public Works",
        "days_ago": 1,
        "updates": [
            ("Submitted", "Issue registered with urgent safety flag.", "System", 1)
        ],
        "admin_notes": []
    }
]

def seed_database(db: Session, force: bool = False):
    # Check if users already exist
    existing_user = db.query(User).filter(User.email == "resident@civicfix.demo").first()
    if existing_user and not force:
        return {"status": "already_seeded", "message": "Database already populated with seed data."}

    if force:
        db.query(Notification).delete()
        db.query(AdminNote).delete()
        db.query(IssueUpdate).delete()
        db.query(Issue).delete()
        db.query(User).delete()
        db.commit()

    # 1. Create Demo Users
    resident = User(
        name="Alex Resident",
        email="resident@civicfix.demo",
        password="resident123",
        role="resident"
    )
    admin = User(
        name="Sarah Administrator",
        email="admin@civicfix.demo",
        password="admin123",
        role="admin"
    )
    db.add(resident)
    db.add(admin)
    db.commit()
    db.refresh(resident)
    db.refresh(admin)

    # 2. Insert Sample Issues
    now = datetime.utcnow()
    for item in SAMPLE_ISSUES:
        issue_time = now - timedelta(days=item["days_ago"])
        issue = Issue(
            id=item["id"],
            title=item["title"],
            description=item["description"],
            category=item["category"],
            severity=item["severity"],
            priority=item["priority"],
            status=item["status"],
            latitude=item["latitude"],
            longitude=item["longitude"],
            location_name=item["location_name"],
            landmark=item.get("landmark"),
            image_path=item.get("image_path"),
            reporter_id=resident.id,
            reporter_email=resident.email,
            ai_summary=item.get("ai_summary"),
            ai_priority_reason=item.get("ai_priority_reason"),
            ai_suggested_action=item.get("ai_suggested_action"),
            ai_department=item.get("ai_department"),
            created_at=issue_time,
            updated_at=now - timedelta(hours=item["days_ago"] * 4)
        )
        db.add(issue)
        db.commit()

        # Add updates
        for old_st, note, updated_by, days_offset in item.get("updates", []):
            update = IssueUpdate(
                issue_id=issue.id,
                old_status=None if old_st == "Submitted" else "Submitted",
                new_status=old_st,
                note=note,
                updated_by=updated_by,
                created_at=issue_time + timedelta(hours=(item["days_ago"] - days_offset) * 12)
            )
            db.add(update)

        # Add admin notes
        for note_text, author in item.get("admin_notes", []):
            note = AdminNote(
                issue_id=issue.id,
                note=note_text,
                author=author,
                created_at=now - timedelta(hours=12)
            )
            db.add(note)

        db.commit()

    # 3. Add Sample Resident Notifications
    notifications = [
        Notification(
            user_id=resident.id,
            user_email=resident.email,
            issue_id="CF-1001",
            title="Work In Progress",
            message="Your report CF-1001 (Large pothole near Main Road) is now In Progress with Road Maintenance team dispatched.",
            is_read=False,
            created_at=now - timedelta(hours=5)
        ),
        Notification(
            user_id=resident.id,
            user_email=resident.email,
            issue_id="CF-1006",
            title="Issue Resolved",
            message="Your report CF-1006 (Large tree branch) has been marked Resolved. Thank you for making our community safer!",
            is_read=True,
            created_at=now - timedelta(days=2)
        ),
        Notification(
            user_id=resident.id,
            user_email=resident.email,
            issue_id="CF-1004",
            title="Critical Response Dispatched",
            message="Emergency repair team dispatched for CF-1004 (Water pipeline leak). Water valve isolated.",
            is_read=False,
            created_at=now - timedelta(hours=1)
        )
    ]
    for n in notifications:
        db.add(n)
    db.commit()

    return {"status": "success", "message": f"Seeded {len(SAMPLE_ISSUES)} civic issues successfully!"}
