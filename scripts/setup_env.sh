#!/usr/bin/env bash
set -e

# Run the python setup generator
python3 "$(dirname "$0")/setup_env.py" "$@"
