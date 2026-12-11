# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->

## 1.0.0-alpha.1 (2026-12-11)


### Breaking

- Require Volto 19. The add-on is written in TypeScript (`src/index.ts`), and the packages Volto provides (`react-intl`, `react-redux`, `redux`, `react-router-dom`, `react-toastify`, `react-cookie`, `classnames`, `lodash`) are peer dependencies. Unused dependencies are gone. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Rename the package from `volto-workflow-manager` to `@plone-collective/volto-workflow-manager`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)


### Feature

- Give the sidebar picker more padding and rounder corners. @Bhanuprakash2580 [#47](https://github.com/collective/workflow-manager/issues/47)
- Offer to update the security of the existing content when assigning a workflow to a content type, so their role mappings follow the workflow. @ericof [#55](https://github.com/collective/workflow-manager/issues/55)
- Show a workflow icon for Workflow Manager in Site Setup, in place of the default gear. @ericof 


### Bugfix

- Keep the toolbar icons and the sidebar from overlapping on small screens. @GreevanHari [#17](https://github.com/collective/workflow-manager/issues/17)
- Stop overriding the site's language settings (`isMultilingual`, `supportedLanguages`, `defaultLanguage`), which broke multilingual sites. @kamleshyadav9929 [#31](https://github.com/collective/workflow-manager/issues/31)
- Show the validation button in red when the workflow has errors: the `variant` was set on an `ActionButton`, which has none. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Make the toolbar buttons (add workflow, save changes) take up their space: as Spectrum buttons inside the Volto toolbar they had no height, so only their icon could be clicked. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Fetch the details of a transition from `@transition/<workflow>/<transition>`, the service that returns them: `getTransitionDetails` called `@transitions`, which returns the list. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Call `@update-security/<workflow>` to update the security settings: the add-on called `@workflows/<workflow>/@update-security`, which does not exist, so the request always failed with 404. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Extract the translations with the Babel preset of Volto 19, and escape the quotes in the message about validation errors. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Ask for a replacement state when deleting a state that a transition leads to, instead of failing with a 400 error. @ericof [#54](https://github.com/collective/workflow-manager/issues/54)
- Redirect anonymous visitors of the Workflow Manager control panel to the login form, and show Unauthorized to users without the `Manage portal` permission. @ericof [#59](https://github.com/collective/workflow-manager/issues/59)


### Internal

- Run the acceptance tests with Playwright: creating, renaming, deleting and assigning workflows, adding states and transitions, and the sanity check. Ported from the Cypress tests of @Manas-Kenge. @ericof [#19](https://github.com/collective/workflow-manager/issues/19)
- Build the workflow graph with the framework-free helper `workflowToGraph`, and add unit tests for it, the action creators and the workflow reducer. `tsc` runs with the linters. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Build the changelog from a template in the package's `news` folder, so it builds without `node_modules`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Import the types, constants, graph helpers and reducers from `@plone-collective/workflow-manager-core`, which the Aurora add-on shares. @ericof [#53](https://github.com/collective/workflow-manager/issues/53)
- Give the AssignWorkflow tests a longer timeout, as they took about five seconds on CI and timed out at random. @ericof 
- Publish only the source, the translations, the README, the changelog and the license, which the package now ships: the published package carried the build's message files and the development configuration. Add the workflow keyword, and link the documentation and the issue tracker. @ericof 


### Documentation

- Describe the features and the installation of `@plone-collective/volto-workflow-manager` in its README. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Explain in the README what the add-on does and that it needs `collective.workflowmanager`, with links to the documentation and the Storybook. @ericof
