"""Supporter Intelligence Platform - API endpoints.

Exposes unified supporter data for the CTO demo. Dual-mode case
persistence: writes to Lakebase (via fan_ops_db) when available,
falls back to an in-memory list for offline demos.
"""
from __future__ import annotations

import datetime
import logging
import uuid
from typing import Optional, List

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from server.data.supporter_data import (
    ENGAGEMENT_OPPORTUNITIES,
    EXECUTIVE_KPIS,
    FIXTURE_DATA,
    GOLDEN_SUPPORTERS,
    MATCH_ATTENDANCE_DATA,
    RETAIL_TRANSACTIONS,
    STADIUM_SECTIONS,
    SUPPORTER_CASES,
    SUPPORTER_JOURNEYS,
    SUPPORTER_SEATS,
    TICKET_UTILISATION_CHART,
    get_at_risk_supporters,
    get_supporter_profile,
    search_supporters,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/supporter", tags=["supporter-intelligence"])

# ---------------------------------------------------------------------------
# In-memory case store (fallback when Lakebase is unavailable)
# ---------------------------------------------------------------------------
_inmemory_cases: list[dict] = list(SUPPORTER_CASES)  # seed with demo cases
_lakebase_available: bool | None = None  # None = not yet checked


def _check_lakebase() -> bool:
    """Probe Lakebase connectivity once and cache the result."""
    global _lakebase_available
    if _lakebase_available is not None:
        return _lakebase_available
    try:
        from server.data.fan_ops_db import get_connection
        with get_connection() as conn:
            if hasattr(conn, "cursor"):
                cur = conn.cursor()
                cur.execute("SELECT 1")
                cur.close()
            else:
                conn.execute("SELECT 1")
        _lakebase_available = True
        logger.info("Lakebase connection verified for supporter cases")
    except Exception as e:
        _lakebase_available = False
        logger.info("Lakebase unavailable, using in-memory case store: %s", e)
    return _lakebase_available


def _ensure_lakebase_table():
    """Create the supporter cases table in Lakebase if it doesn't exist."""
    try:
        from server.data.fan_ops_db import execute_write
        execute_write("""
            CREATE TABLE IF NOT EXISTS operations_supporter_cases (
                case_id TEXT PRIMARY KEY,
                golden_supporter_id TEXT NOT NULL,
                case_type TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open',
                priority TEXT NOT NULL DEFAULT 'medium',
                assigned_team TEXT,
                summary TEXT,
                notes TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
    except Exception as e:
        logger.warning("Could not create operations_supporter_cases table: %s", e)


# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class CaseCreate(BaseModel):
    golden_supporter_id: str
    case_type: str
    priority: str = "medium"
    assigned_team: str = "General Support"
    summary: str = ""
    notes: str = ""


class CaseResponse(BaseModel):
    case_id: str
    golden_supporter_id: str
    case_type: str
    status: str
    priority: str
    assigned_team: str
    summary: str
    notes: str
    created_at: str
    updated_at: str


# ---------------------------------------------------------------------------
# 1. Executive KPIs
# ---------------------------------------------------------------------------

@router.get("/executive-kpis")
async def executive_kpis():
    """Platform-wide executive KPIs for the supporter intelligence dashboard."""
    return EXECUTIVE_KPIS


# ---------------------------------------------------------------------------
# 2. Ticket utilisation chart
# ---------------------------------------------------------------------------

@router.get("/utilisation-chart")
async def utilisation_chart():
    """12-month ticket utilisation trend data for sparkline visualisation."""
    return TICKET_UTILISATION_CHART


# ---------------------------------------------------------------------------
# 3. Golden record (full profile)
# ---------------------------------------------------------------------------

@router.get("/golden-record/{golden_id}")
async def golden_record(golden_id: str):
    """Full unified supporter profile: identity mapping, journey, attendance,
    retail transactions, membership history, and stadium seat assignment."""
    profile = get_supporter_profile(golden_id)
    if not profile:
        raise HTTPException(status_code=404, detail=f"Supporter {golden_id} not found")
    return profile


# ---------------------------------------------------------------------------
# 4. Search supporters
# ---------------------------------------------------------------------------

@router.get("/all")
async def all_supporters():
    """Return all golden supporters for the Supporter Hub."""
    return {"count": len(GOLDEN_SUPPORTERS), "supporters": GOLDEN_SUPPORTERS}


@router.get("/search")
async def search(q: str = Query(..., min_length=1, description="Name or Golden ID fragment")):
    """Search supporters by name or golden supporter ID (case-insensitive)."""
    results = search_supporters(q)
    return {"query": q, "count": len(results), "results": results}


# ---------------------------------------------------------------------------
# 5. List all cases
# ---------------------------------------------------------------------------

@router.get("/cases")
async def list_cases(status: Optional[str] = Query(None, description="Filter by status: open, resolved")):
    """List all supporter service cases, optionally filtered by status."""
    if _check_lakebase():
        try:
            from server.data.fan_ops_db import execute_query
            _ensure_lakebase_table()
            if status:
                rows = execute_query(
                    "SELECT * FROM operations_supporter_cases WHERE status = ? ORDER BY created_at DESC",
                    (status,),
                )
            else:
                rows = execute_query(
                    "SELECT * FROM operations_supporter_cases ORDER BY created_at DESC"
                )
            if rows:
                return {"source": "lakebase", "count": len(rows), "cases": rows}
        except Exception as e:
            logger.warning("Lakebase case query failed, falling back: %s", e)

    cases = _inmemory_cases
    if status:
        cases = [c for c in cases if c["status"] == status]
    return {"source": "in_memory", "count": len(cases), "cases": cases}


# ---------------------------------------------------------------------------
# 6. Cases for a specific supporter
# ---------------------------------------------------------------------------

@router.get("/cases/{golden_id}")
async def supporter_cases(golden_id: str):
    """Service cases for a specific supporter."""
    if _check_lakebase():
        try:
            from server.data.fan_ops_db import execute_query
            _ensure_lakebase_table()
            rows = execute_query(
                "SELECT * FROM operations_supporter_cases WHERE golden_supporter_id = ? ORDER BY created_at DESC",
                (golden_id,),
            )
            if rows is not None:
                return {"source": "lakebase", "golden_supporter_id": golden_id, "count": len(rows), "cases": rows}
        except Exception as e:
            logger.warning("Lakebase supporter case query failed: %s", e)

    cases = [c for c in _inmemory_cases if c["golden_supporter_id"] == golden_id]
    return {"source": "in_memory", "golden_supporter_id": golden_id, "count": len(cases), "cases": cases}


# ---------------------------------------------------------------------------
# 7. Create a new case
# ---------------------------------------------------------------------------

@router.post("/cases", response_model=CaseResponse, status_code=201)
async def create_case(body: CaseCreate):
    """Create a new supporter service case. Persists to Lakebase when
    available, otherwise stores in the in-memory list."""
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    case_id = f"CASE-{datetime.datetime.now(datetime.timezone.utc).strftime('%Y')}-{uuid.uuid4().hex[:5].upper()}"

    new_case = {
        "case_id": case_id,
        "golden_supporter_id": body.golden_supporter_id,
        "case_type": body.case_type,
        "status": "open",
        "priority": body.priority,
        "assigned_team": body.assigned_team,
        "summary": body.summary,
        "notes": body.notes,
        "created_at": now,
        "updated_at": now,
    }

    if _check_lakebase():
        try:
            from server.data.fan_ops_db import execute_write
            _ensure_lakebase_table()
            execute_write(
                """INSERT INTO operations_supporter_cases
                   (case_id, golden_supporter_id, case_type, status, priority,
                    assigned_team, summary, notes, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    new_case["case_id"],
                    new_case["golden_supporter_id"],
                    new_case["case_type"],
                    new_case["status"],
                    new_case["priority"],
                    new_case["assigned_team"],
                    new_case["summary"],
                    new_case["notes"],
                    new_case["created_at"],
                    new_case["updated_at"],
                ),
            )
            logger.info("Case %s persisted to Lakebase", case_id)
        except Exception as e:
            logger.warning("Lakebase insert failed, storing in memory: %s", e)
            _inmemory_cases.insert(0, new_case)
    else:
        _inmemory_cases.insert(0, new_case)

    return CaseResponse(**new_case)


# ---------------------------------------------------------------------------
# 8. Engagement opportunities
# ---------------------------------------------------------------------------

@router.get("/engagement-opportunities")
async def engagement_opportunities():
    """Actionable engagement opportunities with featured supporter recommendations."""
    return ENGAGEMENT_OPPORTUNITIES


# ---------------------------------------------------------------------------
# 9. Fixtures
# ---------------------------------------------------------------------------

@router.get("/fixtures")
async def fixtures():
    """Current season home fixtures with attendance and utilisation data."""
    return FIXTURE_DATA


# ---------------------------------------------------------------------------
# 10. Stadium sections
# ---------------------------------------------------------------------------

@router.get("/stadium-sections")
async def stadium_sections():
    """Emirates Stadium section-level capacity and utilisation data."""
    return {"sections": STADIUM_SECTIONS, "supporter_seats": SUPPORTER_SEATS}


# ---------------------------------------------------------------------------
# 11. At-risk supporters
# ---------------------------------------------------------------------------

@router.get("/at-risk")
async def at_risk(threshold: int = Query(60, description="Risk score threshold (1-100)")):
    """Supporters with risk_score above the given threshold."""
    results = get_at_risk_supporters(threshold)
    return {"threshold": threshold, "count": len(results), "supporters": results}


# ---------------------------------------------------------------------------
# 12. Lakebase status
# ---------------------------------------------------------------------------

@router.get("/lakebase-status")
async def lakebase_status():
    """Check whether the Lakebase (PostgreSQL) backend is available for
    case persistence."""
    available = _check_lakebase()
    return {
        "lakebase_available": available,
        "case_persistence_mode": "lakebase" if available else "in_memory",
        "total_inmemory_cases": len(_inmemory_cases),
        "checked_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
    }
