# Legacy helpers for local builds and publishing to the UH Unix web directory.
# The automated deployment workflow is defined in .github/workflows/deploy.yml.

WEBSITE_DIR        = $(abspath $(dir $(lastword $(MAKEFILE_LIST))))
MKFILES            = $(shell find -L $(WEBSITE_DIR) -maxdepth 1 -mindepth 1 -type f -name "*.mk" | sort)
-include $(MKFILES)

# Local source directories
SEARCH_DIR         = ${HOME} ${HOME}/Projects
RESEARCH_DIR       = $(shell find -L $(SEARCH_DIR)  -type d -maxdepth 1 -mindepth 1 -name "research" 2>/dev/null)
TEACHING_DIR       = $(shell find -L $(SEARCH_DIR)  -type d -maxdepth 1 -mindepth 1 -name "teaching" 2>/dev/null)
STUDENTS_DIR       = $(shell find -L $(SEARCH_DIR)  -type d -maxdepth 1 -mindepth 1 -name "students" 2>/dev/null)

PROJECT_DIRS       = $(shell find -L $(RESEARCH_DIR) $(STUDENTS_DIR) -maxdepth 1 -mindepth 1 -type d 2>/dev/null)
COURSE_DIRS        = $(shell find -L $(TEACHING_DIR) -maxdepth 1 -mindepth 1 -type d 2>/dev/null)

WEBSITE_SRC        = $(WEBSITE_DIR)/public
WEBSITE_DES        = ~/public_html

# Legacy UH Unix publishing destination
SSH_HOST           = uhunix.hawaii.edu
SSH_PORT           = 22
SSH_USER           = yaozheng
RSYNC_PATH         = /usr/bin/rsync

# Legacy S3 destination (not used by the targets below)
S3_BUCKET          = s3://gustybear-websites

# Rebuild the public directory and refresh Hugo modules
.PHONY : build_webpages
build_webpages:
	# @academic import --overwrite --bibtex ./content/publication/yao-zheng.bib
	# @academic import --bibtex ./content/publication/yao-zheng.bib
	# @git submodule update --init --recursive --remote
	@rm -rf $(WEBSITE_SRC)
	@find . -name "Icon?" -exec rm {} \;
	@hugo mod clean
	@hugo mod get -u
	@hugo

# Build and sync the website to the UH Unix public_html directory
.PHONY : publish_webpages
publish_webpages: build_webpages
publish_webpages:
	@rsync -urzP --delete --rsync-path=$(RSYNC_PATH) $(WEBSITE_SRC)/ $(SSH_USER)@$(SSH_HOST):$(WEBSITE_DES)

# Publish the website and each local project or course directory
.PHONY : publish
publish: publish_webpages
	@for dir in $(PROJECT_DIRS) $(COURSE_DIRS); do \
		(echo "Entering $$dir."; $(MAKE) -C $$dir publish); \
	done

# Reserved target for local file links
.PHONY : link_files
link_files: ;

# Legacy helper for creating and pushing a new GitHub repository
# Run 'git config --global github.user <username>' to set username.
# Run 'git config --global github.token <token>' to set security token.
GITHUB_USER        = $(shell git config --global --includes github.user)
GITHUB_TOKEN       = :$(shell git config --global --includes github.token)
GITHUB_API_URL     = https://api.github.com/user/repos
GITHUB_REPO_URL    = git@github.com:$(GITHUB_USER)/$(notdir $(WEBSITE_DIR)).git

.PHONY : github_mk
github_mk:
ifdef GITHUB_USER
	@curl -i -u "$(GITHUB_USER)$(GITHUB_TOKEN)" \
		$(GITHUB_API_URL) \
		-d '{ "name" : "$(notdir $(WEBSITE_DIR))", "private" : true }'
	@git init
	@git add -A
	@git commit -m "First commit"
	@git remote add origin $(GITHUB_REPO_URL)
	@git push -u origin master
	@find $(WEBSITE_DIR) -type f -name "inputs.mk" \
		-exec sed -i.bak 's|\(^GITHUB_REPO[ ]\{1,\}=$$\)|\1 $(GITHUB_REPO_URL)|g' {} \;
	@find $(WEBSITE_DIR) -type f -name '*.bak' -exec rm -f {} \;
endif

# Print a Make variable for local debugging
print-%:
	@echo '$*=$($*)'
