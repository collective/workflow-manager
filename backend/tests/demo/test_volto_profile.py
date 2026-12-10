from . import PAGE
from . import VOLTO_PROFILE
from plone import api

import pytest


@pytest.mark.portal(profiles=[VOLTO_PROFILE])
class TestVoltoProfile:
    @pytest.fixture(autouse=True)
    def _setup(self, portal) -> None:
        self.portal = portal

    def test_profile_version(self, profile_last_version):
        """The volto profile is installed."""
        assert profile_last_version(VOLTO_PROFILE) == "1000"

    def test_site_title(self):
        """The site root data is imported with the example content."""
        assert self.portal.title == "Workflow Manager"

    def test_example_content(self):
        """The example content is imported."""
        content = self.portal[PAGE]
        assert content.portal_type == "Document"
        assert api.content.get_state(content) == "published"

