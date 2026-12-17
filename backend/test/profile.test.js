const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const bcrypt = require("bcrypt");
const router = require("../routes");
const UserModel = require("../database/models/user.model");
const TodoModel = require("../database/models/todo.model");

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(router);

const createLoggedInAgent = async (email) => {
  const agent = request.agent(app);
  await agent
    .post("/api/user/add")
    .send({ name: "Alice Test", email, password: "secret123" })
    .expect(200);
  await agent
    .post("/api/auth")
    .send({ email, password: "secret123" })
    .expect(200);
  return agent;
};

describe("Gestion du profil", () => {
  let agent;

  beforeEach(async () => {
    agent = await createLoggedInAgent("alice@test.com");
  });

  it("refuse un NPA avec des lettres", async () => {
    await agent.patch("/api/user/edit").send({ zip: 1000 }).expect(200);
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const res = await agent.patch("/api/user/edit").send({ zip: "abcd" });
    consoleError.mockRestore();

    expect(res.status).toBe(400);
    const user = await UserModel.findOne({ email: "alice@test.com" });
    expect(user.zip).toBe(1000);
  });

  it("n'enregistre pas l'email ni le mot de passe envoyés dans la modification", async () => {
    await agent
      .patch("/api/user/edit")
      .send({
        name: "Bob Test",
        email: "pirate@test.com",
        password: "motdepasseenclair",
      });

    const user = await UserModel.findOne({ name: "Bob Test" });
    expect(user.email).toBe("alice@test.com");
    expect(user.password).not.toBe("motdepasseenclair");
    expect(await bcrypt.compare("secret123", user.password)).toBe(true);
  });

  it("répond 401 si la modification est faite sans token", async () => {
    const res = await request(app)
      .patch("/api/user/edit")
      .send({ name: "Bob Test" });

    expect(res.status).toBe(401);
    const user = await UserModel.findOne({ email: "alice@test.com" });
    expect(user.name).toBe("Alice Test");
  });

  it("supprime le compte et ses todos", async () => {
    await agent
      .post("/api/todo/add")
      .send({ text: "Acheter du pain" })
      .expect(200);
    await agent
      .post("/api/todo/add")
      .send({ text: "Faire les courses" })
      .expect(200);

    const res = await agent.delete("/api/user/delete");

    expect(res.status).toBe(200);
    expect(await UserModel.countDocuments({ email: "alice@test.com" })).toBe(0);
    expect(await TodoModel.countDocuments()).toBe(0);
  });
});
