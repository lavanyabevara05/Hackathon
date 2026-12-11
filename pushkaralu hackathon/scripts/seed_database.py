"""Seed MongoDB (or local fallback store) with demo users, 14-category KB, locations, conversations, and tickets."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.config.security import hash_password
from backend.app.config.settings import get_settings
from backend.app.database.indexes import ensure_indexes
from backend.app.database.mongodb import db_manager, get_database
from backend.app.models.conversation import build_conversation_doc
from backend.app.models.knowledge_base import build_emergency_doc, build_kb_doc, build_location_doc
from backend.app.models.notification import build_notification_doc
from backend.app.models.user import build_user_doc


async def seed() -> None:
    settings = get_settings()
    db = await get_database()
    await ensure_indexes(db)
    print(f"[seed] Connected in mode: {db_manager.mode}")

    # 1. Seed Admin & Volunteers (never overwrite existing passwords if already present)
    users_to_seed = [
        build_user_doc(
            user_id="ADM001",
            name=settings.SEED_ADMIN_NAME,
            email=settings.SEED_ADMIN_EMAIL,
            username=settings.SEED_ADMIN_USERNAME,
            password_hash=hash_password(settings.SEED_ADMIN_PASSWORD),
            role="admin",
            phone="+91-00000-00001",
            assigned_location="Central Command Control Room",
            is_active=True,
        ),
        build_user_doc(
            user_id="VOL001",
            name=settings.SEED_VOLUNTEER_NAME,
            email=settings.SEED_VOLUNTEER_EMAIL,
            username=settings.SEED_VOLUNTEER_USERNAME,
            password_hash=hash_password(settings.SEED_VOLUNTEER_PASSWORD),
            role="volunteer",
            phone="+91-00000-00002",
            assigned_location="Pushkar Ghat Help Booth #1",
            is_active=True,
        ),
        build_user_doc(
            user_id="VOL002",
            name="Priya Lakshmi",
            email="priya.volunteer@pushkaralusahayak.org",
            username="volunteer2",
            password_hash=hash_password(settings.SEED_VOLUNTEER_PASSWORD),
            role="volunteer",
            phone="+91-00000-00003",
            assigned_location="Kotilingala Ghat Corridor",
            is_active=True,
        ),
    ]

    for u in users_to_seed:
        exists = await db["users"].find_one({"user_id": u["user_id"]})
        if not exists:
            await db["users"].insert_one(u)
            print(f"[seed] Created {u['role']}: {u['username']} ({u['email']})")

    # 2. Seed Knowledge Base across all 14 categories
    kb_entries = [
        build_kb_doc(
            entry_id="KB001",
            title="Godavari Pushkaralu Bathing Ghats Overview",
            category="Bathing Ghats",
            description="Designated bathing ghats along the Godavari riverfront at Rajahmundry include Pushkar Ghat, Kotilingala Ghat, and Gautami Ghat sectors equipped with safety barricades, slip-resistant steps, river-safety teams, and changing enclosures.",
            location="Rajahmundry Riverfront (Pushkar Ghat & Kotilingala Ghat)",
            address="Godavari Bund Road, Rajamahendravaram, Andhra Pradesh",
            nearby_landmark="Godavari Arch Bridge & Pushkar Ghat Gate",
            timings="Open daily during festival hours; follow local river-safety announcements",
            contact_number="Available at nearest uniformed Volunteer Help Booth",
            available_facilities=["Safety Barricades", "Changing Rooms", "River Rescue Boats", "Senior Citizen Handrails"],
            verification_status="verified",
            is_sample=False,
            keywords=["ghat", "ghats", "bathing", "bath", "snanam", "godavari", "river", "pushkar"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB002",
            title="SAMPLE / UNVERIFIED — Ghat Muhurtam & Peak Bathing Schedule",
            category="Ghat Timings",
            description="SAMPLE / UNVERIFIED: Demonstration placeholder schedule. Official 2027 Pushkaralu auspicious muhurtam timings and sector-wise crowd slot advisories will only be published after official Andhra Pradesh government notification.",
            location="All Riverfront Ghats (Demo Placeholder)",
            address="Pending Official 2027 Notification",
            nearby_landmark="Main Riverfront",
            timings="SAMPLE / UNVERIFIED — 04:00 AM to 09:00 PM (Placeholder)",
            contact_number="TBD — Pending Official Verification",
            available_facilities=["Queue Complex", "Public Announcement System"],
            verification_status="unverified",
            is_sample=True,
            keywords=["timing", "timings", "muhurtam", "vip", "hours", "schedule", "morning"],
            updated_by="Seed Script (Demo)",
        ),
        build_kb_doc(
            entry_id="KB003",
            title="Riverfront Approach Routes & Pedestrian Corridors",
            category="Routes and Navigation",
            description="Pilgrims arriving from outer transit hubs should follow color-coded pedestrian corridors and directional signage toward Pushkar Ghat and Kotilingala Ghat. Priority accessible pathways are marked for elderly visitors and families.",
            location="Godavari Bund & Temple Approach Roads",
            address="Rajahmundry Pilgrim Corridor",
            nearby_landmark="Town Hall & Godavari Railway Station",
            timings="24x7 corridor lighting and volunteer guidance",
            contact_number="Ask nearest Volunteer Help Booth",
            available_facilities=["Directional Signage", "Volunteer Wayfinding", "Shaded Walkways"],
            verification_status="verified",
            is_sample=False,
            keywords=["route", "routes", "way", "direction", "navigate", "reach", "corridor"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB004",
            title="Pilgrim First-Aid & Medical Aid Posts",
            category="Medical Camps",
            description="First-aid booths, ORS hydration counters, and medical triage tents are stationed near main ghat entry gates and holding complexes to assist with heat exhaustion, minor injuries, and chronic care stabilization.",
            location="Pushkar Ghat Sector A & Kotilingala Holding Area",
            address="Adjacent to Main Ghat Entry Complexes",
            nearby_landmark="Pushkar Ghat First-Aid Pavilion",
            timings="24x7 medical triage during festival days",
            contact_number="Visit nearest Medical Booth or Volunteer Desk immediately",
            available_facilities=["First Aid", "ORS Packets", "Wheelchair Stretchers", "Ambulance Standby"],
            verification_status="verified",
            is_sample=False,
            keywords=["medical", "doctor", "hospital", "first aid", "clinic", "health", "sick", "ors"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB005",
            title="Immediate Emergency & River Rescue Assistance",
            category="Emergency Services",
            description="For medical emergencies, drowning risk, or missing persons, alert the nearest uniformed Police/SDRF personnel or uniformed Pushkaralu Volunteer immediately. Do not enter deep river zones beyond safety barricades.",
            location="All Bathing Ghat Sectors & Control Towers",
            address="Riverfront Emergency Posts",
            nearby_landmark="Watchtowers along Godavari Bund",
            timings="24x7 emergency response standby",
            contact_number="India Universal Emergency: 112 | Ambulance: 108 (Official India Helplines)",
            available_facilities=["112 Police", "108 Ambulance", "River Rescue Divers", "PA System"],
            verification_status="verified",
            is_sample=False,
            keywords=["emergency", "ambulance", "police", "rescue", "112", "108", "urgent", "sos", "accident"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB006",
            title="Annadanam & Hygienic Pilgrim Food Centres",
            category="Food Distribution Centres",
            description="Free Annadanam meal counters and inspected pilgrim dining halls operate near major temple corridors and pilgrim holding sheds with shaded seating for families and senior citizens.",
            location="Main Holding Complex & Temple Approach Road",
            address="Near Pushkar Ghat Holding Sheds",
            nearby_landmark="Markandeya Swamy Temple Corridor",
            timings="Meal distribution slots announced locally (morning, afternoon, evening)",
            contact_number="Volunteer Information Desk",
            available_facilities=["Free Annadanam", "Seated Senior Dining", "Drinking Water"],
            verification_status="verified",
            is_sample=False,
            keywords=["food", "annadanam", "meal", "meals", "eat", "prasad", "lunch", "dinner"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB007",
            title="SAMPLE / UNVERIFIED — Temporary Pilgrim Shelter & Accommodation",
            category="Accommodation Centres",
            description="SAMPLE / UNVERIFIED: Demonstration placeholder. Pilgrim rest sheds and temporary dormitory allotments near outer holding areas are subject to official district allotment announcements.",
            location="Outer Holding Zone B (Demo Placeholder)",
            address="Sample Address — Pending Official Confirmation",
            nearby_landmark="Central Bus Stand Corridor",
            timings="SAMPLE / UNVERIFIED — 24 hours (Placeholder)",
            contact_number="TBD — Pending Official Verification",
            available_facilities=["Shaded Dormitory", "Lockers", "Washrooms"],
            verification_status="unverified",
            is_sample=True,
            keywords=["accommodation", "stay", "room", "hotel", "dharamshala", "shelter", "sleep", "lodge"],
            updated_by="Seed Script (Demo)",
        ),
        build_kb_doc(
            entry_id="KB008",
            title="Free Filtered Drinking Water Kiosks",
            category="Drinking Water Facilities",
            description="Free purified drinking water kiosks, water tankers, and hydration booths are positioned along all ghat approach corridors, queue complexes, and shuttle boarding zones, including low-height taps for children and wheelchair users.",
            location="All Ghat Queue Complexes & Approach Corridors",
            address="Every 150-200 meters along riverfront walkways",
            nearby_landmark="Pushkar Ghat & Kotilingala Queue Gates",
            timings="24x7 continuous water supply",
            contact_number="Volunteer Desk",
            available_facilities=["RO Drinking Water", "Low-Height Taps", "ORS Hydration"],
            verification_status="verified",
            is_sample=False,
            keywords=["water", "drinking", "thirsty", "kiosk", "tap", "bottle", "hydration"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB009",
            title="Public Toilets & Sanitation Blocks",
            category="Public Toilets",
            description="Clean permanent washrooms, mobile bio-toilets, women-only sanitation blocks, and wheelchair-accessible toilets with grab bars are situated near every bathing ghat corridor, parking bay, and rest shelter.",
            location="All Ghat Sectors, Parking Zones & Holding Areas",
            address="Marked with blue sanitation signage",
            nearby_landmark="Ghat Changing Room Enclosures",
            timings="24x7 with scheduled cleaning crews",
            contact_number="Sanitation Help Desk",
            available_facilities=["Men & Women Blocks", "Wheelchair Accessible Units", "Handwashing Stations"],
            verification_status="verified",
            is_sample=False,
            keywords=["toilet", "toilets", "washroom", "restroom", "bathroom", "sanitation"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB010",
            title="SAMPLE / UNVERIFIED — Outer Ring Vehicle Parking Areas",
            category="Parking Areas",
            description="SAMPLE / UNVERIFIED: Demonstration placeholder. Multi-zone parking lots for pilgrim buses, cars, and two-wheelers on outer approach roads with shuttle feeder connections. Exact slot availability awaits official traffic police feed.",
            location="Outer Ring Approach Zones (Demo Placeholder)",
            address="NH-16 Approach & Lalacheruvu Zone (Sample)",
            nearby_landmark="Outer Shuttle Hub",
            timings="SAMPLE / UNVERIFIED — 24 hours",
            contact_number="TBD — Traffic Control Desk",
            available_facilities=["Bus Parking", "Car Parking", "Shuttle Boarding Bay"],
            verification_status="unverified",
            is_sample=True,
            keywords=["parking", "park", "car", "bike", "vehicle", "nagpur", "slot"],
            updated_by="Seed Script (Demo)",
        ),
        build_kb_doc(
            entry_id="KB011",
            title="Bus, Railway Station & Shuttle Feeder Guidance",
            category="Bus and Railway Information",
            description="Pilgrim shuttle buses and battery-operated e-carts connect Rajahmundry Railway Station, central bus stands, and outer holding areas to designated ghat drop-off zones. Follow official APSRTC festival shuttle boards.",
            location="Rajahmundry Railway Station & Central Bus Stand",
            address="Station Road & RTC Complex",
            nearby_landmark="Godavari & Rajahmundry Railway Stations",
            timings="Frequent shuttle loops throughout festival hours",
            contact_number="Station Pilgrim Assistance Booth",
            available_facilities=["Festival Shuttles", "E-Carts for Elders", "Information Counters"],
            verification_status="verified",
            is_sample=False,
            keywords=["bus", "train", "railway", "station", "shuttle", "transport", "apsrtc", "reach"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB012",
            title="Lost and Found & Missing Persons Desk",
            category="Lost and Found",
            description="Multilingual Lost & Found booths at major ghats coordinate missing-person announcements over the public address system and reunite separated family members and lost belongings with police support.",
            location="Main Help Centres at Pushkar Ghat & Kotilingala Ghat",
            address="Central Watchtower Booths",
            nearby_landmark="Main Police Aid Post",
            timings="24x7 operation",
            contact_number="Report immediately at nearest Police / Volunteer Booth or dial 112",
            available_facilities=["PA Announcements", "Child & Elder Reunification", "Police Coordination"],
            verification_status="verified",
            is_sample=False,
            keywords=["lost", "found", "missing", "child", "separated", "belongings", "bag"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB013",
            title="Elderly & Accessibility Facilities (Wheelchairs & E-Carts)",
            category="Accessibility Facilities",
            description="Wheelchair loans, priority bathing lanes with handrails, low-slope ramps, and free battery-operated e-carts are available for senior citizens, pregnant women, and differently-abled pilgrims.",
            location="All Major Ghat Entry Gates & Shuttle Drop Points",
            address="Priority Assistance Bays",
            nearby_landmark="May I Help You Volunteer Booths",
            timings="Available throughout bathing hours",
            contact_number="Request at any Pushkaralu Sahayak Volunteer Desk",
            available_facilities=["Free Wheelchairs", "Battery E-Carts", "Priority Queue Lanes", "Accessible Toilets"],
            verification_status="verified",
            is_sample=False,
            keywords=["wheelchair", "elderly", "senior", "disabled", "ramp", "ecart", "e-cart", "accessibility"],
            updated_by="System Administrator",
        ),
        build_kb_doc(
            entry_id="KB014",
            title="General Pushkaralu Pilgrim Safety & Help Guidelines",
            category="General Pushkaralu Information",
            description="Godavari Pushkaralu is a sacred river festival held once every 12 years. Pilgrims are advised to stay hydrated, keep emergency contact cards with elders and children, follow barricade instructions, and seek help at Pushkaralu Sahayak multilingual desks.",
            location="All Godavari Pushkaralu Sectors",
            address="Rajahmundry & Kovvur Riverfront Zones",
            nearby_landmark="Pushkaralu Sahayak Help Booths",
            timings="24x7 multilingual assistance",
            contact_number="Pushkaralu Sahayak Volunteer Desks",
            available_facilities=["Telugu, Tamil, Hindi, English Assistance"],
            verification_status="verified",
            is_sample=False,
            keywords=["pushkaralu", "festival", "guidelines", "rules", "information", "help"],
            updated_by="System Administrator",
        ),
    ]

    for kb in kb_entries:
        exists = await db["knowledge_base"].find_one({"entry_id": kb["entry_id"]})
        if not exists:
            await db["knowledge_base"].insert_one(kb)

    # 3. Seed Locations
    locations_to_seed = [
        build_location_doc(
            location_id="LOC001",
            name="Pushkar Ghat Main Sector",
            zone="Zone A - Central Riverfront",
            location_type="Bathing Ghat",
            address="Godavari Bund Road, Rajamahendravaram",
            landmark="Near Godavari Arch Bridge",
            timings="Open during official bathing hours",
            contact_number="Volunteer Desk #1",
            crowd_status="moderate",
            is_accessible=True,
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
        build_location_doc(
            location_id="LOC002",
            name="Kotilingala Ghat Sector",
            zone="Zone B - North Riverfront",
            location_type="Bathing Ghat",
            address="Kotilingala Temple Road, Rajamahendravaram",
            landmark="Kotilingeshwara Swamy Temple",
            timings="Open during official bathing hours",
            contact_number="Volunteer Desk #2",
            crowd_status="normal",
            is_accessible=True,
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
        build_location_doc(
            location_id="LOC003",
            name="Pushkar Ghat Medical & First-Aid Camp",
            zone="Zone A - Central Riverfront",
            location_type="Medical Camp",
            address="Adjacent to Pushkar Ghat Exit Gate",
            landmark="Main First-Aid Tent",
            timings="24x7",
            contact_number="108 / On-site Medical Officer",
            crowd_status="low",
            is_accessible=True,
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
        build_location_doc(
            location_id="LOC004",
            name="SAMPLE / UNVERIFIED — Outer Bus & Car Parking Hub",
            zone="Zone D - Outer Ring",
            location_type="Parking Area",
            address="SAMPLE / UNVERIFIED — NH-16 Approach Road",
            landmark="Outer Shuttle Bay (Sample)",
            timings="SAMPLE / UNVERIFIED — 24 Hours",
            contact_number="TBD",
            crowd_status="normal",
            is_accessible=True,
            verification_status="unverified",
            is_sample=True,
            updated_by="Seed Script (Demo)",
        ),
    ]
    for loc in locations_to_seed:
        if not await db["locations"].find_one({"location_id": loc["location_id"]}):
            await db["locations"].insert_one(loc)

    # 4. Seed Sample Multilingual Conversations (te, ta, or, hi, en)
    sample_convs = [
        build_conversation_doc(
            conversation_id="CON001",
            volunteer_id="VOL001",
            volunteer_name=settings.SEED_VOLUNTEER_NAME,
            detected_language="te",
            detected_language_name="Telugu",
            original_transcription="గోదావరి స్నాన ఘాట్ ఎక్కడ ఉంది?",
            english_transcription="Where is the Godavari bathing ghat?",
            ai_response_english="Godavari Pushkaralu Bathing Ghats Overview. Designated bathing ghats along the Godavari riverfront at Rajahmundry include Pushkar Ghat, Kotilingala Ghat, and Gautami Ghat sectors.",
            ai_response_native="గోదావరి పుష్కరాల స్నాన ఘాట్ల వివరాలు: రాజమండ్రి నదీ తీరంలోని పుష్కర్ ఘాట్, కోటిలింగాల ఘాట్ మరియు గౌతమి ఘాట్ సెక్టార్లలో సురక్షిత స్నాన ఏర్పాట్లు ఉన్నాయి.",
            category="Bathing Ghats",
            confidence=0.92,
            status="answered",
            input_mode="voice",
        ),
        build_conversation_doc(
            conversation_id="CON002",
            volunteer_id="VOL001",
            volunteer_name=settings.SEED_VOLUNTEER_NAME,
            detected_language="ta",
            detected_language_name="Tamil",
            original_transcription="குடிநீர் வசதி எங்கே கிடைக்கும்?",
            english_transcription="Where can we get drinking water?",
            ai_response_english="Free Filtered Drinking Water Kiosks. Free purified drinking water kiosks and hydration booths are positioned along all ghat approach corridors and queue complexes.",
            ai_response_native="இலவச சுத்திகரிக்கப்பட்ட குடிநீர் நிலையங்கள் அனைத்து படித்துறை நடைபாதைகள் மற்றும் வரிசை வளாகங்களிலும் 24 மணி நேரமும் கிடைக்கின்றன.",
            category="Drinking Water Facilities",
            confidence=0.89,
            status="answered",
            input_mode="voice",
        ),
        build_conversation_doc(
            conversation_id="CON003",
            volunteer_id="VOL001",
            volunteer_name=settings.SEED_VOLUNTEER_NAME,
            detected_language="ta",
            detected_language_name="Tamil",
            original_transcription="விஐபி நீராடும் முகூர்த்த நேரம் எப்போது?",
            english_transcription="When is the VIP bathing muhurtam timing?",
            ai_response_english="Verified official information for this query is currently unavailable in the Pushkaralu knowledge base. Your question has been escalated to a Helpdesk Admin, who will respond shortly.",
            ai_response_native="இந்தக் கேள்விக்கான சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ தகவல் தற்போது இல்லை. உங்கள் கேள்வி உதவி மைய நிர்வாகிக்கு அனுப்பப்பட்டுள்ளது.",
            category="Ghat Timings",
            confidence=0.25,
            status="escalated",
            ticket_id="TICKET001",
            input_mode="voice",
        ),
        build_conversation_doc(
            conversation_id="CON004",
            volunteer_id="VOL002",
            volunteer_name="Priya Lakshmi",
            detected_language="hi",
            detected_language_name="Hindi",
            original_transcription="बुजुर्गों के लिए व्हीलचेयर कहाँ मिलेगी?",
            english_transcription="Where can elderly pilgrims get a wheelchair?",
            ai_response_english="Elderly & Accessibility Facilities. Wheelchair loans, priority bathing lanes with handrails, and free battery-operated e-carts are available at all major ghat entry gates.",
            ai_response_native="बुजुर्गों और दिव्यांग तीर्थयात्रियों के लिए सभी प्रमुख घाट प्रवेश द्वारों पर निःशुल्क व्हीलचेयर, रैंप और बैटरी ई-कार्ट उपलब्ध हैं।",
            category="Accessibility Facilities",
            confidence=0.91,
            status="answered",
            input_mode="text",
        ),
        build_conversation_doc(
            conversation_id="CON005",
            volunteer_id="VOL001",
            volunteer_name=settings.SEED_VOLUNTEER_NAME,
            detected_language="en",
            detected_language_name="English",
            original_transcription="Where is the nearest medical camp?",
            english_transcription="Where is the nearest medical camp?",
            ai_response_english="Pilgrim First-Aid & Medical Aid Posts are stationed near Pushkar Ghat Sector A and Kotilingala Holding Area 24x7.",
            ai_response_native="Pilgrim First-Aid & Medical Aid Posts are stationed near Pushkar Ghat Sector A and Kotilingala Holding Area 24x7.",
            category="Medical Camps",
            confidence=0.94,
            status="answered",
            is_emergency=True,
            input_mode="text",
        ),
    ]
    for conv in sample_convs:
        if not await db["conversations"].find_one({"conversation_id": conv["conversation_id"]}):
            await db["conversations"].insert_one(conv)

    # 5. Seed Initial Notifications
    sample_notifs = [
        build_notification_doc(
            notification_id="NOTIF002",
            event_type="announcement",
            title="Welcome to Pushkaralu Sahayak",
            message="Speak or enter pilgrim queries in Telugu, Tamil, Hindi, or English — language detection runs automatically.",
            recipient_role="volunteer",
        ),
    ]
    for n in sample_notifs:
        if not await db["notifications"].find_one({"notification_id": n["notification_id"]}):
            await db["notifications"].insert_one(n)

    # 7. Seed Emergency Services
    emergency_entries = [
        build_emergency_doc(
            emergency_id="EMG001",
            title="National Emergency & Police Assistance",
            service_type="Police Assistance",
            contact_number="112",
            description="Official India universal emergency helpline connecting police, missing-person response, and crowd safety dispatch.",
            location="All Pushkaralu Sectors & Riverfront Control Rooms",
            address="Godavari Bund Police Assistance Posts, Rajamahendravaram",
            timings="24x7",
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
        build_emergency_doc(
            emergency_id="EMG002",
            title="Emergency Ambulance Service (108)",
            service_type="Ambulance Services",
            contact_number="108",
            description="Official state emergency ambulance dispatch for medical emergencies, heat exhaustion, and trauma transport.",
            location="Pushkar Ghat Sector A, Kotilingala Ghat & Outer Transit Hubs",
            address="Stationed at Ghat Emergency Access Bays",
            timings="24x7",
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
        build_emergency_doc(
            emergency_id="EMG003",
            title="Pushkar Ghat Primary Medical Camp & First-Aid Booth",
            service_type="Medical Camps",
            contact_number="104",
            description="Official Andhra Pradesh 104 health helpline & on-site first-aid triage, ORS hydration, and senior citizen stabilization.",
            location="Pushkar Ghat Exit Gate & Holding Area",
            address="Adjacent to Main Ghat Corridor, Rajamahendravaram",
            timings="24x7 during festival",
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
        build_emergency_doc(
            emergency_id="EMG004",
            title="SAMPLE / UNVERIFIED — District Government Hospital Referral Desk",
            service_type="Hospitals",
            contact_number="+91-883-244-0000",
            description="SAMPLE / UNVERIFIED: Demonstration hospital referral placeholder. Replace with official 2027 district hospital duty desk number once notified.",
            location="Rajamahendravaram Government Hospital Zone (Sample)",
            address="Hospital Road, Rajamahendravaram (Sample)",
            timings="24x7 Emergency Casualty",
            verification_status="unverified",
            is_sample=True,
            updated_by="Seed Script (Demo)",
        ),
        build_emergency_doc(
            emergency_id="EMG005",
            title="SAMPLE / UNVERIFIED — SDRF River Safety & Rescue Control",
            service_type="River Rescue",
            contact_number="1077",
            description="District Disaster Management Control Room (1077) & SDRF river rescue boats stationed along bathing ghat barricades.",
            location="Godavari Riverfront Watchtowers",
            address="Pushkar Ghat & Kotilingala Ghat Watchtowers",
            timings="24x7",
            verification_status="verified",
            is_sample=False,
            updated_by="System Administrator",
        ),
    ]
    for emg in emergency_entries:
        if not await db["emergency_services"].find_one({"emergency_id": emg["emergency_id"]}):
            await db["emergency_services"].insert_one(emg)

    # 8. Seed Initial Broadcast Announcement
    if not await db["announcements"].find_one({"announcement_id": "ANN001"}):
        await db["announcements"].insert_one(
            {
                "announcement_id": "ANN001",
                "title": "Welcome to Pushkaralu Sahayak",
                "message": "Multilingual AI desk is live for Telugu, Tamil, Hindi, and English. Direct urgent medical or rescue queries to Emergency Services immediately.",
                "created_by": settings.SEED_ADMIN_NAME,
                "created_by_id": "ADM001",
                "created_at": sample_notifs[0]["created_at"],
            }
        )

    print("[seed] Database seeding completed successfully.")
    await db_manager.close()


if __name__ == "__main__":
    asyncio.run(seed())
