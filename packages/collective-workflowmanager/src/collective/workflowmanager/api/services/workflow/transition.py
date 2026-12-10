from collective.workflowmanager import _
from collective.workflowmanager.api.services.workflow.base import Base
from collective.workflowmanager.utils import clone_transition
from plone.protect.interfaces import IDisableCSRFProtection
from plone.restapi.deserializer import json_body
from plone.restapi.services import Service
from Products.DCWorkflow.Expression import Expression
from Products.DCWorkflow.Transitions import TRIGGER_AUTOMATIC
from Products.DCWorkflow.Transitions import TRIGGER_USER_ACTION
from zope.interface import alsoProvides
from zope.interface import implementer
from zope.publisher.interfaces import IPublishTraverse

import re


def serialize_transition(transition):
    if not transition:
        return None
    guard = transition.getGuard()

    def expr_to_text(expr):
        if not expr:
            return ""
        if isinstance(expr, Expression):
            return expr.text
        return str(expr)

    return {
        "id": transition.id,
        "title": getattr(transition, "title", ""),
        "description": getattr(transition, "description", ""),
        "new_state_id": getattr(transition, "new_state_id", ""),
        "trigger_type": getattr(transition, "trigger_type", TRIGGER_USER_ACTION),
        "guard": {
            "permissions": [expr_to_text(p) for p in getattr(guard, "permissions", ())],
            "roles": [expr_to_text(r) for r in getattr(guard, "roles", ())],
            "groups": [expr_to_text(g) for g in getattr(guard, "groups", ())],
            "expr": expr_to_text(getattr(guard, "expr", "")),
        },
    }


@implementer(IPublishTraverse)
class ListTransitions(Service):
    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        self.params.append(name)
        return self

    def reply(self):
        if len(self.params) < 1:
            self.request.response.setStatus(400)
            return {
                "error": "Invalid URL format. Expected: /@transitions/{workflow_id}"
            }

        workflow_id = self.params[0]
        base = Base(self.context, self.request, workflow_id=workflow_id)

        if not base.selected_workflow:
            self.request.response.setStatus(404)
            return {"error": f"Workflow '{workflow_id}' not found."}

        transitions = [serialize_transition(t) for t in base.available_transitions]
        return {
            "workflow_id": workflow_id,
            "workflow_title": getattr(base.selected_workflow, "title", workflow_id),
            "transitions": transitions,
        }


@implementer(IPublishTraverse)
class GetTransition(Service):
    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        self.params.append(name)
        return self

    def reply(self):
        if len(self.params) < 2:
            self.request.response.setStatus(400)
            return {
                "error": (
                    "Invalid URL format. Expected: "
                    "/@transitions/{workflow_id}/{transition_id}"
                )
            }

        workflow_id = self.params[0]
        transition_id = self.params[1]

        base = Base(
            self.context,
            self.request,
            workflow_id=workflow_id,
            transition_id=transition_id,
        )

        if not base.selected_workflow:
            self.request.response.setStatus(404)
            return {"error": f"Workflow '{workflow_id}' not found."}

        if not base.selected_transition:
            self.request.response.setStatus(404)
            return {
                "error": (
                    f"Transition '{transition_id}' in "
                    f"workflow '{workflow_id}' not found."
                )
            }

        transition = base.selected_transition
        workflow = base.selected_workflow

        return {
            "workflow_id": workflow_id,
            "transition": serialize_transition(transition),
            "states_with_this_transition": [
                s.id
                for s in base.available_states
                if transition.id in getattr(s, "transitions", ())
            ],
            "available_states": [
                {"id": s.id, "title": s.title} for s in base.available_states
            ],
            "available_transitions": [
                {"id": t.id, "title": t.title} for t in base.available_transitions
            ],
            "guard_options": {
                "permissions": base.allowed_guard_permissions,
                "roles": list(workflow.getAvailableRoles()),
                "groups": base.getGroups(),
            },
        }


