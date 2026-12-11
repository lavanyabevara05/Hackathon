"""Role-based access control middleware."""

from __future__ import annotations

from typing import Any, Callable, Dict

from fastapi import Depends, HTTPException, status

from .auth_middleware import get_current_user


def require_roles(*allowed_roles: str) -> Callable:
    async def _role_checker(current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        role = current_user.get("role")
        if role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role: {', '.join(allowed_roles)}.",
            )
        return current_user

    return _role_checker


require_admin = require_roles("admin")
require_volunteer_or_admin = require_roles("volunteer", "admin")
