"""ActionManager: the content rules the workflow manager keeps per transition."""

from collective.workflowmanager.actionmanager import ActionManager
from collective.workflowmanager.utils import generateRuleName
from plone import api
from plone.app.contentrules.rule import Rule
from plone.contentrules.engine.interfaces import IRuleStorage
from zope.component import getUtility

import pytest


@pytest.fixture
def storage(portal):
    return getUtility(IRuleStorage)


@pytest.fixture
def transitions(portal):
    workflow = api.portal.get_tool("portal_workflow")["simple_publication_workflow"]
    return workflow.transitions


@pytest.fixture
def manager(portal) -> ActionManager:
    return ActionManager()


class TestActionManager:
    def test_create(self, manager, storage, transitions):
        rule = manager.create(transitions["publish"])
        assert generateRuleName(transitions["publish"]) in storage
        assert rule.rule.conditions[0].wf_transitions == ["publish"]

    def test_create_twice_returns_the_same_rule(self, manager, transitions):
        first = manager.create(transitions["publish"])
        second = manager.create(transitions["publish"])
        assert first.rule is second.rule

    def test_get_rule(self, manager, transitions):
        assert manager.get_rule(transitions["publish"]) is None
        manager.create(transitions["publish"])
        assert manager.get_rule(transitions["publish"]) is not None

    def test_delete_rule_for(self, manager, storage, transitions):
        manager.create(transitions["publish"])
        manager.create(transitions["retract"])
        manager.delete_rule_for(transitions["publish"])
        assert generateRuleName(transitions["publish"]) not in storage
        assert generateRuleName(transitions["retract"]) in storage

    def test_delete_all_rules(self, manager, storage, transitions):
        """Only the workflow manager's rules go; other rules stay."""
        storage["my-own-rule"] = Rule()
        for transition_id in ("publish", "retract", "submit"):
            manager.create(transitions[transition_id])
        manager.delete_all_rules()
        assert list(storage) == ["my-own-rule"]
