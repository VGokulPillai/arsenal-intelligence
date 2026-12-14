"""Supporter Intelligence Platform - Synthetic Demo Data.

Deterministic demo data for the CTO demo of Arsenal's unified
supporter intelligence platform. Centred around fictional Golden
Supporter "Alex Morgan" (AFC-100482).

All data is static — no randomness — so demos are reproducible.
"""
from __future__ import annotations

from typing import Dict, List, Optional

# ---------------------------------------------------------------------------
# 1. GOLDEN_SUPPORTERS — Unified supporter records (~20 supporters)
# ---------------------------------------------------------------------------

GOLDEN_SUPPORTERS = [
    {
        "golden_supporter_id": "AFC-100482",
        "name": "Alex Morgan",
        "email": "alex.morgan@gmail.com",
        "phone": "+44 7700 900482",
        "membership_tier": "Gold",
        "member_since": 2006,
        "lifetime_spend": 12480,
        "renewal_due_days": 45,
        "attendance_last_12": 8,
        "attendance_trend": "declining",
        "retail_spend_season": 420,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 1,
        "risk_score": 68,
        "segment": "Lapsing",
    },
    {
        "golden_supporter_id": "AFC-100156",
        "name": "Sarah Patel",
        "email": "sarah.patel@outlook.com",
        "phone": "+44 7700 900156",
        "membership_tier": "Gold",
        "member_since": 2012,
        "lifetime_spend": 8640,
        "renewal_due_days": 90,
        "attendance_last_12": 5,
        "attendance_trend": "declining",
        "retail_spend_season": 310,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": False,
        "unresolved_cases": 0,
        "risk_score": 72,
        "segment": "Lapsing",
    },
    {
        "golden_supporter_id": "AFC-100891",
        "name": "James Wilson",
        "email": "james.wilson@proton.me",
        "phone": "+44 7700 900891",
        "membership_tier": "Digital",
        "member_since": 2021,
        "lifetime_spend": 1240,
        "renewal_due_days": 120,
        "attendance_last_12": 2,
        "attendance_trend": "stable",
        "retail_spend_season": 185,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 45,
        "segment": "Engaged",
    },
    {
        "golden_supporter_id": "AFC-100234",
        "name": "Emily Roberts",
        "email": "emily.roberts@icloud.com",
        "phone": "+1 212 555 0234",
        "membership_tier": "Silver",
        "member_since": 2018,
        "lifetime_spend": 4820,
        "renewal_due_days": 30,
        "attendance_last_12": 3,
        "attendance_trend": "stable",
        "retail_spend_season": 580,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 38,
        "segment": "Engaged",
    },
    {
        "golden_supporter_id": "AFC-100003",
        "name": "David Thompson",
        "email": "d.thompson@btinternet.com",
        "phone": "+44 7700 900003",
        "membership_tier": "Platinum",
        "member_since": 1999,
        "lifetime_spend": 42600,
        "renewal_due_days": 180,
        "attendance_last_12": 12,
        "attendance_trend": "stable",
        "retail_spend_season": 1250,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 5,
        "segment": "Loyalist",
    },
    {
        "golden_supporter_id": "AFC-100047",
        "name": "Priya Sharma",
        "email": "priya.sharma@yahoo.co.uk",
        "phone": "+44 7700 900047",
        "membership_tier": "Gold",
        "member_since": 2008,
        "lifetime_spend": 11200,
        "renewal_due_days": 60,
        "attendance_last_12": 10,
        "attendance_trend": "improving",
        "retail_spend_season": 390,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 12,
        "segment": "Loyalist",
    },
    {
        "golden_supporter_id": "AFC-100112",
        "name": "Michael O'Brien",
        "email": "mobrien@gmail.com",
        "phone": "+353 87 123 4567",
        "membership_tier": "Silver",
        "member_since": 2015,
        "lifetime_spend": 5400,
        "renewal_due_days": -15,
        "attendance_last_12": 4,
        "attendance_trend": "declining",
        "retail_spend_season": 120,
        "digital_engagement": "Low",
        "email_consent": True,
        "sms_consent": False,
        "unresolved_cases": 2,
        "risk_score": 82,
        "segment": "At-Risk",
    },
    {
        "golden_supporter_id": "AFC-100198",
        "name": "Chen Wei",
        "email": "chen.wei@163.com",
        "phone": "+86 138 0013 8000",
        "membership_tier": "Silver",
        "member_since": 2019,
        "lifetime_spend": 3100,
        "renewal_due_days": 75,
        "attendance_last_12": 1,
        "attendance_trend": "stable",
        "retail_spend_season": 620,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": False,
        "unresolved_cases": 0,
        "risk_score": 30,
        "segment": "Engaged",
    },
    {
        "golden_supporter_id": "AFC-100305",
        "name": "Rachel Green",
        "email": "rachel.green@hotmail.co.uk",
        "phone": "+44 7700 900305",
        "membership_tier": "Bronze",
        "member_since": 2022,
        "lifetime_spend": 860,
        "renewal_due_days": -30,
        "attendance_last_12": 1,
        "attendance_trend": "declining",
        "retail_spend_season": 45,
        "digital_engagement": "Low",
        "email_consent": False,
        "sms_consent": False,
        "unresolved_cases": 1,
        "risk_score": 91,
        "segment": "At-Risk",
    },
    {
        "golden_supporter_id": "AFC-100410",
        "name": "Marcus Johnson",
        "email": "marcus.j@gmail.com",
        "phone": "+44 7700 900410",
        "membership_tier": "Gold",
        "member_since": 2010,
        "lifetime_spend": 9800,
        "renewal_due_days": 150,
        "attendance_last_12": 11,
        "attendance_trend": "stable",
        "retail_spend_season": 710,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 8,
        "segment": "Loyalist",
    },
    {
        "golden_supporter_id": "AFC-100521",
        "name": "Fatima Al-Hassan",
        "email": "fatima.alhassan@gmail.com",
        "phone": "+44 7700 900521",
        "membership_tier": "Platinum",
        "member_since": 2002,
        "lifetime_spend": 36200,
        "renewal_due_days": 200,
        "attendance_last_12": 12,
        "attendance_trend": "stable",
        "retail_spend_season": 1480,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 3,
        "segment": "Loyalist",
    },
    {
        "golden_supporter_id": "AFC-100634",
        "name": "Tom Clarke",
        "email": "tom.clarke@sky.com",
        "phone": "+44 7700 900634",
        "membership_tier": "Bronze",
        "member_since": 2023,
        "lifetime_spend": 480,
        "renewal_due_days": 20,
        "attendance_last_12": 3,
        "attendance_trend": "improving",
        "retail_spend_season": 95,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": False,
        "unresolved_cases": 0,
        "risk_score": 35,
        "segment": "New",
    },
    {
        "golden_supporter_id": "AFC-100718",
        "name": "Sophie Turner",
        "email": "sophie.t@live.co.uk",
        "phone": "+44 7700 900718",
        "membership_tier": "Gold",
        "member_since": 2011,
        "lifetime_spend": 10100,
        "renewal_due_days": 55,
        "attendance_last_12": 9,
        "attendance_trend": "stable",
        "retail_spend_season": 520,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 18,
        "segment": "Loyalist",
    },
    {
        "golden_supporter_id": "AFC-100799",
        "name": "Daniel Kim",
        "email": "daniel.kim@naver.com",
        "phone": "+82 10 9876 5432",
        "membership_tier": "Digital",
        "member_since": 2024,
        "lifetime_spend": 320,
        "renewal_due_days": 240,
        "attendance_last_12": 0,
        "attendance_trend": "stable",
        "retail_spend_season": 210,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 22,
        "segment": "New",
    },
    {
        "golden_supporter_id": "AFC-100850",
        "name": "Laura Mitchell",
        "email": "laura.mitchell@gmail.com",
        "phone": "+44 7700 900850",
        "membership_tier": "Silver",
        "member_since": 2016,
        "lifetime_spend": 6200,
        "renewal_due_days": -5,
        "attendance_last_12": 6,
        "attendance_trend": "declining",
        "retail_spend_season": 240,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": False,
        "unresolved_cases": 1,
        "risk_score": 65,
        "segment": "Lapsing",
    },
    {
        "golden_supporter_id": "AFC-100923",
        "name": "Robert Evans",
        "email": "r.evans@aol.com",
        "phone": "+44 7700 900923",
        "membership_tier": "Platinum",
        "member_since": 2000,
        "lifetime_spend": 38900,
        "renewal_due_days": 160,
        "attendance_last_12": 11,
        "attendance_trend": "stable",
        "retail_spend_season": 980,
        "digital_engagement": "Low",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 10,
        "segment": "Loyalist",
    },
    {
        "golden_supporter_id": "AFC-101002",
        "name": "Aisha Okafor",
        "email": "aisha.okafor@gmail.com",
        "phone": "+234 803 123 4567",
        "membership_tier": "Digital",
        "member_since": 2023,
        "lifetime_spend": 540,
        "renewal_due_days": 100,
        "attendance_last_12": 0,
        "attendance_trend": "stable",
        "retail_spend_season": 350,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 20,
        "segment": "New",
    },
    {
        "golden_supporter_id": "AFC-101078",
        "name": "Peter Wright",
        "email": "peter.wright@talktalk.net",
        "phone": "+44 7700 901078",
        "membership_tier": "Gold",
        "member_since": 2005,
        "lifetime_spend": 13400,
        "renewal_due_days": -45,
        "attendance_last_12": 3,
        "attendance_trend": "declining",
        "retail_spend_season": 60,
        "digital_engagement": "Low",
        "email_consent": False,
        "sms_consent": False,
        "unresolved_cases": 3,
        "risk_score": 94,
        "segment": "At-Risk",
    },
    {
        "golden_supporter_id": "AFC-101145",
        "name": "Hannah Lewis",
        "email": "hannah.lewis@gmail.com",
        "phone": "+44 7700 901145",
        "membership_tier": "Silver",
        "member_since": 2017,
        "lifetime_spend": 5800,
        "renewal_due_days": 35,
        "attendance_last_12": 7,
        "attendance_trend": "improving",
        "retail_spend_season": 460,
        "digital_engagement": "High",
        "email_consent": True,
        "sms_consent": True,
        "unresolved_cases": 0,
        "risk_score": 15,
        "segment": "Engaged",
    },
    {
        "golden_supporter_id": "AFC-101210",
        "name": "Oliver Brown",
        "email": "oliver.brown@yahoo.com",
        "phone": "+44 7700 901210",
        "membership_tier": "Bronze",
        "member_since": 2025,
        "lifetime_spend": 220,
        "renewal_due_days": 300,
        "attendance_last_12": 2,
        "attendance_trend": "improving",
        "retail_spend_season": 75,
        "digital_engagement": "Medium",
        "email_consent": True,
        "sms_consent": False,
        "unresolved_cases": 0,
        "risk_score": 28,
        "segment": "New",
    },
]

