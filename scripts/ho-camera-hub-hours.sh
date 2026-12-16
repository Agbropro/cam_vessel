#!/bin/bash
set -euo pipefail

# Use the system timezone even if the user session overrides TZ.
unset TZ
hour=$(date +%H)
if (( 10#$hour >= 8 && 10#$hour < 17 )); then
    systemctl --user start ho-camera-hub.service
else
    systemctl --user stop ho-camera-hub.service
fi
