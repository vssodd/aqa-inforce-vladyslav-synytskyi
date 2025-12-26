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
  
  backBtn: ':nth-child(1) > .col-lg-4 > .card > .card-body > .btn'
};

describe("Booking flow (Final Version)", () => {
  
  before(() => {

    Cypress.on("uncaught:exception", () => false);
  });

  const setDate = (sel, val) => {
    cy.get(sel).first()
      .clear({ force: true })
      .type(val, { force: true })
      .type('{enter}');
  };

  it("completes booking with random dates and returns home", () => {

    const now = new Date();
    
    const randomOffset = Math.floor(Math.random() * 500) + 600; 
    
    const checkin = new Date(now);
    checkin.setDate(now.getDate() + randomOffset);
    const checkout = new Date(checkin);
    checkout.setDate(checkin.getDate() + 2);

    const format = (d) => {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const dIn = format(checkin);
    const dOut = format(checkout);

    cy.viewport(1280, 1000);
    cy.visit(BASE_URL);
    cy.wait(1000); 

    cy.log(`Booking dates: ${dIn} - ${dOut}`);

    cy.intercept("GET", "**/api/room*").as("rooms");
    
    setDate(S.in, dIn);
    cy.wait(500); 
    setDate(S.out, dOut);
    cy.wait(1000); 

    cy.get(S.check).click({ force: true });
    cy.wait("@rooms");
    cy.wait(1000); 

    cy.get(S.book).first().click({ force: true });
    cy.wait(500);
    cy.get(S.doRes, { timeout: 10000 }).should('be.visible').click({ force: true });
    cy.wait(1000); 

    cy.get(S.fn).type("Vlad", { force: true });
    cy.get(S.ln).type("Test", { force: true });
    cy.get(S.em).type("vlad.test@gmail.com", { force: true });
    cy.get(S.ph).type("+3809341215698", { force: true });
    cy.wait(1000); 

    cy.intercept("POST", "**/api/booking*").as("postBook");
    cy.get(S.submit).last().click({ force: true });
    
    cy.wait("@postBook", { timeout: 20000 }).then((interception) => {
      expect(interception.response.statusCode).to.be.oneOf([200, 201]);
    });

    cy.get(S.backBtn).should('be.visible').click({ force: true });
    cy.url().should('eq', BASE_URL + '/');
  }); 
});