# WT2 A1 - Restaurant and Food Delivery
**Student:** Azhikhat Nurai
**ID:** 252989
**Variant:** 15

## How to run
1. `npm install` 
2. `npm test` 
3. `npm start` (starts the server on port 3000)

## Endpoints
| Method | Path | Description |
|---|---|---|
| GET | `/` | HTML Form |
| POST | `/calculate` | Process form, return HTML or 400 |
| GET | `/api/calculate` | Process query, return JSON or 400 |
| GET | `/api/history` | Return history JSON |
| GET | `/api/history.csv` | Return history as CSV |
| DELETE | `/api/history` | Clear history |
| GET | `/about` | Student info |

## Decisions
I used CommonJS because it is easier for node:test. 
A promise queue in storage.js prevents race conditions during concurrent file writes. 
The routing uses a Map for clean 404/405 handling. 
Validation strictly checks empty strings before parsing to numbers.

## Screenshots

### Form
![Form](screenshots/form.png)

### Result
![Result](screenshots/result.png)

### Validation error (400)
![Error 400](screenshots/error400.png)

### Postman /api/calculate
![Postman](screenshots/postman.png)
