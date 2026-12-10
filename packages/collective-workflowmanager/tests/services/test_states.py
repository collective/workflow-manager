"""@states: list, add, edit and delete the states of a workflow."""

import pytest


def states(manager_request, workflow_id) -> dict:
    data = manager_request.get(f"/@states/{workflow_id}").json()
    return {state["id"]: state for state in data["states"]}


class TestListStates:
    def test_list(self, manager_request, workflow_id):
        response = manager_request.get(f"/@states/{workflow_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["initial_state"] == "private"
        assert set(states(manager_request, workflow_id)) == {
            "private",
            "pending",
            "published",
        }

    @pytest.mark.parametrize(
        "key", ["id", "title", "description", "transitions", "permission_roles"]
    )
    def test_state_keys(self, manager_request, workflow_id, key: str):
        assert key in states(manager_request, workflow_id)["private"]

    def test_unknown(self, manager_request):
        assert manager_request.get("/@states/no_such_workflow").status_code == 404


class TestAddState:
    def test_add(self, manager_request, workflow_id):
        response = manager_request.post(
            f"/@states/{workflow_id}",
            json={"title": "Under Review", "description": "Waiting"},
        )
        assert response.status_code == 201
        state = response.json()["state"]
        assert state["id"] == "under_review"
        assert state["title"] == "Under Review"
        assert "under_review" in states(manager_request, workflow_id)

    def test_clone(self, manager_request, workflow_id):
        response = manager_request.post(
            f"/@states/{workflow_id}",
            json={"title": "Copy", "clone_from_id": "published"},
        )
        assert response.status_code == 201
        found = states(manager_request, workflow_id)
        assert found["copy"]["transitions"] == found["published"]["transitions"]

    def test_duplicate(self, manager_request, workflow_id):
        response = manager_request.post(
            f"/@states/{workflow_id}", json={"title": "Private"}
        )
        assert response.status_code == 409

    @pytest.mark.parametrize("body", [{}, {"title": ""}, {"title": "!!!"}])
    def test_bad_title(self, manager_request, workflow_id, body: dict):
        response = manager_request.post(f"/@states/{workflow_id}", json=body)
        assert response.status_code == 400

    def test_unknown_workflow(self, manager_request):
        response = manager_request.post(
            "/@states/no_such_workflow", json={"title": "Any"}
        )
        assert response.status_code == 404


class TestEditState:
    def test_title(self, manager_request, workflow_id):
        response = manager_request.patch(
            f"/@states/{workflow_id}/private", json={"title": "Draft"}
        )
        assert response.status_code == 200
        assert states(manager_request, workflow_id)["private"]["title"] == "Draft"

    def test_initial_state(self, manager_request, workflow_id):
        manager_request.patch(
            f"/@states/{workflow_id}/pending", json={"is_initial_state": True}
        )
        data = manager_request.get(f"/@states/{workflow_id}").json()
        assert data["initial_state"] == "pending"

    def test_transitions(self, manager_request, workflow_id):
        manager_request.patch(
            f"/@states/{workflow_id}/published", json={"transitions": ["retract"]}
        )
        assert states(manager_request, workflow_id)["published"]["transitions"] == [
            "retract"
        ]

    def test_permission_roles(self, manager_request, workflow_id):
        roles = {"View": ["Manager", "Editor"]}
        manager_request.patch(
            f"/@states/{workflow_id}/private", json={"permission_roles": roles}
        )
        found = states(manager_request, workflow_id)["private"]["permission_roles"]
        assert found == roles

    @pytest.mark.parametrize(
        "path,status",
        [
            ("/@states/{wf}/no_such_state", 404),
            ("/@states/no_such_workflow/private", 404),
            ("/@states/{wf}", 400),
        ],
    )
    def test_errors(self, manager_request, workflow_id, path: str, status: int):
        response = manager_request.patch(path.format(wf=workflow_id), json={})
        assert response.status_code == status


class TestDeleteState:
    def test_unused_state(self, manager_request, workflow_id):
        manager_request.post(f"/@states/{workflow_id}", json={"title": "Island"})
        response = manager_request.delete(f"/@states/{workflow_id}/island")
        assert response.status_code == 200
        assert "island" not in states(manager_request, workflow_id)

    def test_destination_needs_replacement(self, manager_request, workflow_id):
        """`pending` is where `submit` goes: deleting it needs a replacement."""
        response = manager_request.delete(f"/@states/{workflow_id}/pending")
        assert response.status_code == 400
        assert "pending" in states(manager_request, workflow_id)

    def test_destination_with_replacement(self, manager_request, workflow_id):
        response = manager_request.delete(
            f"/@states/{workflow_id}/pending",
            json={"replacement_state_id": "private"},
        )
        assert response.status_code == 200
        assert "pending" not in states(manager_request, workflow_id)
        transitions = manager_request.get(f"/@transitions/{workflow_id}").json()
        submit = next(t for t in transitions["transitions"] if t["id"] == "submit")
        assert submit["new_state_id"] == "private"

    def test_initial_state_refused(self, manager_request, workflow_id):
        """#37: deleting the initial state would leave the workflow without one."""
        response = manager_request.delete(
            f"/@states/{workflow_id}/private",
            json={"replacement_state_id": "pending"},
        )
        assert response.status_code == 400
        assert "private" in states(manager_request, workflow_id)

    def test_unknown(self, manager_request, workflow_id):
        response = manager_request.delete(f"/@states/{workflow_id}/no_such_state")
        assert response.status_code == 404


@pytest.mark.parametrize("method", ["get", "post", "patch", "delete"])
def test_anonymous(anon_request, method: str):
    response = getattr(anon_request, method)(
        "/@states/simple_publication_workflow/private", json={}
    )
    assert response.status_code == 401
