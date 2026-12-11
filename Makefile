### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -O inherit_errexit -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))
GIT_FOLDER=$(CURRENT_DIR)/.git

# Settings of the repository, from repository.toml
REPOPLONE ?= uvx --prerelease=allow repoplone
REPOSITORY_SETTINGS := $(shell $(REPOPLONE) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# $(call component,<component name>,<key>): one value of a component
component = $(call setting,.components[] | select(.name == "$(1)") | .$(2))

PROJECT_NAME := $(call setting,.name)
STACK_NAME=${PROJECT_NAME}
# The hostnames of the local stack, as docker-compose.yml reads them
export STACK_BASE_HOSTNAME ?= $(PROJECT_NAME).localhost
export STACK_VOLTO_HOSTNAME ?= $(STACK_BASE_HOSTNAME)
COMPOSE := docker compose -f docker-compose.yml

IMAGE_NAME_PREFIX := $(call setting,.container_images_prefix)
BACKEND_IMAGE_NAME := $(call component,backend,image_name)
VOLTO_IMAGE_NAME := $(call component,volto,image_name)

# Environment variables to be exported
export PLONE_VERSION := $(call component,backend,base_package_version)
export VOLTO_VERSION := $(call component,volto,volto_version)
export AURORA_VERSION := $(call component,aurora,base_package_version)

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

.PHONY: all
all: install

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help: ## This help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'


.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "Debug settings"
	@echo "PROJECT_NAME: $(PROJECT_NAME)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "VOLTO_VERSION: $(VOLTO_VERSION)"
	@echo "IMAGE_NAME_PREFIX: $(IMAGE_NAME_PREFIX)"
	@echo "BACKEND_IMAGE_NAME: $(BACKEND_IMAGE_NAME)"
	@echo "VOLTO_IMAGE_NAME: $(VOLTO_IMAGE_NAME)"

###########################################
# Volto frontend (port 3000, site /volto)
###########################################
.PHONY: volto-install
volto-install:  ## Install the Volto frontend
	$(MAKE) -C "./volto/" install

.PHONY: volto-build
volto-build:  ## Build the Volto frontend
	$(MAKE) -C "./volto/" build

.PHONY: volto-start
volto-start:  ## Start the Volto frontend on port 3000
	$(MAKE) -C "./volto/" start

.PHONY: volto-test
volto-test:  ## Test the Volto add-on
	@echo "Test Volto"
	$(MAKE) -C "./volto/" ci-test

###########################################
# Aurora frontend (port 3100, site /aurora)
###########################################
.PHONY: aurora-install
aurora-install:  ## Install the Aurora frontend
	$(MAKE) -C "./aurora/" install

.PHONY: aurora-build
aurora-build:  ## Build the Aurora frontend
	$(MAKE) -C "./aurora/" build

.PHONY: aurora-start
aurora-start:  ## Start the Aurora frontend on port 3100
	$(MAKE) -C "./aurora/" start

.PHONY: aurora-test
aurora-test:  ## Test the Aurora add-on
	@echo "Test Aurora"
	$(MAKE) -C "./aurora/" ci-test

###########################################
# Backend
###########################################
.PHONY: backend-install
backend-install:  ## Create virtualenv and install Plone
	$(MAKE) -C "./backend/" install
	$(MAKE) backend-create-site

.PHONY: backend-build
backend-build:  ## Build Backend
	$(MAKE) -C "./backend/" install

.PHONY: backend-create-site
backend-create-site: ## Create the volto Plone site with its example content
	$(MAKE) -C "./backend/" create-site

.PHONY: backend-update-example-content
backend-update-example-content: ## Export example content inside package
	$(MAKE) -C "./backend/" update-example-content

.PHONY: backend-start
backend-start: ## Start Plone Backend
	$(MAKE) -C "./backend/" start

.PHONY: backend-test
backend-test:  ## Test backend codebase
	@echo "Test backend"
	$(MAKE) -C "./backend/" test

###########################################
# Environment
###########################################
.PHONY: install
install:  ## Install
	@echo "Install Backend & Frontend"
	$(MAKE) backend-install
	$(MAKE) volto-install
	$(MAKE) aurora-install

.PHONY: clean
clean:  ## Clean installation
	@echo "Clean installation"
	$(MAKE) -C "./backend/" clean
	$(MAKE) -C "./volto/" clean
	$(MAKE) -C "./aurora/" clean

###########################################
# QA
###########################################
.PHONY: format
format:  ## Format codebase
	@echo "Format the codebase"
	$(MAKE) -C "./backend/" format
	$(MAKE) -C "./volto/" format
	$(MAKE) -C "./aurora/" format

.PHONY: lint
lint:  ## Lint codebase
	@echo "Lint the codebase"
	$(MAKE) -C "./backend/" lint
	$(MAKE) -C "./volto/" lint
	$(MAKE) -C "./aurora/" lint

.PHONY: check
check:  format lint ## Lint and Format codebase

###########################################
# i18n
###########################################
.PHONY: i18n
i18n:  ## Update locales
	@echo "Update locales"
	$(MAKE) -C "./backend/" i18n
	$(MAKE) -C "./volto/" i18n
	$(MAKE) -C "./aurora/" i18n

###########################################
# Testing
###########################################
.PHONY: test
test:  backend-test volto-test aurora-test ## Test codebase

###########################################
# Documentation
###########################################
.PHONY: docs-install
docs-install:  ## Install documentation dependencies
	$(MAKE) -C "./docs/" install

.PHONY: docs-build
docs-build:  ## Build documentation
	$(MAKE) -C "./docs/" html

.PHONY: docs-livehtml
docs-livehtml:  ## Rebuild documentation on changes, with live-reload in the browser
	$(MAKE) -C "./docs/" livehtml

.PHONY: docs-vale
docs-vale:  ## Check documentation with Vale
	$(MAKE) -C "./docs/" vale

.PHONY: docs-screenshots
docs-screenshots:  ## Capture the documentation screenshots; needs the backend, Volto and Aurora running
	uv run --script docs/scripts/capture_screenshots.py

.PHONY: storybook-start
storybook-start:  ## Start Storybook
	$(MAKE) -C "./volto/" storybook-start

.PHONY: storybook-build
storybook-build:  ## Build Storybook
	$(MAKE) -C "./volto/" storybook-build

###########################################
# Container images
###########################################
.PHONY: build-images
build-images:  ## Build container images
	@echo "Build"
	$(MAKE) -C "./backend/" build-image
	$(MAKE) -C "./volto/" build-image
	$(MAKE) -C "./aurora/" build-image

###########################################
# Local Stack
###########################################
.PHONY: stack-create-site
stack-create-site:  ## Local Stack: Create a new site
	@echo "Create a new site in the local Docker stack"
	@echo "(Stack must not be running already.)"
	@$(COMPOSE) run backend ./docker-entrypoint.sh create-site

.PHONY: stack-build
stack-build:  ## Local Stack: Build the images from this checkout
	@echo "Build the images of the local Docker stack"
	@$(COMPOSE) build

.PHONY: stack-start
stack-start:  ## Local Stack: Start Services, with the published images (built if missing)
	@echo "Start local Docker stack"
	@$(COMPOSE) up -d
	@echo "Now visit: http://$(STACK_VOLTO_HOSTNAME)"

.PHONY: stack-status
stack-status:  ## Local Stack: Check Status
	@echo "Check the status of the local Docker stack"
	@$(COMPOSE) ps

.PHONY: stack-stop
stack-stop:  ##  Local Stack: Stop Services
	@echo "Stop local Docker stack"
	@$(COMPOSE) stop

.PHONY: stack-rm
stack-rm:  ## Local Stack: Remove Services and Volumes
	@echo "Remove local Docker stack"
	@$(COMPOSE) down
	@echo "Remove local volume data"
	@docker volume rm $(PROJECT_NAME)_vol-site-data

###########################################
# Acceptance
###########################################
.PHONY: acceptance-backend-start
acceptance-backend-start: ## Start the acceptance backend on port 55001
	@echo "Start acceptance backend"
	$(MAKE) -C "./backend/" acceptance-backend-start

.PHONY: acceptance-volto-dev-start
acceptance-volto-dev-start: ## Start the Volto frontend for acceptance tests
	@echo "Start acceptance Volto frontend"
	$(MAKE) -C "./volto/" acceptance-frontend-dev-start

.PHONY: acceptance-volto-test
acceptance-volto-test: ## Start the Volto acceptance tests (Playwright) in interactive mode
	@echo "Start Volto acceptance tests in interactive mode"
	$(MAKE) -C "./volto/" acceptance-test

# Build Docker images
.PHONY: acceptance-frontend-image-build
acceptance-frontend-image-build:
	@echo "Build acceptance frontend image"
	@docker build . -t $(VOLTO_IMAGE_NAME):acceptance -f volto/Dockerfile --build-arg VOLTO_VERSION=$(VOLTO_VERSION)

.PHONY: acceptance-backend-image-build
acceptance-backend-image-build:
	@echo "Build acceptance backend image"
	@docker build . -t $(BACKEND_IMAGE_NAME):acceptance -f backend/Dockerfile.acceptance --build-arg PLONE_VERSION=$(PLONE_VERSION)

.PHONY: acceptance-images-build
acceptance-images-build: ## Build Acceptance frontend/backend images
	$(MAKE) acceptance-backend-image-build
	$(MAKE) acceptance-frontend-image-build

.PHONY: acceptance-frontend-container-start
acceptance-frontend-container-start:
	@echo "Start acceptance frontend"
	@docker run --rm -p 3000:3000 --name $(PROJECT_NAME)-frontend-acceptance --link $(PROJECT_NAME)-backend-acceptance:backend -e RAZZLE_DEV_PROXY_API_PATH=http://backend:55001/plone -d $(VOLTO_IMAGE_NAME):acceptance

.PHONY: acceptance-backend-container-start
acceptance-backend-container-start:
	@echo "Start acceptance backend"
	@docker run --rm -p 55001:55001 --name $(PROJECT_NAME)-backend-acceptance -d $(BACKEND_IMAGE_NAME):acceptance

.PHONY: acceptance-containers-start
acceptance-containers-start: ## Start Acceptance containers
	$(MAKE) acceptance-backend-container-start
	$(MAKE) acceptance-frontend-container-start

.PHONY: acceptance-containers-stop
acceptance-containers-stop: ## Stop Acceptance containers
	@echo "Stop acceptance containers"
	@docker stop $(PROJECT_NAME)-frontend-acceptance
	@docker stop $(PROJECT_NAME)-backend-acceptance

.PHONY: ci-acceptance-test
ci-acceptance-test:
	@echo "Run acceptance tests in CI mode"
	$(MAKE) acceptance-containers-start
	pnpm dlx wait-on --httpTimeout 20000 http-get://localhost:55001/plone http://localhost:3000
	$(MAKE) -C "./volto/" ci-acceptance-test
	$(MAKE) acceptance-containers-stop
