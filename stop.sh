#!/bin/bash

echo "Zatrzymywanie mikroserwisów Node.js i Python..."
pkill -f "npm run dev"
pkill -f "uvicorn main:app"

echo "Zatrzymywanie aplikacji mobilnej Expo..."
pkill -f "expo"

echo "Zatrzymywanie baz danych i cache (Docker)..."
docker-compose down

echo "Wszystko zatrzymane."