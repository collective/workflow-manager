from plone import api

import pytest
import transaction


#: The workflow every test clones, as the frontend does.
SOURCE_WORKFLOW = "simple_publication_workflow"
#: The title of the clone; the service derives the id from it.
WORKFLOW_TITLE = "Test Workflow"
WORKFLOW_ID = "test_workflow"

MEMBER = ("member", "secret-password-1234")


@pytest.fixture
def portal(functional_portal):
    return functional_portal


@pytest.fixture
def member_request(functional_portal, request_factory):
    """A session for a plain Member, who must not manage workflows."""
    username, password = MEMBER
    api.user.create(
        email="member@example.com",
        username=username,
        password=password,
        roles=["Member"],
    )
    transaction.commit()
    return request_factory(basic_auth=MEMBER)


@pytest.fixture
def workflow_id(manager_request) -> str:
    """Clone simple_publication_workflow through the API and return its id."""
    response = manager_request.post(
        "/@workflows",
        json={"workflow-name": WORKFLOW_TITLE, "clone-from-workflow": SOURCE_WORKFLOW},
    )
    assert response.status_code == 201, response.text
    assert response.json()["workflow_id"] == WORKFLOW_ID
    return WORKFLOW_ID


@pytest.fixture
def portal_workflow(portal):
    """The workflow tool, as the server committed it."""

    def get():
        transaction.begin()
        return api.portal.get_tool("portal_workflow")

    return get