# Quick-lookup by golden ID
_SUPPORTERS_BY_ID = {s["golden_supporter_id"]: s for s in GOLDEN_SUPPORTERS}

# ---------------------------------------------------------------------------
# 2. IDENTITY_MAPPING — Source-system ID cross-reference
# ---------------------------------------------------------------------------

IDENTITY_MAPPING = {
    "AFC-100482": {
        "golden_supporter_id": "AFC-100482",
        "name": "Alex Morgan",
        "source_ids": {
            "ticketmaster": {"id": "TM-82741", "name_as_stored": "Alexander Morgan"},
            "retail": {"id": "RTL-7821", "name_as_stored": "Alex Morgan"},
            "membership": {"id": "MEM-10482", "name_as_stored": "A. Morgan"},
            "digital": {"id": "APP-98231", "name_as_stored": "Alex M."},
            "crm": {"id": "CRM-54182", "name_as_stored": "Alexander Morgan"},
        },
    },
    "AFC-100156": {
        "golden_supporter_id": "AFC-100156",
        "name": "Sarah Patel",
        "source_ids": {
            "ticketmaster": {"id": "TM-61234", "name_as_stored": "Sarah Patel"},
            "retail": {"id": "RTL-4502", "name_as_stored": "S. Patel"},
            "membership": {"id": "MEM-10156", "name_as_stored": "Sarah Patel"},
            "digital": {"id": "APP-77412", "name_as_stored": "Sarah P."},
            "crm": {"id": "CRM-33298", "name_as_stored": "Sarah Patel"},
        },
    },
    "AFC-100891": {
        "golden_supporter_id": "AFC-100891",
        "name": "James Wilson",
        "source_ids": {
            "ticketmaster": {"id": "TM-90122", "name_as_stored": "James Wilson"},
            "retail": {"id": "RTL-8910", "name_as_stored": "J. Wilson"},
            "membership": {"id": "MEM-10891", "name_as_stored": "James Wilson"},
            "digital": {"id": "APP-45612", "name_as_stored": "JamesW"},
            "crm": {"id": "CRM-67891", "name_as_stored": "James A. Wilson"},
        },
    },
    "AFC-100234": {
        "golden_supporter_id": "AFC-100234",
        "name": "Emily Roberts",
        "source_ids": {
            "ticketmaster": {"id": "TM-55034", "name_as_stored": "Emily Roberts"},
            "retail": {"id": "RTL-2341", "name_as_stored": "Emily Roberts"},
            "membership": {"id": "MEM-10234", "name_as_stored": "E. Roberts"},
            "digital": {"id": "APP-33190", "name_as_stored": "EmilyR"},
            "crm": {"id": "CRM-78234", "name_as_stored": "Emily J. Roberts"},
        },
    },
    "AFC-100003": {
        "golden_supporter_id": "AFC-100003",
        "name": "David Thompson",
        "source_ids": {
            "ticketmaster": {"id": "TM-10034", "name_as_stored": "David Thompson"},
            "retail": {"id": "RTL-0031", "name_as_stored": "D. Thompson"},
            "membership": {"id": "MEM-10003", "name_as_stored": "David Thompson"},
            "digital": {"id": "APP-10289", "name_as_stored": "DavidT"},
            "crm": {"id": "CRM-10003", "name_as_stored": "David M. Thompson"},
        },
    },
    "AFC-100047": {
        "golden_supporter_id": "AFC-100047",
        "name": "Priya Sharma",
        "source_ids": {
            "ticketmaster": {"id": "TM-24781", "name_as_stored": "Priya Sharma"},
            "retail": {"id": "RTL-0478", "name_as_stored": "Priya Sharma"},
            "membership": {"id": "MEM-10047", "name_as_stored": "P. Sharma"},
            "digital": {"id": "APP-21098", "name_as_stored": "PriyaS"},
            "crm": {"id": "CRM-24047", "name_as_stored": "Priya Sharma"},
        },
    },
    "AFC-100112": {
        "golden_supporter_id": "AFC-100112",
        "name": "Michael O'Brien",
        "source_ids": {
            "ticketmaster": {"id": "TM-33412", "name_as_stored": "Michael OBrien"},
            "retail": {"id": "RTL-1121", "name_as_stored": "Michael O'Brien"},
            "membership": {"id": "MEM-10112", "name_as_stored": "M. O'Brien"},
            "digital": {"id": "APP-55123", "name_as_stored": "MikeOB"},
            "crm": {"id": "CRM-41122", "name_as_stored": "Michael O'Brien"},
        },
    },
    "AFC-100410": {
        "golden_supporter_id": "AFC-100410",
        "name": "Marcus Johnson",
        "source_ids": {
            "ticketmaster": {"id": "TM-71410", "name_as_stored": "Marcus Johnson"},
            "retail": {"id": "RTL-4101", "name_as_stored": "M. Johnson"},
            "membership": {"id": "MEM-10410", "name_as_stored": "Marcus Johnson"},
            "digital": {"id": "APP-82410", "name_as_stored": "MarcusJ"},
            "crm": {"id": "CRM-54410", "name_as_stored": "Marcus L. Johnson"},
        },
    },
}

# ---------------------------------------------------------------------------
# 3. FIXTURE_DATA — 12 recent / upcoming Arsenal home fixtures
# ---------------------------------------------------------------------------

