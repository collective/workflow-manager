"""@workflows, @workflow-assign, @update-security and @sanity-check."""

from .conftest import SOURCE_WORKFLOW
from .conftest import WORKFLOW_ID

import pytest


class TestGetWorkflows:
    def test_list(self, manager_request):
        response = manager_request.get("/@workflows")
        assert response.status_code == 200
        ids = [wf["id"] for wf in response.json()["workflows"]]
        assert SOURCE_WORKFLOW in ids

    @pytest.mark.parametrize(
        "key",
        [
            "id",
            "title",
            "description",
            "initial_state",
            "states",
            "transitions",
            "assigned_types",
            "context_data",
        ],
    )
    def test_one_has_key(self, manager_request, key: str):
        response = manager_request.get(f"/@workflows/{SOURCE_WORKFLOW}")
        assert response.status_code == 200
        assert key in response.json()

    def test_one_states_and_transitions(self, manager_request):
        data = manager_request.get(f"/@workflows/{SOURCE_WORKFLOW}").json()
        assert data["initial_state"] == "private"
        assert {s["id"] for s in data["states"]} == {"private", "pending", "published"}
        assert "publish" in {t["id"] for t in data["transitions"]}

    def test_unknown(self, manager_request):
        response = manager_request.get("/@workflows/no_such_workflow")
        assert response.status_code == 404


class TestAddWorkflow:
    def test_clone(self, manager_request, workflow_id):
        data = manager_request.get(f"/@workflows/{workflow_id}").json()
        assert data["title"] == "Test Workflow"
        assert {s["id"] for s in data["states"]} == {"private", "pending", "published"}

    @pytest.mark.parametrize(
        "body",
        [
            {},
            {"workflow-name": "Only a name"},
            {"clone-from-workflow": SOURCE_WORKFLOW},
        ],
    )
    def test_missing_fields(self, manager_request, body: dict):
        response = manager_request.post("/@workflows", json=body)
        assert response.status_code == 400

    def test_unknown_source(self, manager_request):
        response = manager_request.post(
            "/@workflows",
            json={"workflow-name": "Orphan", "clone-from-workflow": "no_such_workflow"},
        )
        assert response.status_code == 404

    def test_existing_id(self, manager_request, workflow_id):
        response = manager_request.post(
            "/@workflows",
            json={
                "workflow-name": "Test Workflow",
                "clone-from-workflow": SOURCE_WORKFLOW,
            },
        )
        assert response.status_code == 409


class TestUpdateWorkflow:
    def test_title_and_description(self, manager_request, workflow_id):
        response = manager_request.patch(
            f"/@workflows/{workflow_id}",
            json={"title": "Renamed", "description": "A description"},
        )
        assert response.status_code == 200
        data = manager_request.get(f"/@workflows/{workflow_id}").json()
        assert data["title"] == "Renamed"
        assert data["description"] == "A description"

    def test_unknown(self, manager_request):
        response = manager_request.patch("/@workflows/no_such_workflow", json={})
        assert response.status_code == 404


class TestDeleteWorkflow:
    def test_delete(self, manager_request, workflow_id):
        response = manager_request.delete(f"/@workflows/{workflow_id}")
        assert response.status_code == 204
        assert manager_request.get(f"/@workflows/{workflow_id}").status_code == 404

    def test_assigned(self, manager_request, workflow_id):
        manager_request.post(
            f"/@workflow-assign/{workflow_id}", json={"type_id": "Document"}
        )
        response = manager_request.delete(f"/@workflows/{workflow_id}")
        assert response.status_code == 400
        assert "Document" in response.json()["error"]

    def test_unknown(self, manager_request):
        response = manager_request.delete("/@workflows/no_such_workflow")
        assert response.status_code == 404


class TestAssignWorkflow:
    def test_assign(self, manager_request, workflow_id, portal_workflow):
        response = manager_request.post(
            f"/@workflow-assign/{workflow_id}", json={"type_id": "Document"}
        )
        assert response.status_code == 200
        assert response.json()["type"] == "Document"
        assert portal_workflow().getChainForPortalType("Document") == (workflow_id,)
        data = manager_request.get(f"/@workflows/{workflow_id}").json()
        assert data["assigned_types"] == ["Document"]

    def test_missing_type(self, manager_request, workflow_id):
        response = manager_request.post(f"/@workflow-assign/{workflow_id}", json={})
        assert response.status_code == 400

    def test_unknown(self, manager_request):
        response = manager_request.post(
            "/@workflow-assign/no_such_workflow", json={"type_id": "Document"}
        )
        assert response.status_code == 404


class TestUpdateSecurity:
    def test_update(self, manager_request, workflow_id):
        response = manager_request.post(f"/@update-security/{workflow_id}", json={})
        assert response.status_code == 200
        assert response.json()["status"] == "success"

    def test_unknown(self, manager_request):
        response = manager_request.post("/@update-security/no_such_workflow", json={})
        assert response.status_code == 404


class TestSanityCheck:
    def test_valid(self, manager_request, workflow_id):
        data = manager_request.get(f"/@sanity-check/{workflow_id}").json()
        assert data["status"] == "success"
        assert data["errors"] == {
            "state_errors": [],
            "transition_errors": [],
            "initial_state_error": False,
        }

    def test_unreachable_state(self, manager_request, workflow_id):
        manager_request.post(f"/@states/{workflow_id}", json={"title": "Island"})
        data = manager_request.get(f"/@sanity-check/{workflow_id}").json()
        assert data["status"] == "error"
        assert [e["id"] for e in data["errors"]["state_errors"]] == ["island"]

    def test_unused_transition(self, manager_request, workflow_id):
        manager_request.post(
            f"/@transitions/{workflow_id}/archive",
            json={"title": "Archive", "new_state_id": "private"},
        )
        data = manager_request.get(f"/@sanity-check/{workflow_id}").json()
        assert data["status"] == "error"
        assert [e["id"] for e in data["errors"]["transition_errors"]] == ["archive"]

    def test_unknown(self, manager_request):
        response = manager_request.get("/@sanity-check/no_such_workflow")
        assert response.status_code == 404


@pytest.mark.parametrize(
    "method,path",
    [
        ("get", "/@workflows"),
        ("get", f"/@workflows/{SOURCE_WORKFLOW}"),
        ("post", "/@workflows"),
        ("patch", f"/@workflows/{SOURCE_WORKFLOW}"),
        ("delete", f"/@workflows/{SOURCE_WORKFLOW}"),
        ("post", f"/@workflow-assign/{SOURCE_WORKFLOW}"),
        ("post", f"/@update-security/{SOURCE_WORKFLOW}"),
        ("get", f"/@sanity-check/{SOURCE_WORKFLOW}"),
    ],
)
class TestPermissions:
    def test_anonymous(self, anon_request, method: str, path: str):
        response = getattr(anon_request, method)(path, json={})
        assert response.status_code == 401

    def test_member(self, member_request, method: str, path: str):
        response = getattr(member_request, method)(path, json={})
        assert response.status_code in (401, 403)


def test_workflow_id_constant():
    """The id the fixture expects is the one the service derives."""
    assert WORKFLOW_ID == "test_workflow"
