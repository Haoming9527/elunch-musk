#!/usr/bin/env bash
set -euo pipefail

SERVICE_NAME="elunch-musk"
REGION="${REGION:-asia-southeast1}"

ARGS=(
  run deploy "${SERVICE_NAME}"
  --source .
  --region "${REGION}"
  --allow-unauthenticated
  --timeout 3600
  --session-affinity
  --min-instances 0
  --max-instances 3
)

if [[ -n "${GCP_PROJECT:-}" ]]; then
  ARGS+=(--project "${GCP_PROJECT}")
fi

exec gcloud "${ARGS[@]}"