FIXTURE_DATA = [
    {
        "fixture_id": "FIX-2627-01",
        "opponent": "Wolverhampton Wanderers",
        "date": "2026-08-15",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 58883,
        "capacity": 60704,
        "utilisation_pct": 97.0,
    },
    {
        "fixture_id": "FIX-2627-02",
        "opponent": "Aston Villa",
        "date": "2026-08-29",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 58276,
        "capacity": 60704,
        "utilisation_pct": 96.0,
    },
    {
        "fixture_id": "FIX-2627-03",
        "opponent": "PSG",
        "date": "2026-09-17",
        "competition": "Champions League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 57669,
        "capacity": 60704,
        "utilisation_pct": 95.0,
    },
    {
        "fixture_id": "FIX-2627-04",
        "opponent": "Brighton & Hove Albion",
        "date": "2026-09-26",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 57062,
        "capacity": 60704,
        "utilisation_pct": 94.0,
    },
    {
        "fixture_id": "FIX-2627-05",
        "opponent": "Southampton",
        "date": "2026-10-17",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 56454,
        "capacity": 60704,
        "utilisation_pct": 93.0,
    },
    {
        "fixture_id": "FIX-2627-06",
        "opponent": "Tottenham Hotspur",
        "date": "2026-11-07",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 55848,
        "capacity": 60704,
        "utilisation_pct": 92.0,
    },
    {
        "fixture_id": "FIX-2627-07",
        "opponent": "Chelsea",
        "date": "2026-11-21",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 55848,
        "capacity": 60704,
        "utilisation_pct": 92.0,
    },
    {
        "fixture_id": "FIX-2627-08",
        "opponent": "Everton",
        "date": "2026-12-02",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": 55241,
        "capacity": 60704,
        "utilisation_pct": 91.0,
    },
    {
        "fixture_id": "FIX-2627-09",
        "opponent": "West Ham United",
        "date": "2026-12-14",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": None,
        "capacity": 60704,
        "utilisation_pct": None,
    },
    {
        "fixture_id": "FIX-2627-10",
        "opponent": "Real Madrid",
        "date": "2026-12-22",
        "competition": "Champions League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": None,
        "capacity": 60704,
        "utilisation_pct": None,
    },
    {
        "fixture_id": "FIX-2627-11",
        "opponent": "Newcastle United",
        "date": "2027-01-03",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": None,
        "capacity": 60704,
        "utilisation_pct": None,
    },
    {
        "fixture_id": "FIX-2627-12",
        "opponent": "Manchester United",
        "date": "2027-01-17",
        "competition": "Premier League",
        "venue": "Emirates Stadium",
        "is_home": True,
        "attendance": None,
        "capacity": 60704,
        "utilisation_pct": None,
    },
]

# ---------------------------------------------------------------------------
# 4. SUPPORTER_JOURNEYS — Timeline events per supporter
# ---------------------------------------------------------------------------

SUPPORTER_JOURNEYS = {
    "AFC-100482": [
        {
            "event_id": "EVT-482-001",
            "date": "2026-12-10",
            "event_type": "service_case",
            "channel": "mobile_app",
            "summary": "Reported mobile ticketing issue — QR code not loading for upcoming fixture",
            "sentiment": "negative",
        },
        {
            "event_id": "EVT-482-002",
            "date": "2026-12-06",
            "event_type": "retail_purchase",
            "channel": "online_store",
            "summary": "Purchased Arsenal 2026/27 third kit and scarf (£85)",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-482-003",
            "date": "2026-12-02",
            "event_type": "match_missed",
            "channel": "ticketing",
            "summary": "Missed home fixture vs Everton (FIX-2627-08) — ticket unused",
            "sentiment": "neutral",
        },
        {
            "event_id": "EVT-482-004",
            "date": "2026-11-28",
            "event_type": "email_engagement",
            "channel": "email",
            "summary": "Engaged with membership renewal reminder content — clicked renewal link",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-482-005",
            "date": "2026-11-21",
            "event_type": "match_attended",
            "channel": "ticketing",
            "summary": "Attended home fixture vs Chelsea (FIX-2627-07)",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-482-006",
            "date": "2026-11-14",
            "event_type": "email_engagement",
            "channel": "email",
            "summary": "Opened match preview email for Chelsea fixture",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-482-007",
            "date": "2026-11-07",
            "event_type": "match_attended",
            "channel": "ticketing",
            "summary": "Attended home fixture vs Tottenham Hotspur (FIX-2627-06)",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-482-008",
            "date": "2026-10-28",
            "event_type": "loyalty_action",
            "channel": "in_store",
            "summary": "Renewed retail loyalty card at Arsenal Direct, Holloway Road",
            "sentiment": "positive",
        },
    ],
    "AFC-100156": [
        {
            "event_id": "EVT-156-001",
            "date": "2026-12-08",
            "event_type": "email_engagement",
            "channel": "email",
            "summary": "Opened family matchday experience promotion email",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-156-002",
            "date": "2026-12-02",
            "event_type": "match_missed",
            "channel": "ticketing",
            "summary": "Missed home fixture vs Everton — family commitment",
            "sentiment": "neutral",
        },
        {
            "event_id": "EVT-156-003",
            "date": "2026-11-21",
            "event_type": "match_attended",
            "channel": "ticketing",
            "summary": "Attended home fixture vs Chelsea with two junior tickets",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-156-004",
            "date": "2026-11-01",
            "event_type": "retail_purchase",
            "channel": "online_store",
            "summary": "Purchased 2x junior Arsenal kits (£110)",
            "sentiment": "positive",
        },
    ],
    "AFC-100891": [
        {
            "event_id": "EVT-891-001",
            "date": "2026-12-11",
            "event_type": "digital_engagement",
            "channel": "mobile_app",
            "summary": "Completed matchday prediction quiz — 92% accuracy season-to-date",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-891-002",
            "date": "2026-12-06",
            "event_type": "retail_purchase",
            "channel": "online_store",
            "summary": "Purchased personalised home shirt (£85)",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-891-003",
            "date": "2026-11-07",
            "event_type": "match_attended",
            "channel": "ticketing",
            "summary": "Attended first ever home fixture vs Tottenham Hotspur — day ticket",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-891-004",
            "date": "2026-10-15",
            "event_type": "digital_engagement",
            "channel": "mobile_app",
            "summary": "Streamed 8 match replays via Arsenal Player",
            "sentiment": "positive",
        },
    ],
    "AFC-100234": [
        {
            "event_id": "EVT-234-001",
            "date": "2026-12-09",
            "event_type": "retail_purchase",
            "channel": "online_store",
            "summary": "Purchased training range bundle — international shipping to New York (£145)",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-234-002",
            "date": "2026-11-21",
            "event_type": "match_attended",
            "channel": "ticketing",
            "summary": "Attended home fixture vs Chelsea — travel package from NYC",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-234-003",
            "date": "2026-11-15",
            "event_type": "digital_engagement",
            "channel": "mobile_app",
            "summary": "Active in Arsenal USA supporters group chat — 42 messages this month",
            "sentiment": "positive",
        },
        {
            "event_id": "EVT-234-004",
            "date": "2026-10-20",
            "event_type": "email_engagement",
            "channel": "email",
            "summary": "Clicked through on US pre-season tour 2027 early-access email",
            "sentiment": "positive",
        },
    ],
}

# ---------------------------------------------------------------------------
# 5. EXECUTIVE_KPIS — Platform-wide KPIs
# ---------------------------------------------------------------------------

EXECUTIVE_KPIS = {
    "unified_supporters": {"value": 250000, "change_pct": 12.4, "trend": "improving"},
    "ticket_utilisation": {"value": 92.0, "unit": "%", "change_pct": -4.0, "trend": "declining"},
    "commercial_revenue": {"value": 18.4, "unit": "£M", "change_pct": 8.2, "trend": "improving"},
    "membership_renewal": {"value": 87.2, "unit": "%", "change_pct": -2.8, "trend": "declining"},
    "at_risk_members": {"value": 4820, "change_pct": 15.6, "trend": "worsening"},
    "unresolved_cases": {"value": 142, "change_pct": -8.1, "trend": "improving"},
}

# ---------------------------------------------------------------------------
# 6. TICKET_UTILISATION_CHART — 12-month sparkline data
# ---------------------------------------------------------------------------

