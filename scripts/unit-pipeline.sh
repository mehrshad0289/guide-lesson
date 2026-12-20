#!/bin/bash
# unit-pipeline.sh <day> <unit-title> — verify, build battery, commit, push (فاز ۱۲)
# اعمال ارتقا قبل از این اسکریپت، یک‌بار و دستی انجام شود (apply-upgrade غیر idempotent است).
set -e
cd /home/z/my-project/guide-lesson
DAY=$1
TITLE=$2
DAYNUM=${DAY#day-}

echo "=== verify $DAY (content protection) ==="
node scripts/verify-upgrade.mjs "$DAY"

echo "=== build battery ==="
npm run build > "/tmp/build-${DAY}.log" 2>&1
echo "build: OK $(grep -o 'precache: [0-9]* آدرس ([0-9]*KB' /tmp/build-${DAY}.log | tail -1)"
npm run typecheck
npm run lint
npm run qa > "/tmp/qa-${DAY}.log" 2>&1 && echo "qa: PASS"

echo "=== commit & push ==="
git add "scripts/upgrade-content-day${DAYNUM}.mjs" "steps/${DAY}/"
git commit -q -m "phase-12 ${TITLE}: ${DAY} learning-experience upgrade (10 sheets, additive per chapter 23.2)"
echo "COMMIT: $(git rev-parse --short HEAD)"
PUSHED=0
for i in 1 2 3; do
  OUT=$(git push "https://x-access-token:${GH_TOKEN}@github.com/mehrshad0289/guide-lesson.git" main 2>&1) && { echo "$OUT" | tail -1; PUSHED=1; break; }
  echo "push try $i failed: $OUT"; sleep 2
done
[ "$PUSHED" = "1" ] || { echo PUSH_FAILED; exit 1; }
git fetch origin main -q
echo "REMOTE_HEAD: $(git rev-parse --short origin/main)"
