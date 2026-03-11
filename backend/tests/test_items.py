import pytest


@pytest.mark.asyncio
class TestCreateItem:
    async def test_admin_can_create_item(self, client, admin_headers, sample_item):
        response = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        assert response.status_code == 201
        data = response.json()
        assert data["success"] is True
        assert data["data"]["name"] == sample_item["name"]
        assert data["data"]["sku"] == sample_item["sku"]
        assert data["data"]["status"] == "available"
        assert data["data"]["version"] == 1

    async def test_manager_can_create_item(self, client, manager_headers, sample_item):
        sample_item["sku"] = "TST-MED-MGR"
        response = await client.post("/api/v1/items", json=sample_item, headers=manager_headers)
        assert response.status_code == 201

    async def test_staff_cannot_create_item(self, client, staff_headers, sample_item):
        response = await client.post("/api/v1/items", json=sample_item, headers=staff_headers)
        assert response.status_code == 403

    async def test_duplicate_sku_rejected(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-DUP-SKU"
        await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        response = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        assert response.status_code == 409

    async def test_auto_status_out_of_stock(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-OOS-001"
        sample_item["quantity"] = 0
        response = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        assert response.status_code == 201
        assert response.json()["data"]["status"] == "out_of_stock"

    async def test_auto_status_low_stock(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-LOW-001"
        sample_item["quantity"] = 5
        sample_item["reorder_level"] = 10
        response = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        assert response.status_code == 201
        assert response.json()["data"]["status"] == "low_stock"

    async def test_unauthenticated_request_rejected(self, client, sample_item):
        response = await client.post("/api/v1/items", json=sample_item)
        assert response.status_code in [403, 422]


@pytest.mark.asyncio
class TestGetItems:
    async def test_get_items_list(self, client, admin_headers):
        response = await client.get("/api/v1/items", headers=admin_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "pagination" in data

    async def test_get_items_with_pagination(self, client, admin_headers):
        response = await client.get("/api/v1/items?page=1&limit=5", headers=admin_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["pagination"]["limit"] == 5

    async def test_staff_can_view_items(self, client, staff_headers):
        response = await client.get("/api/v1/items", headers=staff_headers)
        assert response.status_code == 200

    async def test_filter_by_category(self, client, admin_headers):
        response = await client.get("/api/v1/items?category=medicines", headers=admin_headers)
        assert response.status_code == 200

    async def test_filter_low_stock(self, client, admin_headers):
        response = await client.get("/api/v1/items?low_stock=true", headers=admin_headers)
        assert response.status_code == 200

    async def test_search_items(self, client, admin_headers):
        response = await client.get("/api/v1/items?search=medicine", headers=admin_headers)
        assert response.status_code == 200


@pytest.mark.asyncio
class TestGetItem:
    async def test_get_item_by_id(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-GET-001"
        create_resp = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        item_id = create_resp.json()["data"]["id"]

        response = await client.get(f"/api/v1/items/{item_id}", headers=admin_headers)
        assert response.status_code == 200
        assert response.json()["data"]["id"] == item_id

    async def test_get_nonexistent_item(self, client, admin_headers):
        fake_id = "000000000000000000000000"
        response = await client.get(f"/api/v1/items/{fake_id}", headers=admin_headers)
        assert response.status_code == 404


@pytest.mark.asyncio
class TestUpdateItem:
    async def test_update_item_quantity(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-UPD-001"
        create_resp = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        item_data = create_resp.json()["data"]
        item_id = item_data["id"]

        response = await client.put(
            f"/api/v1/items/{item_id}",
            json={"quantity": 100, "version": item_data["version"]},
            headers=admin_headers,
        )
        assert response.status_code == 200
        assert response.json()["data"]["quantity"] == 100

    async def test_update_recalculates_status(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-UPD-002"
        create_resp = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        item_data = create_resp.json()["data"]
        item_id = item_data["id"]

        response = await client.put(
            f"/api/v1/items/{item_id}",
            json={"quantity": 0, "version": item_data["version"]},
            headers=admin_headers,
        )
        assert response.json()["data"]["status"] == "out_of_stock"

    async def test_staff_cannot_update_item(self, client, admin_headers, staff_headers, sample_item):
        sample_item["sku"] = "TST-UPD-003"
        create_resp = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        item_data = create_resp.json()["data"]
        item_id = item_data["id"]

        response = await client.put(
            f"/api/v1/items/{item_id}",
            json={"quantity": 100, "version": item_data["version"]},
            headers=staff_headers,
        )
        assert response.status_code == 403

    async def test_version_conflict_rejected(self, client, admin_headers, sample_item):
        sample_item["sku"] = "TST-UPD-004"
        create_resp = await client.post("/api/v1/items", json=sample_item, headers=admin_headers)
        item_data = create_resp.json()["data"]
        item_id = item_data["id"]

        # First update succeeds
        await client.put(
            f"/api/v1/items/{item_id}",
            json={"quantity": 80, "version": item_data["version"]},
            headers=admin_headers,
        )

        # Second update with stale version fails
        response = await client.put(
            f"/api/v1/items/{item_id}",
            json={"quantity": 90, "version": item_data["version"]},
            headers=admin_headers,
        )
        assert response.status_code == 409


@pytest.mark.asyncio
class TestStubEndpoints:
    async def test_transfer_stock_returns_501(self, client, admin_headers):
        response = await client.post("/api/v1/items/transfer", headers=admin_headers)
        assert response.status_code == 501

    async def test_low_stock_alerts_returns_501(self, client, admin_headers):
        response = await client.get("/api/v1/items/alerts/low-stock", headers=admin_headers)
        assert response.status_code == 501
