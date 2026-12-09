from __future__ import annotations

from contextlib import asynccontextmanager
from typing import Any, AsyncGenerator

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger("mend_x.main")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info("MEND - X starting", environment=settings.ENVIRONMENT)

    if settings.ENVIRONMENT.lower() == "production" and "dev-secret" in (settings.JWT_SECRET_KEY or ""):
        logger.warning(
            "security.default_jwt_secret_in_production",
            hint="Set a strong 32+ char JWT_SECRET_KEY in production environment variables.",
        )

    if settings.ENVIRONMENT == "development":
        from app.db.base import Base
        from app.db.session import engine
        import app.models  # noqa: F401 — ensure all models are registered

        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables ensured (dev mode)")

    if settings.APEX_PRELOAD:
        import asyncio
        from app.services.ai.apex_vision import get_apex_vision_service

        async def _bg_preload() -> None:
            try:
                await get_apex_vision_service().preload()
            except Exception as exc:
                logger.warning("APEX background preload failed (continuing without APEX)", error=str(exc))

        asyncio.create_task(_bg_preload())

    yield

    logger.info("MEND - X shutting down")


def create_app() -> FastAPI:
    app = FastAPI(
        title="MEND - X",
        description="From Failure to Function — Industrial RAG & Intelligent Machine Troubleshooting System",
        version="3.0.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # Normalize double slashes in paths (e.g., //api/v1/... -> /api/v1/...)
    @app.middleware("http")
    async def normalize_path_middleware(request: Request, call_next):
        if request.scope.get("path", "").startswith("//"):
            import re
            request.scope["path"] = re.sub(r"^/+", "/", request.scope["path"])
        return await call_next(request)

    cors_regex = (
        r"https?://.*"
        if settings.ENVIRONMENT.lower() == "development"
        else (settings.CORS_ORIGIN_REGEX.strip() or None)
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_origin_regex=cors_regex,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    from app.core.middleware import ObservabilityMiddleware
    app.add_middleware(ObservabilityMiddleware)

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.error("Unhandled exception", path=str(request.url), error=str(exc), exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"success": False, "error": "Internal server error", "detail": None},
        )

    from fastapi import HTTPException

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "error": exc.detail, "detail": None},
            headers=getattr(exc, "headers", None),
        )

    _register_routers(app)
    return app


def _register_routers(app: FastAPI) -> None:
    from app.api.routes.health import router as health_router
    from app.api.routes.auth import router as auth_router
    from app.api.routes.machines import router as machines_router
    from app.api.routes.manuals import router as manuals_router
    from app.api.routes.query import router as query_router
    from app.api.routes.conversation import router as conversation_router
    from app.api.routes.models import router as models_router
    from app.api.routes.system import router as system_router
    from app.api.routes.apex import router as apex_router

    app.include_router(health_router, prefix="/api/v1")
    app.include_router(auth_router, prefix="/api/v1")
    app.include_router(machines_router, prefix="/api/v1")
    app.include_router(manuals_router, prefix="/api/v1")
    app.include_router(query_router, prefix="/api/v1")
    app.include_router(conversation_router, prefix="/api/v1")
    app.include_router(models_router, prefix="/api/v1")
    app.include_router(system_router, prefix="/api/v1")
    app.include_router(apex_router, prefix="/api/v1")


app = create_app()
