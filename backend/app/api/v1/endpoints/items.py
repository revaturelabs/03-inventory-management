from typing import Optional
from fastapi import APIRouter, Depends, Query
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.database import get_db
from app.controllers.item_controller import ItemController
from app.models.schemas.item import ItemCreateSchema, ItemUpdateSchema, ItemListParams
from app.utils.auth import get_current_user
from app.exceptions import ForbiddenException
from app.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/items", tags=["Items"])


# --- STUB ENDPOINTS (UC-03, UC-04) — must be defined before /{item_id} ---


@router.post("/transfer")
async def transfer_stock(current_user: dict = Depends(get_current_user)):
    return JSONResponse(
        status_code=501,
        content={
            "success": False,
            "error_code": "NOT_IMPLEMENTED",
            "message": "Transfer Stock Between Locations is not implemented yet",
        },
    )


@router.get("/alerts/low-stock")
async def low_stock_alerts(current_user: dict = Depends(get_current_user)):
    return JSONResponse(
        status_code=501,
        content={
            "success": False,
            "error_code": "NOT_IMPLEMENTED",
            "message": "Low Stock Alerts is not implemented yet",
        },
    )


# --- CRUD ENDPOINTS ---


@router.post("", status_code=201)
async def create_item(
    schema: ItemCreateSchema,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    if current_user["role"] not in ["admin", "store_manager"]:
        raise ForbiddenException("create items")
    controller = ItemController(db)
    return await controller.create_item(schema, current_user)


@router.get("")
async def list_items(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    location_id: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    low_stock: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    params = ItemListParams(
        page=page,
        limit=limit,
        location_id=location_id,
        category=category,
        low_stock=low_stock,
        search=search,
    )
    controller = ItemController(db)
    return await controller.list_items(params)


@router.get("/{item_id}")
async def get_item(
    item_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    controller = ItemController(db)
    return await controller.get_item(item_id)


@router.put("/{item_id}")
async def update_item(
    item_id: str,
    schema: ItemUpdateSchema,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    if current_user["role"] not in ["admin", "store_manager"]:
        raise ForbiddenException("update items")
    controller = ItemController(db)
    return await controller.update_item(item_id, schema)
