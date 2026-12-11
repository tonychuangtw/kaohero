#!/bin/bash
[ -f "/home/tony/.cache/kaohero/work/release-test/DEPLOY_FAIL" ] && exit 1
rsync -a --delete --exclude .git --exclude img ./ "/home/tony/.cache/kaohero/work/release-test/site/"
