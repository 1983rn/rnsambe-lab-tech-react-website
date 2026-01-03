#!/bin/bash
# Build script for Render deployment

# Install dependencies
npm install

# Build the React application
npm run build

# Serve the built application
npm install -g serve
serve -s build -l 3000