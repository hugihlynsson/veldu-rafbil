#!/bin/sh
# Brings this checkout up to origin/main when a session starts, since a merge
# on GitHub never reaches the local main by itself and a new worktree is cut
# from whatever the local main last saw. Whatever it prints is read by the agent.

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# Every worktree shares this setting, and an install on a branch from before
# the hook was tracked points it at husky's folder, which git skips in silence
# where it is missing
[ -x .husky/pre-commit ] && git config core.hooksPath .husky

git fetch --quiet origin main 2>/dev/null || {
  echo "Could not fetch origin/main; run git fetch before branching."
  exit 0
}

branch=$(git symbolic-ref --quiet --short HEAD) || exit 0
behind=$(git rev-list --count HEAD..origin/main)
ahead=$(git rev-list --count origin/main..HEAD)
clean=$([ -z "$(git status --porcelain --untracked-files=no)" ] && echo yes)

# Moving the main ref under a worktree that has it checked out would leave
# that worktree's files out of step with its branch.
if [ "$branch" != main ] &&
  ! git worktree list --porcelain | grep -qx 'branch refs/heads/main' &&
  git merge-base --is-ancestor main origin/main 2>/dev/null; then
  git update-ref refs/heads/main origin/main
fi

[ "$behind" -eq 0 ] && exit 0

if [ "$ahead" -eq 0 ] && [ "$clean" = yes ] &&
  git merge --ff-only --quiet origin/main 2>/dev/null; then
  echo "Fast-forwarded $branch to origin/main ($behind new commits merged on GitHub)."
elif [ "$ahead" -eq 0 ]; then
  echo "$branch is $behind commits behind origin/main but has uncommitted changes, so it was left alone. Bring it up to date before relying on what main contains."
else
  echo "$branch is $behind commits behind origin/main and has $ahead of its own. Rebase onto origin/main if the work depends on anything merged since."
fi
