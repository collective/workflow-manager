from persistent.mapping import PersistentMapping
from plone import api
from plone.protect.interfaces import IDisableCSRFProtection
from plone.restapi.deserializer import json_body
from plone.restapi.exceptions import DeserializationError
from plone.restapi.services import Service
from Products.CMFPlone.interfaces import IPloneSiteRoot
from zope.annotation.interfaces import IAnnotations
from zope.component import adapter
from zope.interface import alsoProvides
from zope.interface import implementer
from zope.interface import Interface
from zope.publisher.interfaces import IPublishTraverse


#: Annotation key, on the site, of the saved layouts: workflow id -> layout.
ANNOTATION_KEY = "collective.workflowmanager.layouts"


def get_layouts(create: bool = False) -> PersistentMapping | dict:
    """Return the saved layouts of the site.

    :param create: Create the storage when it does not exist yet.
    :returns: A mapping of workflow id to layout.
    """
    annotations = IAnnotations(api.portal.get())
    if ANNOTATION_KEY not in annotations:
        if not create:
            return {}
        annotations[ANNOTATION_KEY] = PersistentMapping()
    return annotations[ANNOTATION_KEY]


@implementer(IPublishTraverse)
@adapter(IPloneSiteRoot, Interface)
class WorkflowLayout(Service):
    """Read (GET) or save (POST) the graph layout of a workflow."""

    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        self.params.append(name)
        return self

    def reply(self):
        if not self.params:
            self.request.response.setStatus(400)
            return {"error": "Workflow ID must be provided in the URL."}
        if self.request.method == "POST":
            return self.post(self.params[0])
        return self.get(self.params[0])

    def get(self, workflow_id: str) -> dict:
        layout = get_layouts().get(workflow_id, {})
        return {"workflow_id": workflow_id, "layout": dict(layout)}

    def post(self, workflow_id: str) -> dict:
        alsoProvides(self.request, IDisableCSRFProtection)
        try:
            layout = json_body(self.request)
        except DeserializationError:
            self.request.response.setStatus(400)
            return {"error": "The layout must be a JSON object."}
        get_layouts(create=True)[workflow_id] = layout
        return {
            "status": "success",
            "message": f"Layout for workflow '{workflow_id}' saved.",
        }
