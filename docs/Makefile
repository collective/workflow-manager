# Makefile for Sphinx documentation
.DEFAULT_GOAL   = help
SHELL           = bash

# You can set these variables from the command line.
SPHINXOPTS      ?=
PAPER           ?=

# Internal variables.
GREEN=`tput setaf 2`
RESET=`tput sgr0`
# The virtual environment is the one of the repository, at its root. The
# backend installs it, with the docs extra of the demo project (see mx.ini).
REPOSITORY_FOLDER := $(realpath $(CURDIR)/..)
BACKEND_FOLDER  := $(REPOSITORY_FOLDER)/backend
VENV_FOLDER     := $(REPOSITORY_FOLDER)/.venv
BIN_FOLDER      := $(VENV_FOLDER)/bin
SPHINXBUILD     = $(BIN_FOLDER)/sphinx-build
DOCS_DIR        = ./docs/
BUILDDIR        = ./_build
PAPEROPT_a4     = -D latex_paper_size=a4
PAPEROPT_letter = -D latex_paper_size=letter
ALLSPHINXOPTS   = -d $(BUILDDIR)/doctrees $(PAPEROPT_$(PAPER)) $(SPHINXOPTS) $(DOCS_DIR)
VALEFILES       := $(shell find $(DOCS_DIR) -type f -name "*.md" -print)
VALEOPTS        ?=

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help:  # This help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'


# environment management
# The backend installs Plone, the add-on and the documentation tools together,
# within the Plone constraints, so the docs never strip a development environment.
$(SPHINXBUILD):
	@$(MAKE) -C $(BACKEND_FOLDER) install

.PHONY: install
install:  ## Install the backend project, with the docs extra, in the repository virtual environment
	@$(MAKE) -C $(BACKEND_FOLDER) install


.PHONY: init
init: clean clean-python install  ## Clean docs build directory and leftovers, and reinstall the virtual environment

.PHONY: clean
clean:  ## Clean docs build directory
	rm -rf $(BUILDDIR)/

# The virtual environment at the repository root is shared with the backend:
# remove it with `make -C backend clean`. This removes what an older layout left here.
.PHONY: clean-python
clean-python: clean
	rm -rf .venv/
	rm -rf *.egg-info
# /environment management


# documentation builders
.PHONY: html
html: $(SPHINXBUILD)  ## Build html
	@$(SPHINXBUILD) -b html $(ALLSPHINXOPTS) $(BUILDDIR)/html
	@echo
	@echo "Build finished. The HTML pages are in $(BUILDDIR)/html."

.PHONY: livehtml
livehtml: $(SPHINXBUILD)  ## Rebuild Sphinx documentation on changes, with live-reload in the browser
	@$(BIN_FOLDER)/sphinx-autobuild \
		--ignore "*.swp" \
		--port 8050 \
		-b html $(DOCS_DIR) "$(BUILDDIR)/html" $(SPHINXOPTS) $(O)

.PHONY: dirhtml
dirhtml: $(SPHINXBUILD)
	@$(SPHINXBUILD) -b dirhtml $(ALLSPHINXOPTS) $(BUILDDIR)/dirhtml
	@echo
	@echo "Build finished. The HTML pages are in $(BUILDDIR)/dirhtml."

.PHONY: singlehtml
singlehtml: $(SPHINXBUILD)
	@$(SPHINXBUILD) -b singlehtml $(ALLSPHINXOPTS) $(BUILDDIR)/singlehtml
	@echo
	@echo "Build finished. The HTML page is in $(BUILDDIR)/singlehtml."

.PHONY: text
text: $(SPHINXBUILD)
	@$(SPHINXBUILD) -b text $(ALLSPHINXOPTS) $(BUILDDIR)/text
	@echo
	@echo "Build finished. The text files are in $(BUILDDIR)/text."

.PHONY: changes
changes: $(SPHINXBUILD)
	@$(SPHINXBUILD) -b changes $(ALLSPHINXOPTS) $(BUILDDIR)/changes
	@echo
	@echo "The overview file is in $(BUILDDIR)/changes."

.PHONY: build
build: html  ## Build documentation in HTML format

# /documentation builders


# test
.PHONY: linkcheck
linkcheck: $(SPHINXBUILD)  ## Run linkcheck
	@$(SPHINXBUILD) -b linkcheck $(ALLSPHINXOPTS) $(BUILDDIR)/linkcheck
	@echo
	@echo "Link check complete; look for any errors in the above output " \
		"or in $(BUILDDIR)/linkcheck/ ."

.PHONY: linkcheckbroken
linkcheckbroken: $(SPHINXBUILD)  ## Run linkcheck and show only broken links
	@$(SPHINXBUILD) -b linkcheck $(ALLSPHINXOPTS) $(BUILDDIR)/linkcheck | GREP_COLORS='0;31' grep -wi "broken\|redirect" --color=always | GREP_COLORS='0;31' grep -vi "https://github.com/plone/volto/issues/" --color=always && if test $$? = 0; then exit 1; fi || test $$? = 1
	@echo
	@echo "Link check complete; look for any errors in the above output " \
		"or in $(BUILDDIR)/linkcheck/ ."

.PHONY: doctest
doctest: $(SPHINXBUILD)  ## Test snippets in the documentation
	@$(SPHINXBUILD) -b doctest $(ALLSPHINXOPTS) $(BUILDDIR)/doctest
	@echo "Testing of doctests in the sources finished, look at the " \
	      "results in $(BUILDDIR)/doctest/output.txt."

.PHONY: vale
vale: $(SPHINXBUILD)  ## Run Vale style, grammar, and spell checks
	@$(BIN_FOLDER)/vale sync
	@$(BIN_FOLDER)/vale --no-wrap $(VALEOPTS) $(VALEFILES)
	@echo "Vale is finished; look for any errors in the above output."
	@echo

.PHONY: test
test: clean vale linkcheckbroken doctest  ## Clean docs build, then run vale, linkcheckbroken, and doctest

.PHONY: all
all: clean vale linkcheckbroken html  ## Clean docs build, then run linkcheckbroken, and build html
# /test
