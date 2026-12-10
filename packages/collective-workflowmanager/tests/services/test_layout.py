"""@workflow-layout: the saved positions of a workflow's graph."""


def test_get_empty(manager_request, workflow_id):
    response = manager_request.get(f"/@workflow-layout/{workflow_id}")
    assert response.status_code == 200, response.text
    assert response.json() == {"workflow_id": workflow_id, "layout": {}}


def test_save_and_get(manager_request, workflow_id):
    layout = {"private": {"x": 10, "y": 20}}
    response = manager_request.post(f"/@workflow-layout/{workflow_id}", json=layout)
    assert response.status_code == 200, response.text
    response = manager_request.get(f"/@workflow-layout/{workflow_id}")
    assert response.json()["layout"] == layout


def test_no_workflow_id(manager_request):
    assert manager_request.get("/@workflow-layout").status_code == 400


def test_anonymous(anon_request):
    response = anon_request.get("/@workflow-layout/simple_publication_workflow")
    assert response.status_code == 401


def test_save_refuses_non_object(manager_request, workflow_id):
    response = manager_request.post(f"/@workflow-layout/{workflow_id}", json=[1, 2])
    assert response.status_code == 400
