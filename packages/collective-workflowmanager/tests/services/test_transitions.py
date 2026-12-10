"""@transitions and @transition: the transitions of a workflow."""

import pytest


def transitions(manager_request, workflow_id) -> dict:
    data = manager_request.get(f"/@transitions/{workflow_id}").json()
    return {transition["id"]: transition for transition in data["transitions"]}


def state_transitions(manager_request, workflow_id, state_id) -> list:
    data = manager_request.get(f"/@states/{workflow_id}").json()
    state = next(s for s in data["states"] if s["id"] == state_id)
    return state["transitions"]


class TestListTransitions:
    def test_list(self, manager_request, workflow_id):
        found = transitions(manager_request, workflow_id)
        assert {"publish", "retract", "submit"} <= set(found)

    @pytest.mark.parametrize(
        "key", ["id", "title", "description", "new_state_id", "trigger_type", "guard"]
    )
    def test_transition_keys(self, manager_request, workflow_id, key: str):
        assert key in transitions(manager_request, workflow_id)["publish"]

    def test_unknown(self, manager_request):
        response = manager_request.get("/@transitions/no_such_workflow")
        assert response.status_code == 404


class TestGetTransition:
    def test_details(self, manager_request, workflow_id):
        response = manager_request.get(f"/@transition/{workflow_id}/publish")
        assert response.status_code == 200
        data = response.json()
        assert data["transition"]["id"] == "publish"
        assert set(data["states_with_this_transition"]) == {"private", "pending"}
        assert set(data["guard_options"]) == {"permissions", "roles", "groups"}

    @pytest.mark.parametrize(
        "path",
        [
            "/@transition/{wf}/no_such_transition",
            "/@transition/no_such_workflow/publish",
        ],
    )
    def test_unknown(self, manager_request, workflow_id, path: str):
        response = manager_request.get(path.format(wf=workflow_id))
        assert response.status_code == 404


class TestAddTransition:
    def test_add(self, manager_request, workflow_id):
        response = manager_request.post(
            f"/@transitions/{workflow_id}/archive",
            json={
                "title": "Archive",
                "new_state_id": "private",
                "initial_states": ["published"],
            },
        )
        assert response.status_code == 201
        assert response.json()["transition"]["new_state_id"] == "private"
        assert "archive" in transitions(manager_request, workflow_id)
        assert "archive" in state_transitions(manager_request, workflow_id, "published")

    def test_clone(self, manager_request, workflow_id):
        response = manager_request.post(
            f"/@transitions/{workflow_id}/republish",
            json={"title": "Republish", "clone_from_id": "publish"},
        )
        assert response.status_code == 201
        found = transitions(manager_request, workflow_id)
        assert found["republish"]["new_state_id"] == found["publish"]["new_state_id"]

    @pytest.mark.parametrize(
        "transition_id,body,status",
        [
            ("archive", {}, 400),
            ("1archive", {"title": "Archive"}, 400),
            ("publish", {"title": "Publish again"}, 409),
        ],
    )
    def test_refused(self, manager_request, workflow_id, transition_id, body, status):
        response = manager_request.post(
            f"/@transitions/{workflow_id}/{transition_id}", json=body
        )
        assert response.status_code == status

    def test_unknown_destination(self, manager_request, workflow_id):
        """A refused transition must not be created half-way."""
        response = manager_request.post(
            f"/@transitions/{workflow_id}/archive",
            json={"title": "Archive", "new_state_id": "no_such_state"},
        )
        assert response.status_code == 400
        assert "archive" not in transitions(manager_request, workflow_id)

    def test_unknown_workflow(self, manager_request):
        response = manager_request.post(
            "/@transitions/no_such_workflow/archive", json={"title": "Archive"}
        )
        assert response.status_code == 404


class TestUpdateTransition:
    def test_title_and_destination(self, manager_request, workflow_id):
        response = manager_request.patch(
            f"/@transitions/{workflow_id}/publish",
            json={"title": "Go live", "new_state_id": "pending"},
        )
        assert response.status_code == 200
        found = transitions(manager_request, workflow_id)["publish"]
        assert found["title"] == "Go live"
        assert found["new_state_id"] == "pending"

    def test_guard(self, manager_request, workflow_id):
        guard = {
            "permissions": ["Review portal content"],
            "roles": ["Reviewer"],
            "groups": [],
            "expr": "python:True",
        }
        manager_request.patch(
            f"/@transitions/{workflow_id}/publish", json={"guard": guard}
        )
        assert transitions(manager_request, workflow_id)["publish"]["guard"] == guard

    def test_states_with_this_transition(self, manager_request, workflow_id):
        manager_request.patch(
            f"/@transitions/{workflow_id}/publish",
            json={"states_with_this_transition": ["pending"]},
        )
        assert "publish" not in state_transitions(
            manager_request, workflow_id, "private"
        )
        assert "publish" in state_transitions(manager_request, workflow_id, "pending")

    @pytest.mark.parametrize(
        "body", [{"new_state_id": "no_such_state"}, {"trigger_type": 99}]
    )
    def test_refused(self, manager_request, workflow_id, body: dict):
        response = manager_request.patch(
            f"/@transitions/{workflow_id}/publish", json=body
        )
        assert response.status_code == 400

    @pytest.mark.parametrize(
        "body", [{"new_state_id": "no_such_state"}, {"trigger_type": 99}]
    )
    def test_refused_changes_nothing(self, manager_request, workflow_id, body: dict):
        """A refused update must not keep the valid part of the request."""
        response = manager_request.patch(
            f"/@transitions/{workflow_id}/publish", json={"title": "Changed", **body}
        )
        assert response.status_code == 400
        assert (
            transitions(manager_request, workflow_id)["publish"]["title"] != "Changed"
        )

    def test_unknown(self, manager_request, workflow_id):
        response = manager_request.patch(
            f"/@transitions/{workflow_id}/no_such_transition", json={"title": "X"}
        )
        assert response.status_code == 404


class TestDeleteTransition:
    def test_delete(self, manager_request, workflow_id):
        response = manager_request.delete(f"/@transitions/{workflow_id}/publish")
        assert response.status_code == 200
        assert "publish" not in transitions(manager_request, workflow_id)
        for state_id in ("private", "pending"):
            assert "publish" not in state_transitions(
                manager_request, workflow_id, state_id
            )

    def test_unknown(self, manager_request, workflow_id):
        response = manager_request.delete(
            f"/@transitions/{workflow_id}/no_such_transition"
        )
        assert response.status_code == 404


@pytest.mark.parametrize(
    "method,path",
    [
        ("get", "/@transitions/simple_publication_workflow"),
        ("get", "/@transition/simple_publication_workflow/publish"),
        ("post", "/@transitions/simple_publication_workflow/archive"),
        ("patch", "/@transitions/simple_publication_workflow/publish"),
        ("delete", "/@transitions/simple_publication_workflow/publish"),
    ],
)
def test_anonymous(anon_request, method: str, path: str):
    response = getattr(anon_request, method)(path, json={})
    assert response.status_code == 401
