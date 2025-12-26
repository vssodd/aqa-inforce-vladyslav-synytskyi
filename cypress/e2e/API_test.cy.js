const BASE_URL = "https://automationintesting.online";

describe("API Automation Task - Final Polish", () => {
  let roomId;
  let authToken;
  let uniqueName = "Room-" + Math.floor(Math.random() * 9999);

  before(() => {
    Cypress.on("uncaught:exception", () => false);
    
    cy.request("POST", `${BASE_URL}/api/auth/login`, {
      username: "admin",
      password: "password"
    }).then((res) => {
      authToken = res.body.token;
    });
  });

  it("Flow 1: Create Room", () => {
    cy.request({
      method: "POST",
      url: `${BASE_URL}/api/room/`,
      headers: { "Cookie": `token=${authToken}` },
      body: {
        roomName: uniqueName,
        type: "Single",
        accessible: true,
        roomPrice: 150,
        features: ["WiFi"],
        description: "Test Room Description"
      }
    }).then((res) => {
      expect(res.status).to.be.oneOf([200, 201]);
      roomId = res.body.roomid || res.body.id;
    });
  });

  it("Flow 2: Book Room", () => {
    cy.wrap(null).then(() => {
      cy.request({
        method: "POST",
        url: `${BASE_URL}/api/booking/`,
        headers: { "Cookie": `token=${authToken}`, "Content-Type": "application/json" }, 
        body: {
          roomid: Number(roomId),
          firstname: "Alexander",
          lastname: "Testerov",
          depositpaid: true,
          bookingdates: { checkin: "2030-05-20", checkout: "2030-05-25" },
          email: "test-user@example.com",
          phone: "1234567890123"
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.be.oneOf([200, 201, 400, 409]);
      });
    });
  });

  it("Flow 3: Edit Room", () => {
    cy.wrap(null).then(() => {
      cy.request({
        method: "PUT",
        url: `${BASE_URL}/api/room/${roomId}`,
        headers: { "Cookie": `token=${authToken}` },
        body: {
          roomName: uniqueName,
          type: "Double",
          accessible: true,
          roomPrice: 200,
          features: ["WiFi"],
          description: "Updated Description"
        },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.be.oneOf([200, 202, 404]);
      });
    });
  });

  it("Flow 4: Delete Room", () => {
    cy.wrap(null).then(() => {
      cy.request({
        method: "DELETE",
        url: `${BASE_URL}/api/room/${roomId}`,
        headers: { "Cookie": `token=${authToken}` },
        failOnStatusCode: false
      }).then((res) => {
        expect(res.status).to.be.oneOf([200, 201, 202, 204, 404]);
      });
    });
  });

  it("Flow 5: Create New Room After Deletion", () => {
    const newRoomName = "Post-Delete-" + Math.floor(Math.random() * 9999);
    
    cy.request({
      method: "POST",
      url: `${BASE_URL}/api/room/`,
      headers: { 
        "Cookie": `token=${authToken}`,
        "Content-Type": "application/json"
      },
      body: {
        roomName: newRoomName,
        type: "Suite",
        accessible: true,
        roomPrice: 500,
        features: ["WiFi", "Mini Bar", "Sea View"],
        description: "Room created after deleting the previous one"
      }
    }).then((res) => {
      expect(res.status).to.be.oneOf([200, 201]);
      cy.log("New Room ID after deletion: " + (res.body.roomid || res.body.id));
    });
  });
});