from OFS.Application import AppInitializer
from plone.app.contenttypes.testing import PLONE_APP_CONTENTTYPES_FIXTURE
from plone.app.robotframework.testing import REMOTE_LIBRARY_BUNDLE_FIXTURE
from plone.app.testing import applyProfile
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.testing.zope import WSGI_SERVER_FIXTURE

import demo


class Layer(PloneSandboxLayer):
    defaultBases = (PLONE_APP_CONTENTTYPES_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        # Load any other ZCML that is required for your tests.
        # The z3c.autoinclude feature is disabled in the Plone fixture base
        # layer.
        import plone.restapi

        self.loadZCML(package=plone.restapi)
        self.loadZCML(package=demo)

    def setUpPloneSite(self, portal):
        applyProfile(portal, "demo:default")


FIXTURE = Layer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="DemoLayer:IntegrationTesting",
)


FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="DemoLayer:FunctionalTesting",
)


class AcceptanceLayer(PloneSandboxLayer):
    """Site used by the Volto acceptance tests.

    It is the site of the Volto app: Volto's blocks and the example content.
    The frontend runs in seamless mode, as in production,
    so the test Zope needs a virtual host monster.
    """

    defaultBases = (FIXTURE,)

    def setUpZope(self, app, configurationContext):
        """Add the virtual host monster that the Volto proxy relies on.

        :param app: The Zope application root.
        :param configurationContext: The ZCML configuration context.
        """
        AppInitializer(app).install_virtual_hosting()

    def setUpPloneSite(self, portal):
        """Apply Volto's profile and the volto profile of the demo.

        :param portal: The Plone site.
        """
        applyProfile(portal, "plone.volto:default")
        applyProfile(portal, "demo:volto")


ACCEPTANCE_FIXTURE = AcceptanceLayer()

# Not listed in the pytest fixtures (tests/conftest.py): only the robot server
# loads it, and its content and users must not reach the other tests.
ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(
        ACCEPTANCE_FIXTURE,
        REMOTE_LIBRARY_BUNDLE_FIXTURE,
        WSGI_SERVER_FIXTURE,
    ),
    name="DemoLayer:AcceptanceTesting",
)
