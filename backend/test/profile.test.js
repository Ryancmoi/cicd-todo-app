const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const router = require("../routes");
const UserModel = require("../database/models/user.model");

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

  it("refuse un NPA qui n'a pas 4 chiffres", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    const trop = await agent.patch("/api/user/edit").send({ zip: 12345 });
    const pas = await agent.patch("/api/user/edit").send({ zip: 123 });
    consoleError.mockRestore();

    expect(trop.status).toBe(400);
    expect(pas.status).toBe(400);
  });

  it("refuse un champ de plus de 200 caractères", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = await agent.patch("/api/user/edit").send({ address: "a".repeat(201) });
    consoleError.mockRestore();

    expect(res.status).toBe(400);
    const user = await UserModel.findOne({ email: "alice@test.com" });
    expect(user.address).toBeUndefined();
  });

  it("supprime le compte", async () => {
    const res = await agent.delete("/api/user/delete");

    expect(res.status).toBe(200);
    expect(await UserModel.countDocuments({ email: "alice@test.com" })).toBe(0);
  });
});