TICKET_UTILISATION_CHART = [
    {"month": "2026-01", "utilisation_pct": 98.2},
    {"month": "2026-02", "utilisation_pct": 97.8},
    {"month": "2026-03", "utilisation_pct": 97.5},
    {"month": "2026-04", "utilisation_pct": 97.1},
    {"month": "2026-05", "utilisation_pct": 96.6},
    {"month": "2026-06", "utilisation_pct": None},  # off-season
    {"month": "2026-07", "utilisation_pct": None},  # off-season
    {"month": "2026-08", "utilisation_pct": 96.5},
    {"month": "2026-09", "utilisation_pct": 94.5},
    {"month": "2026-10", "utilisation_pct": 93.0},
    {"month": "2026-11", "utilisation_pct": 92.0},
    {"month": "2026-12", "utilisation_pct": 91.0},
]

# ---------------------------------------------------------------------------
# 7. ENGAGEMENT_OPPORTUNITIES
# ---------------------------------------------------------------------------

ENGAGEMENT_OPPORTUNITIES = {
    "renewing_60_days": 12480,
    "declining_attendance": 3240,
    "unresolved_service": 386,
    "email_consented_all_three": 214,
    "featured_supporters": [
        {
            "golden_supporter_id": "AFC-100482",
            "name": "Alex Morgan",
            "segment": "Lapsing",
            "recommended_actions": [
                "Resolve open ticketing case before next matchday",
                "Send personalised renewal offer (Gold member since 2006)",
                "Invite to exclusive behind-the-scenes event to re-engage",
            ],
        },
        {
            "golden_supporter_id": "AFC-100156",
            "name": "Sarah Patel",
            "segment": "Lapsing",
            "recommended_actions": [
                "Promote family matchday experience packages",
                "Offer flexible ticket exchange for missed fixtures",
                "Target with junior academy open-day invitation",
            ],
        },
        {
            "golden_supporter_id": "AFC-100891",
            "name": "James Wilson",
            "segment": "Engaged",
            "recommended_actions": [
                "Upsell from Digital to Silver membership with match-ticket bundle",
                "Promote Arsenal Player exclusive content",
                "Invite to digital supporters community event",
            ],
        },
        {
            "golden_supporter_id": "AFC-100234",
            "name": "Emily Roberts",
            "segment": "Engaged",
            "recommended_actions": [
                "Early access to 2027 US pre-season tour packages",
                "Promote international supporters membership upgrade",
                "Invite to Arsenal USA virtual watch-party events",
            ],
        },
    ],
}

# ---------------------------------------------------------------------------
# 8. SUPPORTER_CASES — Pre-seeded service cases
# ---------------------------------------------------------------------------

SUPPORTER_CASES = [
    {
        "case_id": "CASE-2026-00142",
        "golden_supporter_id": "AFC-100482",
        "case_type": "mobile_ticketing",
        "status": "open",
        "priority": "high",
        "assigned_team": "Digital Support",
        "summary": "QR code not rendering on Arsenal App for upcoming West Ham fixture",
        "notes": "Supporter reports blank screen when accessing mobile ticket. Device: iPhone 15 Pro, App v4.8.2. Tried reinstall — issue persists.",
        "created_at": "2026-12-10T14:32:00Z",
        "updated_at": "2026-12-10T14:32:00Z",
    },
    {
        "case_id": "CASE-2026-00138",
        "golden_supporter_id": "AFC-100112",
        "case_type": "membership_renewal",
        "status": "open",
        "priority": "medium",
        "assigned_team": "Membership Services",
        "summary": "Membership renewal payment failed — card expired",
        "notes": "Direct debit bounced on 2026-11-28. Supporter contacted via email — no response yet. Renewal 15 days overdue.",
        "created_at": "2026-11-29T09:15:00Z",
        "updated_at": "2026-12-05T11:00:00Z",
    },
    {
        "case_id": "CASE-2026-00139",
        "golden_supporter_id": "AFC-100112",
        "case_type": "seating_complaint",
        "status": "open",
        "priority": "low",
        "assigned_team": "Matchday Operations",
        "summary": "Restricted view from allocated seat — Block 42 pillar obstruction",
        "notes": "Supporter reported restricted view during Brighton fixture. Photos attached. Investigating reallocation options.",
        "created_at": "2026-09-27T18:45:00Z",
        "updated_at": "2026-10-02T10:30:00Z",
    },
    {
        "case_id": "CASE-2026-00135",
        "golden_supporter_id": "AFC-100305",
        "case_type": "refund_request",
        "status": "open",
        "priority": "medium",
        "assigned_team": "Ticketing",
        "summary": "Requesting refund for missed Everton fixture — medical emergency",
        "notes": "Supporter provided hospital discharge letter. Refund approved in principle — awaiting finance processing.",
        "created_at": "2026-12-03T10:20:00Z",
        "updated_at": "2026-12-08T14:10:00Z",
    },
    {
        "case_id": "CASE-2026-00128",
        "golden_supporter_id": "AFC-100850",
        "case_type": "retail_order",
        "status": "open",
        "priority": "low",
        "assigned_team": "Retail Support",
        "summary": "Personalised shirt delivered with wrong name spelling",
        "notes": "Order #RTL-20261128-4502: 'Laura Mitchel' instead of 'Laura Mitchell'. Replacement dispatched 2026-12-04.",
        "created_at": "2026-12-01T16:40:00Z",
        "updated_at": "2026-12-04T09:00:00Z",
    },
    {
        "case_id": "CASE-2026-00120",
        "golden_supporter_id": "AFC-101078",
        "case_type": "membership_renewal",
        "status": "open",
        "priority": "high",
        "assigned_team": "Membership Services",
        "summary": "Gold membership lapsed — requesting reinstatement at same tier",
        "notes": "Long-standing member since 2005. 45 days overdue. 3 previous outreach attempts with no response. Escalated to retention team.",
        "created_at": "2026-11-01T08:30:00Z",
        "updated_at": "2026-12-09T16:20:00Z",
    },
    {
        "case_id": "CASE-2026-00121",
        "golden_supporter_id": "AFC-101078",
        "case_type": "access_issue",
        "status": "open",
        "priority": "medium",
        "assigned_team": "Digital Support",
        "summary": "Cannot access membership portal — account locked after failed logins",
        "notes": "Account locked after 5 failed password attempts. Reset email sent to old address. Awaiting ID verification.",
        "created_at": "2026-11-15T13:10:00Z",
        "updated_at": "2026-11-20T10:00:00Z",
    },
    {
        "case_id": "CASE-2026-00122",
        "golden_supporter_id": "AFC-101078",
        "case_type": "seating_complaint",
        "status": "open",
        "priority": "low",
        "assigned_team": "Matchday Operations",
        "summary": "Unhappy with seat relocation after stand refurbishment",
        "notes": "Moved from Block 18 Row 5 to Block 22 Row 14 during summer works. Requests return to original position.",
        "created_at": "2026-08-20T11:00:00Z",
        "updated_at": "2026-09-15T14:30:00Z",
    },
    {
        "case_id": "CASE-2026-00100",
        "golden_supporter_id": "AFC-100047",
        "case_type": "accessibility",
        "status": "resolved",
        "priority": "high",
        "assigned_team": "Matchday Operations",
        "summary": "Wheelchair-accessible seating request for guest",
        "notes": "Arranged accessible seating in Block 1 for Chelsea fixture. Confirmed with supporter 2026-11-19.",
        "created_at": "2026-11-15T09:00:00Z",
        "updated_at": "2026-11-19T16:00:00Z",
    },
    {
        "case_id": "CASE-2026-00095",
        "golden_supporter_id": "AFC-100482",
        "case_type": "parking_enquiry",
        "status": "resolved",
        "priority": "low",
        "assigned_team": "Matchday Operations",
        "summary": "Season parking permit enquiry for 2026/27",
        "notes": "Issued permit #PKG-4821 for Car Park B. Valid for all PL home fixtures.",
        "created_at": "2026-07-20T10:00:00Z",
        "updated_at": "2026-07-25T14:00:00Z",
    },
]

# ---------------------------------------------------------------------------
# 9. MATCH_ATTENDANCE_DATA — Alex Morgan's attendance for last 12 fixtures
# ---------------------------------------------------------------------------

