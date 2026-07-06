from fastapi import APIRouter
from app.api.v1.routers import (
    auth, devices, dashboard, ipam, vlans, interfaces,
    racks, cables, firmware, topology, configs, meta,
)

api_router = APIRouter()
for router in (
    auth.router, devices.router, dashboard.router,
    ipam.router, vlans.router, interfaces.router,
    racks.router, cables.router, firmware.router, topology.router, configs.router, meta.router,
):
    api_router.include_router(router)
