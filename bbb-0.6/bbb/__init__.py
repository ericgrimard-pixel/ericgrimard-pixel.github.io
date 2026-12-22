"""Black Box Buster — a read-only, content-blind observer of AI agents.

    sidecar  reads (how much, when), never writes, never sees content
    core     Fortran: positions, zones, E8 walk, witnesses, shadows
    floor    NUCLEUS v2.1 bridge, hashed Class 2 cohorts, 8-octant concentration
    popper   FIX inside the fence for the client's AI, FLAG for the human
    packet   the thin line: signed, boundary-locked
"""
__version__ = "0.6.0"

from . import core, floor, packet, popper, sidecar  # noqa: F401