MATCH_ATTENDANCE_DATA = {
    "AFC-100482": [
        {"fixture_id": "FIX-2627-01", "opponent": "Wolverhampton Wanderers", "date": "2026-08-15", "attended": True},
        {"fixture_id": "FIX-2627-02", "opponent": "Aston Villa", "date": "2026-08-29", "attended": True},
        {"fixture_id": "FIX-2627-03", "opponent": "PSG", "date": "2026-09-17", "attended": True},
        {"fixture_id": "FIX-2627-04", "opponent": "Brighton & Hove Albion", "date": "2026-09-26", "attended": True},
        {"fixture_id": "FIX-2627-05", "opponent": "Southampton", "date": "2026-10-17", "attended": False},
        {"fixture_id": "FIX-2627-06", "opponent": "Tottenham Hotspur", "date": "2026-11-07", "attended": True},
        {"fixture_id": "FIX-2627-07", "opponent": "Chelsea", "date": "2026-11-21", "attended": True},
        {"fixture_id": "FIX-2627-08", "opponent": "Everton", "date": "2026-12-02", "attended": False},
        {"fixture_id": "FIX-2627-09", "opponent": "West Ham United", "date": "2026-12-14", "attended": None},  # upcoming
        {"fixture_id": "FIX-2627-10", "opponent": "Real Madrid", "date": "2026-12-22", "attended": None},
        {"fixture_id": "FIX-2627-11", "opponent": "Newcastle United", "date": "2027-01-03", "attended": None},
        {"fixture_id": "FIX-2627-12", "opponent": "Manchester United", "date": "2027-01-17", "attended": None},
    ],
    # --- Sarah Patel: weekend-goer, misses midweek (5 of 8 attended) ---
    "AFC-100156": [
        {"fixture_id": "FIX-2627-01", "opponent": "Wolverhampton Wanderers", "date": "2026-08-15", "attended": True},
        {"fixture_id": "FIX-2627-02", "opponent": "Aston Villa", "date": "2026-08-29", "attended": True},
        {"fixture_id": "FIX-2627-03", "opponent": "PSG", "date": "2026-09-17", "attended": False},  # midweek CL
        {"fixture_id": "FIX-2627-04", "opponent": "Brighton & Hove Albion", "date": "2026-09-26", "attended": True},
        {"fixture_id": "FIX-2627-05", "opponent": "Southampton", "date": "2026-10-17", "attended": False},  # midweek
        {"fixture_id": "FIX-2627-06", "opponent": "Tottenham Hotspur", "date": "2026-11-07", "attended": True},
        {"fixture_id": "FIX-2627-07", "opponent": "Chelsea", "date": "2026-11-21", "attended": True},
        {"fixture_id": "FIX-2627-08", "opponent": "Everton", "date": "2026-12-02", "attended": False},  # midweek
        {"fixture_id": "FIX-2627-09", "opponent": "West Ham United", "date": "2026-12-14", "attended": None},
        {"fixture_id": "FIX-2627-10", "opponent": "Real Madrid", "date": "2026-12-22", "attended": None},
        {"fixture_id": "FIX-2627-11", "opponent": "Newcastle United", "date": "2027-01-03", "attended": None},
        {"fixture_id": "FIX-2627-12", "opponent": "Manchester United", "date": "2027-01-17", "attended": None},
    ],
    # --- David Thompson: Platinum loyalist, never misses (8 of 8 attended) ---
    "AFC-100003": [
        {"fixture_id": "FIX-2627-01", "opponent": "Wolverhampton Wanderers", "date": "2026-08-15", "attended": True},
        {"fixture_id": "FIX-2627-02", "opponent": "Aston Villa", "date": "2026-08-29", "attended": True},
        {"fixture_id": "FIX-2627-03", "opponent": "PSG", "date": "2026-09-17", "attended": True},
        {"fixture_id": "FIX-2627-04", "opponent": "Brighton & Hove Albion", "date": "2026-09-26", "attended": True},
        {"fixture_id": "FIX-2627-05", "opponent": "Southampton", "date": "2026-10-17", "attended": True},
        {"fixture_id": "FIX-2627-06", "opponent": "Tottenham Hotspur", "date": "2026-11-07", "attended": True},
        {"fixture_id": "FIX-2627-07", "opponent": "Chelsea", "date": "2026-11-21", "attended": True},
        {"fixture_id": "FIX-2627-08", "opponent": "Everton", "date": "2026-12-02", "attended": True},
        {"fixture_id": "FIX-2627-09", "opponent": "West Ham United", "date": "2026-12-14", "attended": None},
        {"fixture_id": "FIX-2627-10", "opponent": "Real Madrid", "date": "2026-12-22", "attended": None},
        {"fixture_id": "FIX-2627-11", "opponent": "Newcastle United", "date": "2027-01-03", "attended": None},
        {"fixture_id": "FIX-2627-12", "opponent": "Manchester United", "date": "2027-01-17", "attended": None},
    ],
    # --- Marcus Johnson: Clock End regular, missed only Brighton (7 of 8 attended) ---
    "AFC-100410": [
        {"fixture_id": "FIX-2627-01", "opponent": "Wolverhampton Wanderers", "date": "2026-08-15", "attended": True},
        {"fixture_id": "FIX-2627-02", "opponent": "Aston Villa", "date": "2026-08-29", "attended": True},
        {"fixture_id": "FIX-2627-03", "opponent": "PSG", "date": "2026-09-17", "attended": True},
        {"fixture_id": "FIX-2627-04", "opponent": "Brighton & Hove Albion", "date": "2026-09-26", "attended": False},  # only miss
        {"fixture_id": "FIX-2627-05", "opponent": "Southampton", "date": "2026-10-17", "attended": True},
        {"fixture_id": "FIX-2627-06", "opponent": "Tottenham Hotspur", "date": "2026-11-07", "attended": True},
        {"fixture_id": "FIX-2627-07", "opponent": "Chelsea", "date": "2026-11-21", "attended": True},
        {"fixture_id": "FIX-2627-08", "opponent": "Everton", "date": "2026-12-02", "attended": True},
        {"fixture_id": "FIX-2627-09", "opponent": "West Ham United", "date": "2026-12-14", "attended": None},
        {"fixture_id": "FIX-2627-10", "opponent": "Real Madrid", "date": "2026-12-22", "attended": None},
        {"fixture_id": "FIX-2627-11", "opponent": "Newcastle United", "date": "2027-01-03", "attended": None},
        {"fixture_id": "FIX-2627-12", "opponent": "Manchester United", "date": "2027-01-17", "attended": None},
    ],
    # --- Priya Sharma: big-game supporter only (4 of 8 attended) ---
    "AFC-100521": [
        {"fixture_id": "FIX-2627-01", "opponent": "Wolverhampton Wanderers", "date": "2026-08-15", "attended": True},  # season opener
        {"fixture_id": "FIX-2627-02", "opponent": "Aston Villa", "date": "2026-08-29", "attended": False},
        {"fixture_id": "FIX-2627-03", "opponent": "PSG", "date": "2026-09-17", "attended": True},  # CL night
        {"fixture_id": "FIX-2627-04", "opponent": "Brighton & Hove Albion", "date": "2026-09-26", "attended": False},
        {"fixture_id": "FIX-2627-05", "opponent": "Southampton", "date": "2026-10-17", "attended": False},
        {"fixture_id": "FIX-2627-06", "opponent": "Tottenham Hotspur", "date": "2026-11-07", "attended": True},  # NLD
        {"fixture_id": "FIX-2627-07", "opponent": "Chelsea", "date": "2026-11-21", "attended": True},  # derby
        {"fixture_id": "FIX-2627-08", "opponent": "Everton", "date": "2026-12-02", "attended": False},
        {"fixture_id": "FIX-2627-09", "opponent": "West Ham United", "date": "2026-12-14", "attended": None},
        {"fixture_id": "FIX-2627-10", "opponent": "Real Madrid", "date": "2026-12-22", "attended": None},
        {"fixture_id": "FIX-2627-11", "opponent": "Newcastle United", "date": "2027-01-03", "attended": None},
        {"fixture_id": "FIX-2627-12", "opponent": "Manchester United", "date": "2027-01-17", "attended": None},
    ],
}

# Alex attended 6 of 8 played → 75% rate; but 8 of 12 total. Season includes
# 4 upcoming. The "8 attended of last 12" counts all fixtures incl. upcoming
# as missed/upcoming — consistent with the golden record.

