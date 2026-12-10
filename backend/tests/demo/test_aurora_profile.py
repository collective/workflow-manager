from . import AURORA_PROFILE
from . import PAGE
from plone import api

import pytest


@pytest.mark.portal(profiles=[AURORA_PROFILE])
class TestAuroraProfile:
    @pytest.fixture(autouse=True)
    def _setup(self, portal) -> None:
        self.portal = portal

    def test_profile_version(self, profile_last_version):
        """The aurora profile is installed."""
        assert profile_last_version(AURORA_PROFILE) == "1000"

    def test_site_setup_points_to_aurora(self):
        """Site Setup, in the personal tools Aurora reads, links to its control panel."""
        action = self.portal.portal_actions.personal_tools.plone_setup
        assert action.url_expr == "string:/@@controlpanel"

    def test_example_content(self):
        """The example content is imported."""
        content = self.portal[PAGE]
        assert content.portal_type == "Document"
        assert api.content.get_state(content) == "published"
