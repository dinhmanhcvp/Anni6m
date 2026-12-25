#!/bin/bash
# Dựng rồi đẩy bản đã dựng sẵn lên nhánh ban-chay-thu (ghi đè nhánh đó).
set -e
cd "$(dirname "$0")/../.." && npm run build 2>&1 | grep -iE "error|built"
T=$(mktemp -d); export GIT_INDEX_FILE=$T/index; git read-tree --empty; git --work-tree=dist add -f -A .
C=$(git commit-tree "$(git write-tree)" -m "Bản đã dựng sẵn để thử trên điện thoại

Co-Authored-By: Claude <noreply@anthropic.com>")
unset GIT_INDEX_FILE; git push -f origin "$C:refs/heads/ban-chay-thu" 2>&1 | tail -1; echo "$C"