@implementer(IPublishTraverse)
class AddTransition(Service):
    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        self.params.append(name)
        return self

    @staticmethod
    def _refusal(base, workflow_id: str, transition_id: str, body: dict):
        """Return (status, payload) refusing the request, or None to accept it."""
        if not base.selected_workflow:
            return 404, {"error": f"Workflow '{workflow_id}' not found."}

        if not body.get("title"):
            return 400, {
                "error": (
                    "A 'title' for the new transition is required in the request body."
                )
            }

        if not re.match(r"^[a-zA-Z_][a-zA-Z0-9_]*$", transition_id):
            return 400, {
                "error": (
                    "Invalid transition ID format. Use only "
                    "letters, numbers, and underscores."
                )
            }

        if transition_id in base.selected_workflow.transitions.objectIds():
            return 409, {
                "error": f"Transition with id '{transition_id}' already exists."
            }

        # Checked before anything is created: a 400 does not abort the
        # transaction, so a half-made transition would be kept.
        new_state_id = body.get("new_state_id")
        if new_state_id is not None and (
            new_state_id not in base.selected_workflow.states.objectIds()
        ):
            return 400, {"error": f"State '{new_state_id}' does not exist in workflow."}

        return None

    @staticmethod
    def _build(workflow, transition_id: str, title: str, body: dict):
        """Create the transition, from scratch or cloned, and return it."""
        workflow.transitions.addTransition(transition_id)
        new_transition = workflow.transitions[transition_id]
        new_transition.title = title

        if "description" in body:
            new_transition.description = body["description"]

        new_state_id = body.get("new_state_id")
        if new_state_id is not None:
            new_transition.new_state_id = new_state_id

        clone_from_id = body.get("clone_from_id")
        if clone_from_id and clone_from_id in workflow.transitions.objectIds():
            clone_transition(new_transition, workflow.transitions[clone_from_id])
        else:
            new_transition.trigger_type = TRIGGER_USER_ACTION
        return new_transition

    @staticmethod
    def _add_to_states(base, transition_id: str, initial_states: list) -> None:
        """Make the transition available from the states listed."""
        for state in base.available_states:
            if state.id in initial_states:
                current_transitions = list(getattr(state, "transitions", ()))
                if transition_id not in current_transitions:
                    current_transitions.append(transition_id)
                    state.transitions = tuple(current_transitions)

    def reply(self):
        alsoProvides(self.request, IDisableCSRFProtection)

        if len(self.params) < 2:
            self.request.response.setStatus(400)
            return {
                "error": (
                    "Invalid URL format. Expected: "
                    "/@transitions/{workflow_id}/{transition_id}"
                )
            }

        workflow_id = self.params[0]
        transition_id = self.params[1]

        base = Base(self.context, self.request, workflow_id=workflow_id)

        try:
            body = json_body(self.request)
        except Exception as e:
            self.request.response.setStatus(400)
            return {"error": f"Invalid JSON payload: {e!s}"}

        refusal = self._refusal(base, workflow_id, transition_id, body)
        if refusal:
            status, payload = refusal
            self.request.response.setStatus(status)
            return payload

        title = body.get("title")
        try:
            workflow = base.selected_workflow
            new_transition = self._build(workflow, transition_id, title, body)
            self._add_to_states(base, transition_id, body.get("initial_states", []))

            workflow._p_changed = True

            self.request.response.setStatus(201)
            return {
                "status": "success",
                "transition": serialize_transition(new_transition),
                "message": _("Transition created successfully"),
            }
        except Exception as e:
            self.request.response.setStatus(500)
            return {"error": f"Failed to create transition: {e!s}"}


