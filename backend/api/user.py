from dataclasses import dataclass
from typing import Optional


@dataclass
class AuthUser:
    """Simple authenticated user attached to request by SupabaseAuthentication."""
    id: str
    email: Optional[str] = None
    role: str = "fan"
    full_name: str = ""

    @property
    def is_authenticated(self) -> bool:
        return True
