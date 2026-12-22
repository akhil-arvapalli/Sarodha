#!/bin/sh
# Starts the Sarodha site on this computer (macOS or Linux): sh run.sh
# First run installs the packages (a few minutes); later runs start at once.
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install version 22 or newer from https://nodejs.org and run this again."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing packages. This takes a few minutes the first time..."
  npm install || { echo "The install failed. Check your internet connection and run this again."; exit 1; }
fi

echo
echo "Starting the site at http://localhost:3000  (Ctrl+C to stop)"
echo
npm run dev