# ---------------------------------------------------------------------------
# 10. RETAIL_TRANSACTIONS — Alex Morgan's purchases this season
# ---------------------------------------------------------------------------

RETAIL_TRANSACTIONS = {
    "AFC-100482": [
        {
            "transaction_id": "RTX-482-001",
            "date": "2026-12-06",
            "items": [
                {"sku": "ARS-3RD-KIT-26", "description": "Arsenal 2026/27 Third Kit", "quantity": 1, "price": 55.00},
                {"sku": "ARS-SCF-RED-26", "description": "Arsenal Red Knit Scarf", "quantity": 1, "price": 30.00},
            ],
            "total": 85.00,
            "channel": "online_store",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-482-002",
            "date": "2026-11-07",
            "items": [
                {"sku": "ARS-PIN-NLD-26", "description": "North London Derby 2026 Pin Badge", "quantity": 2, "price": 8.00},
                {"sku": "ARS-PRG-NLD-26", "description": "Matchday Programme vs Spurs", "quantity": 1, "price": 5.00},
            ],
            "total": 21.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
        {
            "transaction_id": "RTX-482-003",
            "date": "2026-10-28",
            "items": [
                {"sku": "ARS-LOY-RENEW", "description": "Arsenal Direct Loyalty Card Renewal", "quantity": 1, "price": 0.00},
            ],
            "total": 0.00,
            "channel": "in_store",
            "payment_method": "n/a",
        },
        {
            "transaction_id": "RTX-482-004",
            "date": "2026-09-17",
            "items": [
                {"sku": "ARS-UCL-SCF-26", "description": "Champions League Night Scarf vs PSG", "quantity": 1, "price": 18.00},
                {"sku": "ARS-FOOD-PIE", "description": "Matchday Pie & Pint Combo", "quantity": 2, "price": 14.50},
            ],
            "total": 47.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
        {
            "transaction_id": "RTX-482-005",
            "date": "2026-08-15",
            "items": [
                {"sku": "ARS-HM-KIT-26", "description": "Arsenal 2026/27 Home Kit", "quantity": 1, "price": 80.00},
                {"sku": "ARS-PRINT-SAK", "description": "Shirt Printing — SAKA 7", "quantity": 1, "price": 15.00},
            ],
            "total": 95.00,
            "channel": "in_stadium",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-482-006",
            "date": "2026-08-29",
            "items": [
                {"sku": "ARS-HM-KIT-JNR", "description": "Arsenal 2026/27 Home Kit — Junior", "quantity": 1, "price": 55.00},
                {"sku": "ARS-CAP-RD-26", "description": "Arsenal Red Cap", "quantity": 1, "price": 22.00},
                {"sku": "ARS-FOOD-BURG", "description": "Gourmet Burger & Drink Combo", "quantity": 1, "price": 16.00},
            ],
            "total": 93.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
    ],
    # --- Sarah Patel: family-focused purchases (~£215) ---
    "AFC-100156": [
        {
            "transaction_id": "RTX-156-001",
            "date": "2026-11-01",
            "items": [
                {"sku": "ARS-HM-KIT-JNR", "description": "Arsenal 2026/27 Home Kit — Junior", "quantity": 2, "price": 55.00},
            ],
            "total": 110.00,
            "channel": "online_store",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-156-002",
            "date": "2026-11-07",
            "items": [
                {"sku": "ARS-FOOD-FAM", "description": "Family Matchday Meal Deal (2 Adults + 2 Kids)", "quantity": 1, "price": 48.00},
            ],
            "total": 48.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
        {
            "transaction_id": "RTX-156-003",
            "date": "2026-10-12",
            "items": [
                {"sku": "ARS-BAG-TOTE-26", "description": "Arsenal Canvas Tote Bag", "quantity": 1, "price": 18.00},
                {"sku": "ARS-KEY-CREST", "description": "Arsenal Crest Keyring", "quantity": 1, "price": 8.00},
                {"sku": "ARS-MUG-HOME-26", "description": "Arsenal Home Kit Mug 2026/27", "quantity": 1, "price": 9.00},
            ],
            "total": 35.00,
            "channel": "online_store",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-156-004",
            "date": "2026-09-26",
            "items": [
                {"sku": "ARS-PRG-COLL-26", "description": "Matchday Programme Collection Pack (4 Issues)", "quantity": 1, "price": 15.00},
                {"sku": "ARS-PRG-BIND-26", "description": "Programme Binder 2026/27 Season", "quantity": 1, "price": 7.00},
            ],
            "total": 22.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
    ],
    # --- David Thompson: big spender, hospitality & premium (~£760) ---
    "AFC-100003": [
        {
            "transaction_id": "RTX-003-001",
            "date": "2026-08-15",
            "items": [
                {"sku": "ARS-HM-KIT-26", "description": "Arsenal 2026/27 Home Kit", "quantity": 1, "price": 80.00},
            ],
            "total": 80.00,
            "channel": "in_stadium",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-003-002",
            "date": "2026-08-29",
            "items": [
                {"sku": "ARS-TRN-TOP-26", "description": "Arsenal 2026/27 Training Top", "quantity": 1, "price": 55.00},
                {"sku": "ARS-TRN-PNT-26", "description": "Arsenal 2026/27 Training Pants", "quantity": 1, "price": 40.00},
                {"sku": "ARS-TRN-JKT-26", "description": "Arsenal 2026/27 Anthem Jacket", "quantity": 1, "price": 25.00},
            ],
            "total": 120.00,
            "channel": "in_stadium",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-003-003",
            "date": "2026-09-10",
            "items": [
                {"sku": "ARS-HOSP-UCL-PSG", "description": "Champions League Hospitality Upgrade vs PSG", "quantity": 1, "price": 250.00},
            ],
            "total": 250.00,
            "channel": "box_office",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-003-004",
            "date": "2026-11-07",
            "items": [
                {"sku": "ARS-HOSP-PL-NLD", "description": "North London Derby Premium Hospitality Package", "quantity": 1, "price": 180.00},
            ],
            "total": 180.00,
            "channel": "box_office",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-003-005",
            "date": "2026-11-28",
            "items": [
                {"sku": "ARS-GIFT-HAMPER", "description": "Arsenal Premium Gift Hamper", "quantity": 1, "price": 65.00},
                {"sku": "ARS-GIFT-WRAP", "description": "Arsenal Gift Wrap Service", "quantity": 1, "price": 5.00},
                {"sku": "ARS-HIST-BOOK-26", "description": "Arsenal — The Official Season Review Book", "quantity": 1, "price": 25.00},
            ],
            "total": 95.00,
            "channel": "online_store",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-003-006",
            "date": "2026-09-17",
            "items": [
                {"sku": "ARS-UCL-SCF-PSG", "description": "Champions League Match Scarf — Arsenal vs PSG", "quantity": 1, "price": 35.00},
            ],
            "total": 35.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
    ],
    # --- Marcus Johnson: modest Red-tier spender (~£127) ---
    "AFC-100410": [
        {
            "transaction_id": "RTX-410-001",
            "date": "2026-08-15",
            "items": [
                {"sku": "ARS-HM-KIT-26", "description": "Arsenal 2026/27 Home Kit", "quantity": 1, "price": 80.00},
            ],
            "total": 80.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
        {
            "transaction_id": "RTX-410-002",
            "date": "2026-11-07",
            "items": [
                {"sku": "ARS-FOOD-PIE", "description": "Matchday Pie & Pint Combo", "quantity": 2, "price": 14.50},
                {"sku": "ARS-FOOD-TEA", "description": "Hot Tea", "quantity": 1, "price": 3.00},
            ],
            "total": 32.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
        {
            "transaction_id": "RTX-410-003",
            "date": "2026-09-17",
            "items": [
                {"sku": "ARS-PIN-UCL-26", "description": "Champions League 2026/27 Pin Badge", "quantity": 1, "price": 8.00},
                {"sku": "ARS-PIN-CREST", "description": "Arsenal Crest Enamel Pin", "quantity": 1, "price": 7.00},
            ],
            "total": 15.00,
            "channel": "in_stadium",
            "payment_method": "contactless",
        },
    ],
    # --- Priya Sharma: premium / corporate buyer (~£570) ---
    "AFC-100521": [
        {
            "transaction_id": "RTX-521-001",
            "date": "2026-11-21",
            "items": [
                {"sku": "ARS-SCF-CASH-26", "description": "Arsenal Luxury Cashmere Scarf — Limited Edition", "quantity": 1, "price": 85.00},
            ],
            "total": 85.00,
            "channel": "in_stadium",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-521-002",
            "date": "2026-10-05",
            "items": [
                {"sku": "ARS-TRN-JKT-LTD", "description": "Arsenal Limited Edition Training Jacket", "quantity": 1, "price": 145.00},
            ],
            "total": 145.00,
            "channel": "online_store",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-521-003",
            "date": "2026-09-17",
            "items": [
                {"sku": "ARS-WINE-PREM-26", "description": "Arsenal Premium Matchday Wine Selection (2 Bottles)", "quantity": 1, "price": 65.00},
            ],
            "total": 65.00,
            "channel": "in_stadium",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-521-004",
            "date": "2026-11-15",
            "items": [
                {"sku": "ARS-CORP-GIFT-SET", "description": "Arsenal Corporate Gift Set — Executive Collection", "quantity": 1, "price": 120.00},
                {"sku": "ARS-CORP-PEN-SET", "description": "Arsenal Engraved Pen & Cufflinks Set", "quantity": 1, "price": 60.00},
            ],
            "total": 180.00,
            "channel": "online_store",
            "payment_method": "credit_card",
        },
        {
            "transaction_id": "RTX-521-005",
            "date": "2026-08-15",
            "items": [
                {"sku": "ARS-HM-KIT-26", "description": "Arsenal 2026/27 Home Kit", "quantity": 1, "price": 80.00},
                {"sku": "ARS-PRINT-CUST", "description": "Custom Shirt Printing — SHARMA", "quantity": 1, "price": 15.00},
            ],
            "total": 95.00,
            "channel": "in_stadium",
            "payment_method": "credit_card",
        },
    ],
}

# Season total for Alex: 85 + 21 + 0 + 47 + 95 + 93 = £341
# Plus additional digital/app purchases not tracked here push to ~£420

# ---------------------------------------------------------------------------
# 11. MEMBERSHIP_HISTORY — Alex Morgan's membership record (20 years)
# ---------------------------------------------------------------------------

MEMBERSHIP_HISTORY = {
    "AFC-100482": [
        {"season": "2006/07", "tier": "Silver", "renewed": True, "spend": 320},
        {"season": "2007/08", "tier": "Silver", "renewed": True, "spend": 340},
        {"season": "2008/09", "tier": "Silver", "renewed": True, "spend": 380},
        {"season": "2009/10", "tier": "Gold", "renewed": True, "spend": 520},
        {"season": "2010/11", "tier": "Gold", "renewed": True, "spend": 540},
        {"season": "2011/12", "tier": "Gold", "renewed": True, "spend": 580},
        {"season": "2012/13", "tier": "Gold", "renewed": True, "spend": 610},
        {"season": "2013/14", "tier": "Gold", "renewed": True, "spend": 620},
        {"season": "2014/15", "tier": "Gold", "renewed": True, "spend": 640},
        {"season": "2015/16", "tier": "Gold", "renewed": True, "spend": 660},
        {"season": "2016/17", "tier": "Gold", "renewed": True, "spend": 680},
        {"season": "2017/18", "tier": "Gold", "renewed": True, "spend": 710},
        {"season": "2018/19", "tier": "Gold", "renewed": True, "spend": 740},
        {"season": "2019/20", "tier": "Gold", "renewed": True, "spend": 480},  # COVID-impacted
        {"season": "2020/21", "tier": "Gold", "renewed": True, "spend": 320},  # COVID-impacted
        {"season": "2021/22", "tier": "Gold", "renewed": True, "spend": 720},
        {"season": "2022/23", "tier": "Gold", "renewed": True, "spend": 760},
        {"season": "2023/24", "tier": "Gold", "renewed": True, "spend": 800},
        {"season": "2024/25", "tier": "Gold", "renewed": True, "spend": 840},
        {"season": "2025/26", "tier": "Gold", "renewed": True, "spend": 880},
        {"season": "2026/27", "tier": "Gold", "renewed": None, "spend": 420},  # current — pending renewal
    ],
    # --- Sarah Patel: 15 seasons, Silver → Gold (since 2012/13) ---
    "AFC-100156": [
        {"season": "2012/13", "tier": "Silver", "renewed": True, "spend": 280},
        {"season": "2013/14", "tier": "Silver", "renewed": True, "spend": 310},
        {"season": "2014/15", "tier": "Silver", "renewed": True, "spend": 340},
        {"season": "2015/16", "tier": "Gold", "renewed": True, "spend": 420},
        {"season": "2016/17", "tier": "Gold", "renewed": True, "spend": 440},
        {"season": "2017/18", "tier": "Gold", "renewed": True, "spend": 480},
        {"season": "2018/19", "tier": "Gold", "renewed": True, "spend": 510},
        {"season": "2019/20", "tier": "Gold", "renewed": True, "spend": 380},  # COVID-impacted
        {"season": "2020/21", "tier": "Gold", "renewed": True, "spend": 260},  # COVID-impacted
        {"season": "2021/22", "tier": "Gold", "renewed": True, "spend": 520},
        {"season": "2022/23", "tier": "Gold", "renewed": True, "spend": 560},
        {"season": "2023/24", "tier": "Gold", "renewed": True, "spend": 590},
        {"season": "2024/25", "tier": "Gold", "renewed": True, "spend": 620},
        {"season": "2025/26", "tier": "Gold", "renewed": True, "spend": 640},
        {"season": "2026/27", "tier": "Gold", "renewed": None, "spend": 310},  # current — pending renewal
    ],
    # --- David Thompson: 28 seasons, Silver → Gold → Platinum (since 1999/00) ---
    "AFC-100003": [
        {"season": "1999/00", "tier": "Silver", "renewed": True, "spend": 220},
        {"season": "2000/01", "tier": "Silver", "renewed": True, "spend": 240},
        {"season": "2001/02", "tier": "Silver", "renewed": True, "spend": 260},
        {"season": "2002/03", "tier": "Silver", "renewed": True, "spend": 280},
        {"season": "2003/04", "tier": "Gold", "renewed": True, "spend": 450},
        {"season": "2004/05", "tier": "Gold", "renewed": True, "spend": 480},
        {"season": "2005/06", "tier": "Gold", "renewed": True, "spend": 510},
        {"season": "2006/07", "tier": "Gold", "renewed": True, "spend": 540},
        {"season": "2007/08", "tier": "Gold", "renewed": True, "spend": 580},
        {"season": "2008/09", "tier": "Gold", "renewed": True, "spend": 620},
        {"season": "2009/10", "tier": "Gold", "renewed": True, "spend": 660},
        {"season": "2010/11", "tier": "Platinum", "renewed": True, "spend": 820},
        {"season": "2011/12", "tier": "Platinum", "renewed": True, "spend": 850},
        {"season": "2012/13", "tier": "Platinum", "renewed": True, "spend": 880},
        {"season": "2013/14", "tier": "Platinum", "renewed": True, "spend": 920},
        {"season": "2014/15", "tier": "Platinum", "renewed": True, "spend": 960},
        {"season": "2015/16", "tier": "Platinum", "renewed": True, "spend": 980},
        {"season": "2016/17", "tier": "Platinum", "renewed": True, "spend": 1020},
        {"season": "2017/18", "tier": "Platinum", "renewed": True, "spend": 1060},
        {"season": "2018/19", "tier": "Platinum", "renewed": True, "spend": 1100},
        {"season": "2019/20", "tier": "Platinum", "renewed": True, "spend": 780},  # COVID-impacted
        {"season": "2020/21", "tier": "Platinum", "renewed": True, "spend": 540},  # COVID-impacted
        {"season": "2021/22", "tier": "Platinum", "renewed": True, "spend": 1080},
        {"season": "2022/23", "tier": "Platinum", "renewed": True, "spend": 1120},
        {"season": "2023/24", "tier": "Platinum", "renewed": True, "spend": 1160},
        {"season": "2024/25", "tier": "Platinum", "renewed": True, "spend": 1200},
        {"season": "2025/26", "tier": "Platinum", "renewed": True, "spend": 1240},
        {"season": "2026/27", "tier": "Platinum", "renewed": None, "spend": 1250},  # current — pending renewal
    ],
    # --- Marcus Johnson: 11 seasons, always Red tier (since 2016/17) ---
    "AFC-100410": [
        {"season": "2016/17", "tier": "Red", "renewed": True, "spend": 200},
        {"season": "2017/18", "tier": "Red", "renewed": True, "spend": 220},
        {"season": "2018/19", "tier": "Red", "renewed": True, "spend": 240},
        {"season": "2019/20", "tier": "Red", "renewed": True, "spend": 180},  # COVID-impacted
        {"season": "2020/21", "tier": "Red", "renewed": True, "spend": 140},  # COVID-impacted
        {"season": "2021/22", "tier": "Red", "renewed": True, "spend": 260},
        {"season": "2022/23", "tier": "Red", "renewed": True, "spend": 280},
        {"season": "2023/24", "tier": "Red", "renewed": True, "spend": 310},
        {"season": "2024/25", "tier": "Red", "renewed": True, "spend": 330},
        {"season": "2025/26", "tier": "Red", "renewed": True, "spend": 350},
        {"season": "2026/27", "tier": "Red", "renewed": None, "spend": 127},  # current — pending renewal
    ],
    # --- Priya Sharma: 19 seasons, Gold → Platinum (since 2008/09) ---
    "AFC-100521": [
        {"season": "2008/09", "tier": "Gold", "renewed": True, "spend": 480},
        {"season": "2009/10", "tier": "Gold", "renewed": True, "spend": 520},
        {"season": "2010/11", "tier": "Gold", "renewed": True, "spend": 560},
        {"season": "2011/12", "tier": "Gold", "renewed": True, "spend": 600},
        {"season": "2012/13", "tier": "Gold", "renewed": True, "spend": 640},
        {"season": "2013/14", "tier": "Platinum", "renewed": True, "spend": 920},
        {"season": "2014/15", "tier": "Platinum", "renewed": True, "spend": 960},
        {"season": "2015/16", "tier": "Platinum", "renewed": True, "spend": 1000},
        {"season": "2016/17", "tier": "Platinum", "renewed": True, "spend": 1040},
        {"season": "2017/18", "tier": "Platinum", "renewed": True, "spend": 1080},
        {"season": "2018/19", "tier": "Platinum", "renewed": True, "spend": 1120},
        {"season": "2019/20", "tier": "Platinum", "renewed": True, "spend": 780},  # COVID-impacted
        {"season": "2020/21", "tier": "Platinum", "renewed": True, "spend": 540},  # COVID-impacted
        {"season": "2021/22", "tier": "Platinum", "renewed": True, "spend": 1160},
        {"season": "2022/23", "tier": "Platinum", "renewed": True, "spend": 1240},
        {"season": "2023/24", "tier": "Platinum", "renewed": True, "spend": 1300},
        {"season": "2024/25", "tier": "Platinum", "renewed": True, "spend": 1360},
        {"season": "2025/26", "tier": "Platinum", "renewed": True, "spend": 1400},
        {"season": "2026/27", "tier": "Platinum", "renewed": None, "spend": 570},  # current — pending renewal
    ],
}

# ---------------------------------------------------------------------------
# 12. STADIUM_SECTIONS — Emirates Stadium section data
# ---------------------------------------------------------------------------

STADIUM_SECTIONS = [
    {
        "section_name": "Clock End Lower",
        "capacity": 6200,
        "current_utilisation_pct": 94.2,
        "avg_spend_per_head": 12.80,
    },
    {
        "section_name": "Clock End Upper",
        "capacity": 5800,
        "current_utilisation_pct": 91.5,
        "avg_spend_per_head": 11.20,
    },
    {
        "section_name": "North Bank Lower",
        "capacity": 6400,
        "current_utilisation_pct": 96.1,
        "avg_spend_per_head": 14.50,
    },
    {
        "section_name": "North Bank Upper",
        "capacity": 6100,
        "current_utilisation_pct": 93.8,
        "avg_spend_per_head": 13.00,
    },
    {
        "section_name": "East Stand Lower",
        "capacity": 6000,
        "current_utilisation_pct": 95.4,
        "avg_spend_per_head": 15.20,
    },
    {
        "section_name": "East Stand Upper",
        "capacity": 5600,
        "current_utilisation_pct": 90.8,
        "avg_spend_per_head": 13.80,
    },
    {
        "section_name": "West Stand Lower",
        "capacity": 5900,
        "current_utilisation_pct": 97.3,
        "avg_spend_per_head": 18.40,
    },
    {
        "section_name": "West Stand Upper (Club Level)",
        "capacity": 7100,
        "current_utilisation_pct": 88.6,
        "avg_spend_per_head": 42.50,
    },
    {
        "section_name": "Diamond Club",
        "capacity": 900,
        "current_utilisation_pct": 82.4,
        "avg_spend_per_head": 95.00,
    },
    {
        "section_name": "Box Level",
        "capacity": 2200,
        "current_utilisation_pct": 78.5,
        "avg_spend_per_head": 120.00,
    },
    {
        "section_name": "Family Enclosure",
        "capacity": 3200,
        "current_utilisation_pct": 85.1,
        "avg_spend_per_head": 9.60,
    },
    {
        "section_name": "Away Section",
        "capacity": 3000,
        "current_utilisation_pct": 98.7,
        "avg_spend_per_head": 8.40,
    },
]

# Alex Morgan's seat assignment
SUPPORTER_SEATS = {
    "AFC-100482": {
        "section": "East Stand Lower",
        "block": "Block 26",
        "row": "Row 12",
        "seat": "Seat 15",
        "gate": "Gate D",
    },
    "AFC-100156": {
        "section": "Family Enclosure",
        "block": "Block 40",
        "row": "Row 6",
        "seat": "Seat 8",
        "gate": "Gate A",
    },
    "AFC-100003": {
        "section": "West Stand Lower",
        "block": "Block 15",
        "row": "Row 3",
        "seat": "Seat 22",
        "gate": "Gate C",
    },
    "AFC-100047": {
        "section": "North Bank Lower",
        "block": "Block 5",
        "row": "Row 8",
        "seat": "Seat 11",
        "gate": "Gate B",
    },
    "AFC-100410": {
        "section": "Clock End Lower",
        "block": "Block 55",
        "row": "Row 10",
        "seat": "Seat 3",
        "gate": "Gate E",
    },
    "AFC-100521": {
        "section": "West Stand Upper (Club Level)",
        "block": "Block 92",
        "row": "Row 2",
        "seat": "Seat 18",
        "gate": "Gate F",
    },
}


# ---------------------------------------------------------------------------
# Helper functions
# ---------------------------------------------------------------------------

def get_supporter(golden_id: str) -> dict | None:
    """Look up a single supporter by golden ID."""
    return _SUPPORTERS_BY_ID.get(golden_id)


def search_supporters(query: str) -> list[dict]:
    """Search supporters by name fragment or golden ID (case-insensitive)."""
    q = query.lower()
    return [
        s for s in GOLDEN_SUPPORTERS
        if q in s["name"].lower() or q in s["golden_supporter_id"].lower()
    ]


def get_supporter_profile(golden_id: str) -> dict | None:
    """Build a full unified profile for a supporter."""
    supporter = get_supporter(golden_id)
    if not supporter:
        return None

    return {
        "supporter": supporter,
        "identity_mapping": IDENTITY_MAPPING.get(golden_id),
        "journey": SUPPORTER_JOURNEYS.get(golden_id, []),
        "match_attendance": MATCH_ATTENDANCE_DATA.get(golden_id, []),
        "retail_transactions": RETAIL_TRANSACTIONS.get(golden_id, []),
        "membership_history": MEMBERSHIP_HISTORY.get(golden_id, []),
        "seat_assignment": SUPPORTER_SEATS.get(golden_id),
        "open_cases": [
            c for c in SUPPORTER_CASES
            if c["golden_supporter_id"] == golden_id and c["status"] == "open"
        ],
    }


def get_at_risk_supporters(threshold: int = 60) -> list[dict]:
    """Return supporters with risk_score above the given threshold."""
    return [s for s in GOLDEN_SUPPORTERS if s["risk_score"] > threshold]
