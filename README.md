# Shape Designer (Full-Stack)

This is a full-stack Shape Designer web application where u can draw simple geometric shapes, change their dimensions, see calculated properties and save/update/delete shapes in a MySQL database.

The project is built with a React frontend (Canvas rendering) and a Spring Boot backend exposing a REST API.

---

## What you can do
- Choose a shape: **Rectangle**, **Circle**, **Triangle**
- Change dimensions live and u can see the shape update on the canvas
- View calculated properties (Area)
- Save shapes to the database
- Edit saved shapes and update them
- Delete saved shapes
- App includes default seeded shapes:
  - Default Rectangle (100×100)
  - Default Circle (radius 50)
  - Default Triangle (100×80)

---

## Tech Stack
- **Frontend:** React + HTML5 Canvas
- **Backend:** Java Spring Boot + Spring Web + Spring Data JPA (Hibernate)
- **Database:** MySQL
- **Architecture:** RESTful API (CRUD)

---

## Project Folder Structure
```txt
shape-designer/
  backend/     # Spring Boot REST API
  frontend/    # React app (Canvas UI)
  README.md
