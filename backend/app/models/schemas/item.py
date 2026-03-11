from pydantic import BaseModel, Field
from typing import Optional


class ItemCreateSchema(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    sku: str = Field(..., min_length=1, max_length=50)
    category: str
    quantity: int = Field(..., ge=0)
    location_id: str
    unit_price: float = Field(..., gt=0)
    reorder_level: int = Field(10, ge=0)


class ItemUpdateSchema(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    category: Optional[str] = None
    quantity: Optional[int] = Field(None, ge=0)
    location_id: Optional[str] = None
    unit_price: Optional[float] = Field(None, gt=0)
    reorder_level: Optional[int] = Field(None, ge=0)
    version: int


class ItemListParams(BaseModel):
    page: int = Field(1, ge=1)
    limit: int = Field(10, ge=1, le=100)
    location_id: Optional[str] = None
    category: Optional[str] = None
    low_stock: Optional[bool] = None
    search: Optional[str] = None
