const BASE_URL = "https://automationintesting.online";

const S = {
  in: ':nth-child(1) > .react-datepicker-wrapper > .react-datepicker__input-container > .form-control',
  out: ':nth-child(2) > .react-datepicker-wrapper > .react-datepicker__input-container > .form-control',
  check: ".col-8 > .btn",
  book: ":nth-child(1) > .card > .card-footer > .btn",
  doRes: "#doReservation",
  fn: '[name="firstname"]',
  ln: '[name="lastname"]',
  em: '[name="email"]',
  ph: '[name="phone"]',
  submit: ".btn-primary",
  errorAlert: ".alert-danger" 
};

describe("TC-2: Booking - Invalid Data Scenarios (Final Build)", () => {
  
  before(() => {
    
    Cypress.on("uncaught:exception", (err) => {
      if (err.message.includes('client-side exception has occurred')) {
        throw new Error(`SITE ERROR: Critical exception on the client: ${err.message}`);
      }
      return false;
    });
  });

  beforeEach(() => {
    cy.viewport(1280, 1000);
    cy.visit(BASE_URL);

    cy.get('body').then(($body) => {
      if ($body.text().includes('Application error: a client-side exception has occurred')) {
        throw new Error("SITE ERROR: A white screen was detected (Application Error)");
      }
    });
  });

  const openBookingForm = (checkIn, checkOut) => {
    cy.get(S.in).invoke('removeAttr', 'readonly').clear().type(checkIn);
    cy.get(S.out).invoke('removeAttr', 'readonly').clear().type(checkOut);
    cy.get(S.check).click({ force: true });
    cy.get(S.book).first().click({ force: true });
    cy.get(S.doRes, { timeout: 10000 }).should('be.visible').click({ force: true });
  };

  it("Sub-Scenario A — Required Fields Are Empty", () => {
    openBookingForm("10/01/2026", "11/01/2026");
    cy.get(S.em).type("vlad.test@gmail.com", { force: true });
    cy.get(S.ph).type("+380933412175", { force: true });
    cy.get(S.submit).last().click({ force: true });
    
    cy.wait(500);
    cy.get(S.errorAlert).should('be.visible').and('contain', 'Firstname should not be blank');
  });

  it("Sub-Scenario B — Invalid Email Format", () => {
    openBookingForm("12/01/2026", "13/01/2026");
    cy.get(S.fn).type("Vlad", { force: true });
    cy.get(S.ln).type("Test", { force: true });
    cy.get(S.em).type("vlad.testgmail.com", { force: true });
    cy.get(S.ph).type("+38093412596", { force: true });
    cy.get(S.submit).last().click({ force: true });
    
    cy.wait(500);
    cy.get(S.errorAlert).should('be.visible').and('contain', 'must be a well-formed email address');
  });

  it("Sub-Scenario C — Invalid Phone Number (Too short/Invalid)", () => {
    openBookingForm("14/01/2026", "15/01/2026");
    cy.get(S.fn).type("Vladislav", { force: true });
    cy.get(S.ln).type("Testerov", { force: true });
    cy.get(S.em).type("vlad.test@gmail.com", { force: true });
    cy.get(S.ph).clear().type("12345", { force: true }); 
    cy.get(S.submit).last().click({ force: true });
    
    cy.wait(500);
    cy.get(S.errorAlert, { timeout: 10000 }).should('be.visible')
      .invoke('text').then((text) => {
        expect(text.toLowerCase()).to.include('size must be between 11 and 21');
      });
  });

  it("Sub-Scenario D — Invalid Date Range (Past Date)", () => {
    const dateIn = "01/01/2024";
    const dateOut = "02/01/2024";

    cy.log(`CHECKING THE NEGATIVE SCENARIO: Booking on ${dateIn}`);

    cy.get(S.in).should('be.visible').invoke('removeAttr', 'readonly').clear().type(dateIn);
    cy.get(S.out).should('be.visible').invoke('removeAttr', 'readonly').clear().type(dateOut);
    
    cy.get(S.check).click({ force: true });
    cy.get(S.book).first().click({ force: true });
    cy.get(S.doRes, { timeout: 10000 }).should('be.visible').click({ force: true });

    cy.get(S.fn).type("Vlad", { force: true });
    cy.get(S.ln).type("Test", { force: true });
    cy.get(S.em).type("vlad.test@gmail.com", { force: true });
    cy.get(S.ph).type("+38093412596", { force: true });

    cy.intercept("POST", "**/booking**").as("postBooking");
    cy.get(S.submit).last().click({ force: true });

    cy.wait("@postBooking").then((interception) => {
      const status = interception.response.statusCode;
      cy.log(`Server response status: ${status}`);

      if (status >= 200 && status < 300) {
        throw new Error(`BUG FOUND: The website allowed you to book a past date! (Статус: ${status})`);
      }
      
      expect(status).to.be.gte(400); 
    });

    cy.get('body').then(($body) => {
      if ($body.find(S.errorAlert).length > 0) {
        cy.get(S.errorAlert).should('be.visible');
      } else if ($body.text().includes('Application error')) {
        throw new Error("КРИТИЧЕСКИЙ СБОЙ: При попытке бронирования возник Application Error");
      } else {
        throw new Error("INTERFACE BUG: The server returned an error, but the warning bar did not appear.");
      }
    });
  });
});