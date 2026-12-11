# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->

## 1.0.0-alpha.1 (2026-12-11)


### Feature

- Add the Workflow Manager control panel for Plone Aurora, at `/@@controlpanel/workflowmanager`: the same editor as the Volto one, in Quanta components, with its tabs in the sidebar of the CMSUI. @ericof [#53](https://github.com/collective/workflow-manager/issues/53)


### Bugfix

- Publish the `helpers` and `types` folders: the published package left them out, so its components could not import `helpers/notify`. Pin `jotai` to a version range: `catalog:` has no entry for it, so the package could not be packed. @ericof 


### Documentation

- Add a README, with the installation in a Plone Aurora app and links to the documentation and the Storybook, and a license file. Add the aurora-addon keyword. @ericof
