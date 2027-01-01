# Cypress test task: room booking

Automated UI tests of the room booking on the Restful Booker Platform, a public training site. December 2025.

## What is tested

| Case | File | Expected result |
|---|---|---|
| TC-1 | `cypress/e2e/TC_1.cy.js` | A room is booked with valid data |
| TC-2 | `cypress/e2e/TC_2.cy.js` | A room cannot be booked with invalid data |
| TC-3 | `cypress/e2e/TC_3.cy.js` | Dates booked earlier are shown as unavailable |
| API | `cypress/e2e/API_test.cy.js` | API checks |

The steps are written out in [`test-cases.txt`](test-cases.txt).

## Run the tests

You need Node.js 20 or newer.

```bash
npm install
npx cypress open                                  # with a window
npx cypress run                                   # all tests in the terminal
npx cypress run --spec "cypress/e2e/TC_3.cy.js"   # one test
```

## Technical notes

- The tests ignore the usual React errors of the site. In TC-3 the error "a client-side exception has occurred" is caught and used as proof that the date is taken.
- The window size is 1280 x 1000, so the sticky header does not cover the buttons.
- Some clicks use `{ force: true }` because of floating menus.
