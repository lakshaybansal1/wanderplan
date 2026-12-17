# WanderPlan

[Open the planner](https://lakshaybansal1.github.io/wanderplan/) · [Hosted planner and chat](https://wanderplan-trips.focaldog32.chatgpt.site/)

Plan a trip with destination search, live forecasts, suggested stops, walking or driving directions in Google Maps, a daily itinerary and a group budget.

## Getting started

Choose a destination or enter a place name. Pick the dates, group size, budget and interests. Review suggestions, check opening hours and add stops. Prices are entered manually. Use Export plan to keep a text copy.

## Sharing

Personal plans are stored in the current browser, separately for each website. Chat opens the hosted service after you select Continue to chat. The handoff uses a URL fragment containing the trip title, dates, stop names and times. Keep that URL private. After signing in, create a room and share its invitation only with your group. Signed-in visitors with the link can see the shared schedule and post messages. The organizer can publish updates or close the room.

## Development

GitHub Pages serves the docs directory on main. Run `python3 -m http.server 8080 --directory docs` for local UI development. The chat service runs separately on the hosted site using a Worker, site authentication and D1. This repository includes the service logic and schema. The hosted runtime and deployment configuration are managed separately. Run `node tests/rooms.mjs` with Node 24 for the SQLite integration tests.

Data providers include Open-Meteo, GeoNames, Photon, OpenStreetMap contributors and Wikipedia. Destination photos come from Unsplash.

An independent redesign by Lakshay Bansal based on the [ICSI 418 team project](https://github.com/Corey123457/ICSI418-Project).
