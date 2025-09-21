#!/bin/bash

echo "Uruchamianie baz danych i cache..."
docker-compose up -d db-postgres db-mongo redis

echo "Start mikroserwisów Node.js..."
(cd api/user-service && PORT=3001 npm install && npm run dev &) 
(cd api/size-profile-service && PORT=3002 npm install && npm run dev &)
(cd api/sharing-service && PORT=3003 npm install && npm run dev &)

echo "Start mikroserwisu AI (Python)..."
(cd api/ai-service && pip install -r requirements.txt && uvicorn main:app --reload --port 3004 &)

echo "Start aplikacji mobilnej (Expo)..."
(cd mobile && npm install && npm run ios &)

echo "Wszystkie komponenty uruchomione."