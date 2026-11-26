#!/bin/sh
case "$1" in
  *sername*) echo "x-access-token" ;;
  *assword*) cat /tmp/gh_token.txt ;;
esac
