import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from app.main import app
from app.database import get_db
from app.utils.auth import create_access_token, hash_password
from app.utils.date_utils import utc_now
from app.config import settings


TEST_DB_NAME = settings.mongo_db_name + "_test"


@pytest_asyncio.fixture
async def test_db():
    client = AsyncIOMotorClient(settings.mongo_uri)
    db = client[TEST_DB_NAME]
    yield db
    await client.drop_database(TEST_DB_NAME)
    client.close()


@pytest_asyncio.fixture(autouse=True)
async def override_db(test_db):
    async def _get_test_db():
        return test_db

    app.dependency_overrides[get_db] = _get_test_db
    yield
    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest_asyncio.fixture
async def admin_user(test_db):
    now = utc_now()
    user = {
        "name": "Test Admin",
        "email": "testadmin@inventory.com",
        "password": hash_password("admin123"),
        "role": "admin",
        "created_at": now,
        "updated_at": now,
    }
    result = await test_db.users.insert_one(user)
    user["_id"] = result.inserted_id
    yield user
    await test_db.users.delete_one({"_id": result.inserted_id})


@pytest_asyncio.fixture
async def manager_user(test_db):
    now = utc_now()
    user = {
        "name": "Test Manager",
        "email": "testmanager@inventory.com",
        "password": hash_password("manager123"),
        "role": "store_manager",
        "created_at": now,
        "updated_at": now,
    }
    result = await test_db.users.insert_one(user)
    user["_id"] = result.inserted_id
    yield user
    await test_db.users.delete_one({"_id": result.inserted_id})


@pytest_asyncio.fixture
async def staff_user(test_db):
    now = utc_now()
    user = {
        "name": "Test Staff",
        "email": "teststaff@inventory.com",
        "password": hash_password("staff123"),
        "role": "staff",
        "created_at": now,
        "updated_at": now,
    }
    result = await test_db.users.insert_one(user)
    user["_id"] = result.inserted_id
    yield user
    await test_db.users.delete_one({"_id": result.inserted_id})


@pytest.fixture
def admin_headers(admin_user):
    token = create_access_token(
        data={"sub": str(admin_user["_id"]), "email": admin_user["email"], "role": "admin"}
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def manager_headers(manager_user):
    token = create_access_token(
        data={"sub": str(manager_user["_id"]), "email": manager_user["email"], "role": "store_manager"}
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def staff_headers(staff_user):
    token = create_access_token(
        data={"sub": str(staff_user["_id"]), "email": staff_user["email"], "role": "staff"}
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def sample_item():
    return {
        "name": "Test Medicine 100mg",
        "sku": "TST-MED-100",
        "category": "medicines",
        "quantity": 50,
        "location_id": "LOC-001",
        "unit_price": 10.99,
        "reorder_level": 10,
    }


@pytest_asyncio.fixture(autouse=True)
async def cleanup_items(test_db):
    yield
    await test_db.items.delete_many({"sku": {"$regex": "^TST-"}})
