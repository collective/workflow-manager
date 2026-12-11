from demo import logger
from pathlib import Path
from plone import api
from plone.exportimport import importers
from Products.GenericSetup.tool import SetupTool
from zope.globalrequest import getRequest
from zope.globalrequest import setRequest


# The Volto and Aurora sites share the same example content and users.
CONTENT_FOLDER = Path(__file__).parent / "volto"


def _import_content() -> None:
    """Import the example content and users in the content folder.

    The content importer keeps state on the global request. Outside a
    request, as when the acceptance server applies the profile in its test
    layer, there is none: use the site's own request for the import.
    """
    portal = api.portal.get()
    request = getRequest()
    if request is None:
        setRequest(portal.REQUEST)
    try:
        importer = importers.get_importer(portal)
        for line in importer.import_site(CONTENT_FOLDER):
            logger.info(line)
    finally:
        if request is None:
            setRequest(None)


def create_volto_content(portal_setup: SetupTool):
    """Import the example content and users of the Volto site.

    :param portal_setup: The GenericSetup tool of the site.
    """
    _import_content()


def create_aurora_content(portal_setup: SetupTool):
    """Import the example content and users of the Aurora site.

    :param portal_setup: The GenericSetup tool of the site.
    """
    _import_content()
