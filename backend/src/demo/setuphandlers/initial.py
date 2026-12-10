from demo import logger
from pathlib import Path
from plone import api
from plone.exportimport import importers
from Products.GenericSetup.tool import SetupTool
from zope.globalrequest import getRequest
from zope.globalrequest import setRequest


VOLTO_CONTENT_FOLDER = Path(__file__).parent / "volto"


def create_volto_content(portal_setup: SetupTool):
    """Import the example content and users of the Volto site, in the volto folder.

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
        for line in importer.import_site(VOLTO_CONTENT_FOLDER):
            logger.info(line)
    finally:
        if request is None:
            setRequest(None)
