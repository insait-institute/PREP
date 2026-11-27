#!/usr/bin/env bash
# Local preview with byte ranges (video needs them). Bound to 127.0.0.1 unless ADDR is set.
set -euo pipefail
exec python3 "$(dirname "$0")/serve.py" "${PORT:-8000}" "${ADDR:-127.0.0.1}"
