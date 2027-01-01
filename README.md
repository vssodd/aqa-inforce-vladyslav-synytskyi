Automation In Testing - Cypress UI Tests

This repository contains automated UI tests developed with the Cypress framework to verify the room booking functionality on the Restful Booker Platform.

Main Test Cases (test-cases.txt)

TC-1: Booking: Successful Room Booking with Valid Data.

TC-2: Booking: Room Cannot Be Booked with Invalid Data.

TC-3: Availability: Previously Booked Dates Are Shown as Unavailable

Prerequisites
To run these tests, you will need:

Node.js (version 18 or higher)

npm (usually comes bundled with Node.js)

Installation
If you are setting this up from scratch (not cloning):

Create the project directory:

Bash

mkdir cypress-booking-tests
cd cypress-booking-tests
Initialize the project and install Cypress:

Bash

npm init -y
npm install cypress --save-dev
Open Cypress to generate the default folder structure:

Bash

npx cypress open
Add Test Files: Copy your test files (e.g., TC_3.cy.js) into the cypress/e2e/ directory.

Running Tests
1. Interactive Mode (Headed)
Best for debugging and visually observing Cypress actions in real-time.

Bash

npx cypress open
In the Cypress window, select E2E Testing, choose your preferred browser (Chrome/Electron), and click on the specific test file.

2. Headless Mode
Used for quick execution of all tests in the background (terminal only).

Bash

npx cypress run
3. Run a Specific Test File
Bash

npx cypress run --spec "cypress/e2e/TC_3.cy.js"

Technical Highlights
Uncaught Exceptions: The tests are configured to ignore standard React system errors. However, in TC-3, the specific error Application error: a client-side exception has occurred... is caught and used as a "Success Validator" to prove the date is truly unavailable.

Viewport Configuration: Tests run at a resolution of 1280x1000 to prevent UI elements (like sticky headers) from overlapping clickable areas.

Force Actions: Due to complex layout features (floating menus and navigation overlays), { force: true } is used for certain clicks and calendar interactions to ensure stability.

\\aqa-inforce-vladyslav-synytskyi
	- cypress
		\cypress\e2e
		- API_test.cy.js
		- TC_1.cy.js
		- TC_2.cy.js
		- TC_3.cy.js
	- node_modules
	- cypress.config.js
	- package.json
	- package-lock.json
	- Readme.me
	- test-cases.txt

