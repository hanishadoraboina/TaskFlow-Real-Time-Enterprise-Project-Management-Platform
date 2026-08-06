import unittest
import json
from app import create_app
from database import db
from models.user import User
from models.workspace import Workspace
from models.board import Board
from models.list import List
from models.task import Task

class TrelloTestCase(unittest.TestCase):
    def setUp(self):
        # Create app configured for testing using TestingConfig
        from config import TestingConfig
        self.app = create_app(TestingConfig)
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()
        
        # Build all database tables in memory
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def _get_auth_headers(self, email="user@test.com", name="Test User", password="password123"):
        # Register user
        reg_payload = {"name": name, "full_name": name, "email": email, "password": password}
        self.client.post("/api/auth/register", json=reg_payload)
        
        # Login user
        login_payload = {"email": email, "password": password}
        res = self.client.post("/api/auth/login", json=login_payload)
        data = json.loads(res.data)
        token = data["data"]["token"]
        return {"Authorization": f"Bearer {token}"}

    def test_authentication(self):
        # 1. Register User
        reg_payload = {
            "name": "Jane Doe",
            "full_name": "Jane Doe",
            "email": "jane@test.com",
            "password": "securepassword"
        }
        res_reg = self.client.post("/api/auth/register", json=reg_payload)
        self.assertEqual(res_reg.status_code, 201)
        data_reg = json.loads(res_reg.data)
        self.assertTrue(data_reg["success"])

        # 2. Login User
        login_payload = {
            "email": "jane@test.com",
            "password": "securepassword"
        }
        res_login = self.client.post("/api/auth/login", json=login_payload)
        self.assertEqual(res_login.status_code, 200)
        data_login = json.loads(res_login.data)
        self.assertTrue("token" in data_login["data"])

    def test_workspace_crud(self):
        headers = self._get_auth_headers()
        
        # 1. Create Workspace
        ws_payload = {"name": "Sprint Planning", "description": "Weekly sprints"}
        res_create = self.client.post("/api/workspaces/", json=ws_payload, headers=headers)
        self.assertEqual(res_create.status_code, 201)
        ws_data = json.loads(res_create.data)["data"]
        ws_id = ws_data["id"]

        # 2. Get Workspace list
        res_get = self.client.get("/api/workspaces/", headers=headers)
        self.assertEqual(res_get.status_code, 200)
        self.assertTrue(len(json.loads(res_get.data)["data"]) >= 1)

        # 3. Update Workspace
        up_payload = {"name": " Sprint Planning Updated"}
        res_up = self.client.put(f"/api/workspaces/{ws_id}", json=up_payload, headers=headers)
        self.assertEqual(res_up.status_code, 200)
        
        # 4. Delete Workspace
        res_del = self.client.delete(f"/api/workspaces/{ws_id}", headers=headers)
        self.assertEqual(res_del.status_code, 200)

    def test_board_crud(self):
        headers = self._get_auth_headers()
        
        # Create Workspace
        ws_res = self.client.post("/api/workspaces/", json={"name": "WS1"}, headers=headers)
        ws_id = json.loads(ws_res.data)["data"]["id"]

        # 1. Create Board
        board_payload = {"workspace_id": ws_id, "title": "Dev Board", "background_color": "bg-blue-600"}
        res_board = self.client.post("/api/boards/", json=board_payload, headers=headers)
        self.assertEqual(res_board.status_code, 201)
        board_data = json.loads(res_board.data)["data"]
        board_id = board_data["id"]

        # 2. Get Board Details
        res_get = self.client.get(f"/api/boards/{board_id}", headers=headers)
        self.assertEqual(res_get.status_code, 200)
        self.assertEqual(json.loads(res_get.data)["data"]["title"], "Dev Board")

    def test_list_crud_and_validation(self):
        headers = self._get_auth_headers()
        
        # Setup Workspace & Board
        ws_res = self.client.post("/api/workspaces/", json={"name": "WS1"}, headers=headers)
        ws_id = json.loads(ws_res.data)["data"]["id"]
        board_res = self.client.post("/api/boards/", json={"workspace_id": ws_id, "title": "B1"}, headers=headers)
        board_id = json.loads(board_res.data)["data"]["id"]

        # 1. Create List Column
        list_payload = {"board_id": board_id, "title": "To Do"}
        res_list = self.client.post("/api/lists/", json=list_payload, headers=headers)
        self.assertEqual(res_list.status_code, 201)
        list_id = json.loads(res_list.data)["data"]["id"]

        # 2. Uniqueness Validation: Create Duplicate List Name
        res_dup = self.client.post("/api/lists/", json={"board_id": board_id, "title": "To Do"}, headers=headers)
        self.assertEqual(res_dup.status_code, 400) # Duplicate names forbidden

    def test_task_operations_and_dnd(self):
        headers = self._get_auth_headers()
        
        # Setup Workspace, Board & List
        ws_res = self.client.post("/api/workspaces/", json={"name": "WS1"}, headers=headers)
        ws_id = json.loads(ws_res.data)["data"]["id"]
        board_res = self.client.post("/api/boards/", json={"workspace_id": ws_id, "title": "B1"}, headers=headers)
        board_id = json.loads(board_res.data)["data"]["id"]
        list_res = self.client.post("/api/lists/", json={"board_id": board_id, "title": "Sprint 1"}, headers=headers)
        list_id = json.loads(list_res.data)["data"]["id"]

        # 1. Create Card
        task_payload = {"listId": list_id, "title": "Deploy API", "priority": "High"}
        res_task = self.client.post("/api/tasks/", json=task_payload, headers=headers)
        self.assertEqual(res_task.status_code, 201)
        task_id = json.loads(res_task.data)["data"]["id"]

        # 2. DnD Card Move status
        move_payload = {"listId": list_id, "index": 0}
        res_move = self.client.patch(f"/api/tasks/{task_id}/status/", json=move_payload, headers=headers)
        self.assertEqual(res_move.status_code, 200)

    def test_permissions_access_control(self):
        # Create User A and User B
        headers_a = self._get_auth_headers(email="usera@test.com")
        headers_b = self._get_auth_headers(email="userb@test.com")

        # User A creates a workspace
        ws_res = self.client.post("/api/workspaces/", json={"name": "Workspace A"}, headers=headers_a)
        ws_id = json.loads(ws_res.data)["data"]["id"]

        # User B attempts to delete User A's workspace
        res_del = self.client.delete(f"/api/workspaces/{ws_id}", headers=headers_b)
        self.assertEqual(res_del.status_code, 403) # Forbidden access

if __name__ == '__main__':
    unittest.main()
