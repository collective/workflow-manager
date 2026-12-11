# Change log

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->
## 1.0.0a1 (2026-12-11)

### collective.workflowmanager


#### Breaking

- The add-on installs only what it needs. It no longer applies `plone.volto` or `plone.app.caching:with-caching-proxy`, sets no mail, site, language or caching settings, adds no listing metadata, and has no `initial` profile, control panel form or classic configlet: those came from the project template. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Rename the package from `workflow.manager` to `collective.workflowmanager`: imports, profile ids, the i18n domain and the browser layer (`collective.workflowmanager.interfaces.IBrowserLayer`) change with it. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)


#### Feature

- Add `ActionManager.delete_all_rules`, which deletes every content rule the workflow manager created. @MailariChatrgudi [#45](https://github.com/collective/workflow-manager/issues/45)


#### Bugfix

- Refuse to delete the initial state of a workflow, answering 400 with a message that asks for another initial state first. @ericof [#37](https://github.com/collective/workflow-manager/issues/37)
- Answer 404 when the workflow to clone does not exist, and 409 when the new workflow's id is taken, instead of a server error. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Make `@workflow-layout` work: it answered every request with an empty 204. Layouts are kept in an annotation on the site. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Validate a new or changed transition before changing anything: a refused request no longer leaves a half-made transition or a partial update behind. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)


#### Internal

- Add functional tests for every REST API service and for `ActionManager`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Split the `reply` methods of the REST API services into smaller steps, with no change to their responses. @ericof [#57](https://github.com/collective/workflow-manager/issues/57)
- Describe the package for both frontends, add the Workflow and State Machine keywords and the documentation and changelog links, and build the sdist from an explicit list of files. @ericof 
- Remove the leftover .flake8 and .mrbob.ini files of the plonecli template. @ericof 


#### Documentation

- Describe the features and the installation of `collective.workflowmanager` in its README, and credit its contributors. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Name both frontend add-ons, Volto and Plone Aurora, in the README, with links to the documentation, and the `plone.volto` version a Plone Aurora site needs. @ericof

### @plone-collective/volto-workflow-manager


#### Breaking

- Require Volto 19. The add-on is written in TypeScript (`src/index.ts`), and the packages Volto provides (`react-intl`, `react-redux`, `redux`, `react-router-dom`, `react-toastify`, `react-cookie`, `classnames`, `lodash`) are peer dependencies. Unused dependencies are gone. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Rename the package from `volto-workflow-manager` to `@plone-collective/volto-workflow-manager`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)


#### Feature

- Give the sidebar picker more padding and rounder corners. @Bhanuprakash2580 [#47](https://github.com/collective/workflow-manager/issues/47)
- Offer to update the security of the existing content when assigning a workflow to a content type, so their role mappings follow the workflow. @ericof [#55](https://github.com/collective/workflow-manager/issues/55)
- Show a workflow icon for Workflow Manager in Site Setup, in place of the default gear. @ericof 


#### Bugfix

- Keep the toolbar icons and the sidebar from overlapping on small screens. @GreevanHari [#17](https://github.com/collective/workflow-manager/issues/17)
- Stop overriding the site's language settings (`isMultilingual`, `supportedLanguages`, `defaultLanguage`), which broke multilingual sites. @kamleshyadav9929 [#31](https://github.com/collective/workflow-manager/issues/31)
- Show the validation button in red when the workflow has errors: the `variant` was set on an `ActionButton`, which has none. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Make the toolbar buttons (add workflow, save changes) take up their space: as Spectrum buttons inside the Volto toolbar they had no height, so only their icon could be clicked. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Fetch the details of a transition from `@transition/<workflow>/<transition>`, the service that returns them: `getTransitionDetails` called `@transitions`, which returns the list. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Call `@update-security/<workflow>` to update the security settings: the add-on called `@workflows/<workflow>/@update-security`, which does not exist, so the request always failed with 404. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Extract the translations with the Babel preset of Volto 19, and escape the quotes in the message about validation errors. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Ask for a replacement state when deleting a state that a transition leads to, instead of failing with a 400 error. @ericof [#54](https://github.com/collective/workflow-manager/issues/54)
- Redirect anonymous visitors of the Workflow Manager control panel to the login form, and show Unauthorized to users without the `Manage portal` permission. @ericof [#59](https://github.com/collective/workflow-manager/issues/59)


#### Internal

- Run the acceptance tests with Playwright: creating, renaming, deleting and assigning workflows, adding states and transitions, and the sanity check. Ported from the Cypress tests of @Manas-Kenge. @ericof [#19](https://github.com/collective/workflow-manager/issues/19)
- Build the workflow graph with the framework-free helper `workflowToGraph`, and add unit tests for it, the action creators and the workflow reducer. `tsc` runs with the linters. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Build the changelog from a template in the package's `news` folder, so it builds without `node_modules`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Import the types, constants, graph helpers and reducers from `@plone-collective/workflow-manager-core`, which the Aurora add-on shares. @ericof [#53](https://github.com/collective/workflow-manager/issues/53)
- Give the AssignWorkflow tests a longer timeout, as they took about five seconds on CI and timed out at random. @ericof 
- Publish only the source, the translations, the README, the changelog and the license, which the package now ships: the published package carried the build's message files and the development configuration. Add the workflow keyword, and link the documentation and the issue tracker. @ericof 


#### Documentation

- Describe the features and the installation of `@plone-collective/volto-workflow-manager` in its README. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Explain in the README what the add-on does and that it needs `collective.workflowmanager`, with links to the documentation and the Storybook. @ericof

### @plone-collective/aurora-workflow-manager


#### Feature

- Add the Workflow Manager control panel for Plone Aurora, at `/@@controlpanel/workflowmanager`: the same editor as the Volto one, in Quanta components, with its tabs in the sidebar of the CMSUI. @ericof [#53](https://github.com/collective/workflow-manager/issues/53)


#### Bugfix

- Publish the `helpers` and `types` folders: the published package left them out, so its components could not import `helpers/notify`. Pin `jotai` to a version range: `catalog:` has no entry for it, so the package could not be packed. @ericof 


#### Documentation

- Add a README, with the installation in a Plone Aurora app and links to the documentation and the Storybook, and a license file. Add the aurora-addon keyword. @ericof

### @plone-collective/workflow-manager-core


#### Internal

- Move the types, constants, graph helpers and reducers shared by the Volto and Aurora add-ons into `@plone-collective/workflow-manager-core`. @ericof [#53](https://github.com/collective/workflow-manager/issues/53)


#### Documentation

- Add a README that lists the entry points of the package, and a license file. @ericof

### Project


#### Feature

- Add the Plone Aurora frontend next to the Volto one, with its own Plone site `aurora` (profile `demo:aurora`), the `aurora` component of the stack and CI, and `plone.volto>=6.2.1` in the backend. @ericof [#53](https://github.com/collective/workflow-manager/issues/53)


#### Internal

- Test against Plone 6.1 and 6.2 on Python 3.11 to 3.14, check news fragments on pull requests, and let Dependabot update the GitHub Actions. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Make `make lint` check the Python code without changing it, as CI does, and lint `collective.workflowmanager` for Python 3.11, its oldest supported version. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Publish both packages from GitHub releases, with trusted publishing to PyPI and npm. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Publish the documentation and the Storybook of the Volto add-on to GitHub Pages, in place of Read the Docs. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Install the documentation tools in the repository virtual environment, as the `docs` extra of the demo project, in place of a separate project in `docs/`. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Build the backend image without the test and documentation tools. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Move the pnpm overrides and `onlyBuiltDependencies` of the Volto project to `pnpm-workspace.yaml`, where pnpm 10 reads them. @ericof [#56](https://github.com/collective/workflow-manager/issues/56)
- Upload the Storybook build to GitHub Pages, whose directory the artifact upload skipped as hidden. @ericof [#61](https://github.com/collective/workflow-manager/issues/61)
- Build the documentation in CI when the GitHub Pages workflow changes. @ericof 
- Deploy GitHub Pages in its own job, after the job that uploads the site, so the deployment finds its artifact and a failed deployment can be re-run. @ericof 
- Publish the Storybook of the Aurora add-on to GitHub Pages, under `/storybook-aurora/`. Fix the changelog template of `collective.workflowmanager`, rename the news fragments numbered `<issue>.<n>.<type>` to `<issue>.<type>.<n>` so they link to their issue, and add the changelogs that a release copies to the `backend`, `volto` and `aurora` folders. @ericof 
- Remove the leftover files of the plonecli template: bobtemplate.cfg, .mrbob.ini, and .flake8, with the make add target that used them. @ericof 
- Rename the docs-live make target to docs-livehtml, add docs-screenshots to capture the documentation screenshots, and update the editor settings for the monorepo layout. @ericof 


#### Documentation

- Add a centred title and badges to the README. @Rampujitha-123 [#48](https://github.com/collective/workflow-manager/issues/48)
- List the prerequisites for development in the README. @praneegagajendran-hub [#50](https://github.com/collective/workflow-manager/issues/50)
- Rewrite the README and the documentation for the new repository layout, with guides to install Workflow Manager and edit a workflow, a reference of the REST API, and a contributing guide. @ericof [#52](https://github.com/collective/workflow-manager/issues/52)
- Document the Plone Aurora add-on: its installation, the differences in the editor, and how to develop and test it. @ericof 
- Present the Plone Aurora add-on and the shared core package in the README, with the installation for Plone Aurora and links to the documentation and both Storybooks. @ericof 
- Show early in the documentation that a site uses either the Volto or the Plone Aurora add-on, with cards on the index pages and screenshots of both control panels. @ericof
