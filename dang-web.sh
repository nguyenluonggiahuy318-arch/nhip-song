#!/bin/sh
# Đưa docs/ của lần lưu mới nhất lên nhánh gh-pages
set -e
git fetch -q origin +refs/heads/gh-pages:refs/remotes/origin/gh-pages
moi=$(printf 'Đặt web từ %s\n' "$(git rev-parse --short HEAD)" | git commit-tree HEAD:docs -p origin/gh-pages)
git push origin "$moi:refs/heads/gh-pages"
