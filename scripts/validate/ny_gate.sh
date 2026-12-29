#!/bin/sh
# GitHub schedules run in UTC. Each job lists one cron for summer (UTC-4) and one for winter (UTC-5).
# Usage: ny_gate.sh "<cron that fired>" "<summer cron>" "<winter cron>". Prints run=true only for the one in season,
# so a job runs once a day at the intended New York time, and a delayed start does not change the answer.
case "$(TZ=America/New_York date +%z)" in -0400) want="$2";; *) want="$3";; esac
if [ -z "$1" ] || [ "$1" = "$want" ]; then echo "run=true"; else echo "run=false"; fi
