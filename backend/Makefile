### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -O inherit_errexit -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

# Python checks
UV?=uv

# installed?
ifeq (, $(shell which $(UV) ))
  $(error "UV=$(UV) not found in $(PATH)")
endif

# Settings of the repository, from repository.toml
REPOPLONE ?= uvx --prerelease=allow repoplone
REPOSITORY_SETTINGS := $(shell $(REPOPLONE) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# This folder is the `backend` component
COMPONENT := .components[] | select(.name == "backend")
# The add-on the component installs
ADDON := .packages[] | select(.components | index("backend"))

IMAGE_TAG=latest
IMAGE_NAME_PREFIX := $(call setting,$(COMPONENT) | .image_name)
IMAGE_NAME=$(IMAGE_NAME_PREFIX):$(IMAGE_TAG)

BACKEND_FOLDER=$(shell dirname $(realpath $(firstword $(MAKEFILE_LIST))))
REPOSITORY_FOLDER=$(realpath $(BACKEND_FOLDER)/..)

# The demo project in this folder, and the add-on it installs
PACKAGE_NAME := demo
ADDON_NAME := $(call setting,$(ADDON) | .name)
ADDON_FOLDER := $(call setting,$(ADDON) | .path)

# One Plone site per frontend, each with its own example content
PLONE_SITES := volto
EXAMPLE_CONTENT_FOLDER := src/$(PACKAGE_NAME)/setuphandlers

# The virtual environment is at the root of the repository
VENV_FOLDER=$(REPOSITORY_FOLDER)/.venv
export VIRTUAL_ENV=$(VENV_FOLDER)
BIN_FOLDER=$(VENV_FOLDER)/bin

# Environment variables to be exported
export PYTHONWARNINGS := ignore
export DOCKER_BUILDKIT := 1
export PYTHON_VERSION := 3.13
export PLONE_VERSION := $(call setting,$(COMPONENT) | .base_package_version)

ifdef CI
UV_VENV_ARGS :=
else
UV_VENV_ARGS := --python=$(PYTHON_VERSION)
endif


all: build

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help: ## This help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'


.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "PACKAGE_NAME: $(PACKAGE_NAME)"
	@echo "ADDON_NAME: $(ADDON_NAME)"
	@echo "ADDON_FOLDER: $(ADDON_FOLDER)"
	@echo "VENV_FOLDER: $(VENV_FOLDER)"
	@echo "PLONE_SITES: $(PLONE_SITES)"
	@echo "EXAMPLE_CONTENT_FOLDER: $(EXAMPLE_CONTENT_FOLDER)"
	@echo "IMAGE_NAME_PREFIX: $(IMAGE_NAME_PREFIX)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"


requirements-mxdev.txt: pyproject.toml mx.ini ## Generate constraints file
	@echo "$(GREEN)==> Generate constraints file$(RESET)"
	@echo '-c https://dist.plone.org/release/$(PLONE_VERSION)/constraints.txt' > requirements.txt
	@uvx 'mxdev[uv]' -c mx.ini

$(VENV_FOLDER): requirements-mxdev.txt ## Install dependencies
	@echo "$(GREEN)==> Install environment$(RESET)"
	@if [[ -d "$(VENV_FOLDER)" ]]; then echo "$(YELLOW)==> Environment already exists at $(VENV_FOLDER)$(RESET)"; else uv venv $(UV_VENV_ARGS) $(VENV_FOLDER); fi
	@uv pip install -r requirements-mxdev.txt

.PHONY: sync
sync: $(VENV_FOLDER) ## Sync project dependencies
	@echo "$(GREEN)==> Sync project dependencies$(RESET)"
	@uv pip install -r requirements-mxdev.txt

instance/etc/zope.ini instance/etc/zope.conf: instance.yaml ## Create instance configuration
	@echo "$(GREEN)==> Create instance configuration$(RESET)"
	@uvx cookiecutter -f --no-input -c 2.4.1 --config-file instance.yaml gh:plone/cookiecutter-zope-instance

.PHONY: config
config: instance/etc/zope.ini

.PHONY: install
install: $(VENV_FOLDER) config ## Install Plone and dependencies

.PHONY: clean
clean: ## Clean installation and instance
	@echo "$(RED)==> Cleaning environment and build$(RESET)"
	@rm -rf $(VENV_FOLDER) pyvenv.cfg .installed.cfg instance/etc .pytest_cache .ruff_cache constraints* requirements*

.PHONY: remove-data
remove-data: ## Remove all content
	@echo "$(RED)==> Removing all content$(RESET)"
	rm -rf $(VENV_FOLDER) instance/var

.PHONY: start
start: $(VENV_FOLDER) instance/etc/zope.ini ## Start a Plone instance on localhost:8080
	@$(BIN_FOLDER)/runwsgi instance/etc/zope.ini

.PHONY: console
console: $(VENV_FOLDER) instance/etc/zope.ini ## Start a console into a Plone instance
	@$(BIN_FOLDER)/zconsole debug instance/etc/zope.conf

.PHONY: create-site
create-site: $(VENV_FOLDER) instance/etc/zope.ini ## Create the volto site from scratch
	@$(BIN_FOLDER)/zconsole run instance/etc/zope.conf ./scripts/create_site.py

# Example Content
.PHONY: update-example-content
update-example-content: $(VENV_FOLDER) ## Export the example content of each site inside the demo package
	@for site in $(PLONE_SITES); do \
		folder=$(EXAMPLE_CONTENT_FOLDER)/$${site}; \
		echo "$(GREEN)==> Export example content of $${site} into $${folder} $(RESET)"; \
		if [ -d $${folder}/content ]; then rm -r $${folder:?}/* ; fi; \
		$(BIN_FOLDER)/plone-exporter instance/etc/zope.conf $${site} $${folder}; \
	done

# QA
# Each tool runs inside the folder it checks: ruff resolves the globs of
# `per-file-ignores` against the current directory, not the config file.
.PHONY: lint
lint: ## Check code base according to Plone standards
	@echo "$(GREEN)==> Lint codebase$(RESET)"
	@for folder in $(BACKEND_FOLDER) $(ADDON_FOLDER); do \
		echo "$(GREEN)==> Lint $${folder}$(RESET)"; \
		(cd $${folder} && \
			uvx ruff@latest check --no-fix . && \
			uvx ruff@latest format --check . && \
			uvx pyroma@latest -d . && \
			uvx check-python-versions@latest . && \
			uvx --python '>=3.11' --from 'zpretty>=5.0.0' zpretty --check src) || exit 1; \
	done

.PHONY: format
format: ## Check and fix code base according to Plone standards
	@echo "$(GREEN)==> Format codebase$(RESET)"
	@for folder in $(BACKEND_FOLDER) $(ADDON_FOLDER); do \
		echo "$(GREEN)==> Format $${folder}$(RESET)"; \
		(cd $${folder} && \
			uvx ruff@latest check --select I --fix . && \
			uvx ruff@latest format . && \
			uvx --python '>=3.11' --from 'zpretty>=5.0.0' zpretty -i src) || exit 1; \
	done

# i18n
.PHONY: i18n
i18n: $(VENV_FOLDER) ## Update the locales of the add-on
	@echo "$(GREEN)==> Updating locales$(RESET)"
	@$(BIN_FOLDER)/python -m $(ADDON_NAME).locales

# Tests
.PHONY: test
test: test-addon test-demo ## Run the tests of the add-on and of the demo project

.PHONY: test-addon
test-addon: $(VENV_FOLDER) ## Run the tests of the add-on
	@echo "$(GREEN)==> Test $(ADDON_NAME)$(RESET)"
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/pytest

.PHONY: test-demo
test-demo: $(VENV_FOLDER) ## Run the tests of the demo project
	@echo "$(GREEN)==> Test $(PACKAGE_NAME)$(RESET)"
	@$(BIN_FOLDER)/pytest

.PHONY: test-coverage
test-coverage: $(VENV_FOLDER) ## Run the tests of the add-on with coverage
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/pytest --cov=$(ADDON_NAME) --cov-report term-missing

# Build Docker images
.PHONY: build-image
build-image:  ## Build Docker Images
	@docker build $(REPOSITORY_FOLDER) -t $(IMAGE_NAME) -f Dockerfile --build-arg PLONE_VERSION=$(PLONE_VERSION)

# Acceptance tests
# The Playwright fixture resets the site through RobotRemote before and after
# each test.
.PHONY: acceptance-backend-start
acceptance-backend-start: ## Start backend acceptance server
	ZSERVER_HOST=0.0.0.0 ZSERVER_PORT=55001 $(BIN_FOLDER)/robot-server $(PACKAGE_NAME).testing.ACCEPTANCE_TESTING

.PHONY: acceptance-image-build
acceptance-image-build:  ## Build Docker Images
	@docker build $(REPOSITORY_FOLDER) -t $(IMAGE_NAME_PREFIX)-acceptance:$(IMAGE_TAG) -f Dockerfile.acceptance --build-arg PLONE_VERSION=$(PLONE_VERSION)

## Add bobtemplates features (check bobtemplates.plone's documentation to get the list of available features)
add: $(VENV_FOLDER)
	@uvx plonecli add $(filter-out $@,$(MAKECMDGOALS))
