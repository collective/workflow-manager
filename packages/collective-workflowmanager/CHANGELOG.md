# Changelog

<!--
   You should *NOT* be adding new change log entries to this file.
   You should create a file in the news directory instead.
   For helpful instructions, please see:
   https://github.com/plone/plone.releaser/blob/master/ADD-A-NEWS-ITEM.rst
-->

<!-- towncrier release notes start -->

## 1.0.0a1 (2026-12-11)


### Breaking

- The add-on installs only what it needs. It no longer applies `plone.volto` or `plone.app.caching:with-caching-proxy`, sets no mail, site, language or caching settings, adds no listing metadata, and has no `initial` profile, control panel form or classic configlet: those came from the project template. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Rename the package from `workflow.manager` to `collective.workflowmanager`: imports, profile ids, the i18n domain and the browser layer (`collective.workflowmanager.interfaces.IBrowserLayer`) change with it. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)


### Feature

- Add `ActionManager.delete_all_rules`, which deletes every content rule the workflow manager created. @MailariChatrgudi [#45](https://github.com/collective/workflow-manager/issues/45)


### Bugfix

- Refuse to delete the initial state of a workflow, answering 400 with a message that asks for another initial state first. @ericof [#37](https://github.com/collective/workflow-manager/issues/37)
- Answer 404 when the workflow to clone does not exist, and 409 when the new workflow's id is taken, instead of a server error. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Make `@workflow-layout` work: it answered every request with an empty 204. Layouts are kept in an annotation on the site. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Validate a new or changed transition before changing anything: a refused request no longer leaves a half-made transition or a partial update behind. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)


### Internal

- Add functional tests for every REST API service and for `ActionManager`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Split the `reply` methods of the REST API services into smaller steps, with no change to their responses. @ericof [#57](https://github.com/collective/workflow-manager/issues/57)
- Describe the package for both frontends, add the Workflow and State Machine keywords and the documentation and changelog links, and build the sdist from an explicit list of files. @ericof 
- Remove the leftover .flake8 and .mrbob.ini files of the plonecli template. @ericof 


### Documentation

- Describe the features and the installation of `collective.workflowmanager` in its README, and credit its contributors. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Name both frontend add-ons, Volto and Plone Aurora, in the README, with links to the documentation, and the `plone.volto` version a Plone Aurora site needs. @ericof
