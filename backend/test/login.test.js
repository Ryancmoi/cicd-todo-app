const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const router = require("../routes");

//mini app de test
const app = express();
app.use(express.json());
app.use(cookieParser()); //cookie parser pour le token
app.use(router);

describe("Login", () => {
  it("crée le cookie token et donne accès aux todos avec des identifiants corrects", async () => {
    //Arrange
    const agent = request.agent(app);
    const user = { email: "alice@test.com", password: "secret123" };
    await agent.post("/api/user/add").send(user).expect(200);

    //Act
    const res = await agent.post("/api/auth").send(user);

    //Assert
    expect(res.status).toBe(200);
    expect(res.body.email).toBe("alice@test.com");
    expect(res.body.password).toBeUndefined();
    expect(res.headers["set-cookie"][0]).toMatch(/^token=.+/);

    //Assert
    const todos = await agent.get("/api/todo");
    expect(todos.status).toBe(200);
    expect(todos.body).toEqual([]);
  });

  it("refuse un mot de passe incorrect avec une erreur 400", async () => {
    //Arrange
    const user = { email: "alice@test.com", password: "secret123" };
    await request(app).post("/api/user/add").send(user).expect(200);

    //Act
    const res = await request(app)
      .post("/api/auth")
      .send({ ...user, password: "mauvais123" });

    //Assert
    expect(res.status).toBe(400);
    expect(res.body).toBe("Mauvais email ou mot de passe!");
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("refuse un email inconnu avec le même message que pour un mauvais mot de passe", async () => {
    //Arrange
    const user = { email: "alice@test.com", password: "secret123" };
    await request(app).post("/api/user/add").send(user).expect(200);
    const mauvaisMdp = await request(app)
      .post("/api/auth")
      .send({ ...user, password: "mauvais123" });

    //Act
    const res = await request(app)
      .post("/api/auth")
      .send({ email: "inconnu@test.com", password: "secret123" });

    //Assert
    expect(res.status).toBe(400);
    expect(res.headers["set-cookie"]).toBeUndefined();
    expect(res.body).toBe(mauvaisMdp.body);
  });
});
