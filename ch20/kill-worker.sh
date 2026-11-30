#!/bin/sh
# Kill the worker while a damage claim is mid-workflow, restart it,
# and watch the run and the job recover. Run with the stack up.
ID="e-1003-kill-$$"
sql() { docker compose exec -T db psql -U pickle -d pickle -Atc "$1"; }

sed "s/e-1003/$ID/" data/emails/e-1003.json |
  curl -s -X POST localhost:7200/inbound-email -d @- > /dev/null

# Wait until the workflow has stored its first snapshot, then kill.
until [ "$(sql "select count(*) from mastra_workflow_snapshot
                where run_id = 'claim-$ID'")" = 1 ]; do sleep 0.2; done
docker compose kill worker > /dev/null 2>&1
echo "killed. run:" \
  "$(sql "select snapshot::json->>'status' from mastra_workflow_snapshot
          where run_id = 'claim-$ID'")" \
  " job: $(sql "select state from pgboss.job where data->>'messageId'
                = '$ID'")"

docker compose up -d worker > /dev/null 2>&1
until [ "$(sql "select status from inbound_messages
                where message_id = '$ID'")" = awaiting_approval ]; do
  sleep 2
done
echo "recovered. run:" \
  "$(sql "select snapshot::json->>'status' from mastra_workflow_snapshot
          where run_id = 'claim-$ID'")" \
  " job: $(sql "select state || ', retries ' || retry_count
                from pgboss.job where data->>'messageId' = '$ID'")"
