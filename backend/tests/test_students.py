# Student tests
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_get_students():
    response = client.get("/api/v1/students/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_create_student():
    student_data = {
        "name": "Test Student",
        "email": "test@example.com",
        "phone": "1234567890"
    }
    response = client.post("/api/v1/students/", json=student_data)
    # TODO: Implement proper test assertions
    pass
