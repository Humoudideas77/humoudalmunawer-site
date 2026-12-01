#!/bin/bash
# Read-only: count "@Cursor" mention tags (not emails) in our own workspace; research captures (l30-*) are other people's posts and are listed separately.
cd [box workspace root]
P='(?<![\w.])@[Cc]ursor\b(?!\.)'
G="-g !*.pdf -g !*.png -g !*.jpg -g !*.gguf -g !node_modules -g !.git -g !proof-cursor-tags-2026-12-01"
echo "own_workflow_files (.github/**, *.yml, *.yaml, issue/PR templates), all of [box workspace root]:"
rg -c -P "$P" $G -g '.github/**' -g '*.yml' -g '*.yaml' -g '*template*' . 2>/dev/null | wc -l
echo "own_code_and_docs excluding l30-* captures, social-engine/{approvals,ops,specialists,backups}:"
rg -l -P "$P" $G -g '!l30-*' -g '!social-engine/approvals' -g '!social-engine/ops' -g '!social-engine/specialists' -g '!social-engine/backups' . 2>/dev/null | wc -l
echo "research captures (other people's posts) with a tag:"
rg -l -P "$P" $G -g 'l30-*/**' . 2>/dev/null | wc -l
echo "social-engine notes (approvals/ops/specialists) files mentioning the tag:"
rg -l -P "$P" $G -g 'social-engine/approvals/**' -g 'social-engine/ops/**' -g 'social-engine/specialists/**' . 2>/dev/null | wc -l
