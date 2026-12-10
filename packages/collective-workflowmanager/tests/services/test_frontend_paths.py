"""The paths the Volto add-on's action creators call answer as intended.

Each case is a request the add-on sends (see its actions/actions.test.ts).
"""

import pytest


@pytest.mark.parametrize(
    "method,path,expected",
    [
        ("post", "/@update-security/{wf}", 200),
        ("post", "/@workflow-assign/{wf}", 400),
        ("get", "/@sanity-check/{wf}", 200),
        ("get", "/@states/{wf}", 200),
        ("get", "/@transitions/{wf}", 200),
        ("get", "/@transition/{wf}/publish", 200),
    ],
)
def test_frontend_path(manager_request, workflow_id, method, path, expected):
    response = getattr(manager_request, method)(path.format(wf=workflow_id), json={})
    assert response.status_code == expected, response.text
