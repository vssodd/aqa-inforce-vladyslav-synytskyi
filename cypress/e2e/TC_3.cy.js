const BASE_URL = "https://automationintesting.online";

const S = {
  book: ":nth-child(1) > .card > .card-footer > .btn",
  calendar: ".rbc-calendar",
  dayBg: ".rbc-day-bg",
  doRes: "#doReservation",
  fn: '[name="firstname"]',
  ln: '[name="lastname"]',
  em: '[name="email"]',
  ph: '[name="phone"]',
  submit: ".btn-primary"
};

describe("TC-3: Verification of Unavailable through provocation of Application Error", () => {
  
  before(() => {
    
    Cypress.on("uncaught:exception", (err) => {
      if (err.message.includes('client-side exception')) {
        cy.log("FIXING: The site has issued - Application Error (Expected for a busy date)");
        return false; 
      }
      return false;
    });
  });

  beforeEach(() => {
    cy.viewport(1280, 1000);
    cy.visit(BASE_URL);
    cy.get(S.book).first().click({ force: true });
    cy.get(S.calendar, { timeout: 15000 }).should('be.visible');
  });

  it("Must confirm the unavailability of the date through the occurrence of an Application Error", () => {
    cy.get(S.dayBg).eq(10).as('start');
    cy.get(S.dayBg).eq(11).as('end');
    
    cy.get('@start').trigger('mousedown', { which: 1, force: true });
    cy.get('@end').trigger('mousemove', { force: true });
    cy.get('@end').trigger('mouseup', { force: true });

    cy.get(S.doRes).click({ force: true });
    cy.get(S.fn).type("Vlad", { force: true });
    cy.get(S.ln).type("Test", { force: true });
    cy.get(S.em).type("vlad.test@gmail.com", { force: true });
    cy.get(S.ph).type("+380931456987", { force: true });
    
    cy.intercept("POST", "**/booking**").as("firstBooking");
    cy.get(S.submit).last().click({ force: true });
    cy.wait("@firstBooking");

    cy.visit(BASE_URL);
    cy.get(S.book).first().click({ force: true });

    cy.contains(/unavailable/i, { timeout: 10000 }).first().click({ force: true });

    cy.get('body').then(($body) => {
      if ($body.find(S.doRes).length > 0) {
        cy.get(S.doRes).click({ force: true });
      }
    });

    cy.get(S.fn).should('be.visible').type("Vlad", { force: true });
    cy.get(S.ln).type("Test", { force: true });
    cy.get(S.em).type("vlad.test@gmail.com", { force: true });
    cy.get(S.ph).type("+3809334128596", { force: true });

    cy.get(S.submit).last().click({ force: true });

    const errorText = "Application error: a client-side exception has occurred";
    
    cy.get('body', { timeout: 10000 }).should(($body) => {
      const bodyText = $body.text();
      expect(bodyText).to.include(errorText);
    }).then(() => {
      cy.log("TEST SUCCESS: The date is really unavailable (the site crashed while trying)");
    });
  });
});