@implementer(IPublishTraverse)
class UpdateTransition(Service):
    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        self.params.append(name)
        return self

    @staticmethod
    def _validate(workflow, body: dict) -> str | None:
        """Return why the update is refused, or None."""
        new_state_id = body.get("new_state_id")
        if "new_state_id" in body and new_state_id not in workflow.states.objectIds():
            return f"State '{new_state_id}' does not exist in workflow."
        if "trigger_type" in body and body["trigger_type"] not in (
            TRIGGER_AUTOMATIC,
            TRIGGER_USER_ACTION,
        ):
            return (
                "Invalid trigger_type. Must be "
                f"{TRIGGER_AUTOMATIC} or {TRIGGER_USER_ACTION}."
            )
        return None

    @staticmethod
    def _apply_guard(transition, guard_data: dict) -> None:
        """Set the guard of the transition from the request."""
        guard = transition.getGuard()
        if "permissions" in guard_data:
            guard.permissions = tuple(guard_data["permissions"])
        if "roles" in guard_data:
            guard.roles = tuple(guard_data["roles"])
        if "groups" in guard_data:
            guard.groups = tuple(guard_data["groups"])
        guard.expr = Expression(guard_data.get("expr") or "")
        transition.guard = guard

    @staticmethod
    def _sync_states(base, transition_id: str, state_ids: set) -> None:
        """Make the states listed the only ones the transition is available from."""
        for state in base.available_states:
            current_transitions = list(getattr(state, "transitions", ()))
            has_transition = transition_id in current_transitions
            should_have_transition = state.id in state_ids

            if should_have_transition and not has_transition:
                current_transitions.append(transition_id)
                state.transitions = tuple(current_transitions)
            elif not should_have_transition and has_transition:
                current_transitions.remove(transition_id)
                state.transitions = tuple(current_transitions)

    def _apply(self, base, transition_id: str, body: dict) -> None:
        """Change the transition with the fields found in the request."""
        transition = base.selected_transition
        if "title" in body:
            transition.title = body["title"]
        if "description" in body:
            transition.description = body["description"]
        if "new_state_id" in body:
            transition.new_state_id = body["new_state_id"]
        if "trigger_type" in body:
            transition.trigger_type = body["trigger_type"]
        if "guard" in body:
            self._apply_guard(transition, body["guard"])
        if "states_with_this_transition" in body:
            self._sync_states(
                base, transition_id, set(body["states_with_this_transition"])
            )

    def reply(self):
        alsoProvides(self.request, IDisableCSRFProtection)

        if len(self.params) < 2:
            self.request.response.setStatus(400)
            return {
                "error": (
                    "Invalid URL format. Expected: "
                    "/@transitions/{workflow_id}/{transition_id}"
                )
            }

        workflow_id = self.params[0]
        transition_id = self.params[1]

        base = Base(
            self.context,
            self.request,
            workflow_id=workflow_id,
            transition_id=transition_id,
        )

        try:
            body = json_body(self.request)
        except Exception as e:
            self.request.response.setStatus(400)
            return {"error": f"Invalid JSON payload: {e!s}"}

        if not base.selected_workflow:
            self.request.response.setStatus(404)
            return {"error": f"Workflow '{workflow_id}' not found."}

        if not base.selected_transition:
            self.request.response.setStatus(404)
            return {
                "error": (
                    f"Transition '{transition_id}' in "
                    f"workflow '{workflow_id}' not found."
                )
            }

        # Validate the whole request before changing anything: a 400 does not
        # abort the transaction, so earlier changes would be kept.
        error = self._validate(base.selected_workflow, body)
        if error:
            self.request.response.setStatus(400)
            return {"error": error}

        try:
            self._apply(base, transition_id, body)
            base.selected_workflow._p_changed = True

            return {
                "status": "success",
                "transition": serialize_transition(base.selected_transition),
                "message": _("Transition updated successfully"),
            }
        except Exception as e:
            self.request.response.setStatus(500)
            return {"error": f"Failed to update transition: {e!s}"}


@implementer(IPublishTraverse)
class DeleteTransition(Service):
    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        self.params.append(name)
        return self

    def reply(self):
        alsoProvides(self.request, IDisableCSRFProtection)

        if len(self.params) < 2:
            self.request.response.setStatus(400)
            return {
                "error": (
                    "Invalid URL format. Expected: "
                    "/@transitions/{workflow_id}/{transition_id}"
                )
            }

        workflow_id = self.params[0]
        transition_id = self.params[1]

        base = Base(
            self.context,
            self.request,
            workflow_id=workflow_id,
            transition_id=transition_id,
        )

        if not base.selected_workflow:
            self.request.response.setStatus(404)
            return {"error": f"Workflow '{workflow_id}' not found."}

        if not base.selected_transition:
            self.request.response.setStatus(404)
            return {
                "error": (
                    f"Transition '{transition_id}' in "
                    f"workflow '{workflow_id}' not found."
                )
            }

        try:
            workflow = base.selected_workflow

            base.actions.delete_rule_for(base.selected_transition)

            for state in base.available_states:
                current_transitions = list(getattr(state, "transitions", ()))
                if transition_id in current_transitions:
                    current_transitions.remove(transition_id)
                    state.transitions = tuple(current_transitions)

            workflow.transitions.deleteTransitions([transition_id])

            workflow._p_changed = True

            return {
                "status": "success",
                "message": _("Transition deleted successfully"),
            }
        except Exception as e:
            self.request.response.setStatus(500)
            return {"error": f"Failed to delete transition: {e!s}"}
