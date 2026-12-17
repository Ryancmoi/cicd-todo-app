const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const router = require("../routes");
const TodoModel = require("../database/models/todo.model");

//mini app de test
const app = express();
app.use(express.json());
app.use(cookieParser()); //cookie parser pour le token
app.use(router);

// Crée un compte, le connecte et renvoie un "agent" qui garde le cookie de connexion
const createLoggedInAgent = async (email) => {
  const agent = request.agent(app);
  await agent
    .post("/api/user/add")
    .send({ name: "Test", email, password: "secret123" })
    .expect(200);
  await agent
    .post("/api/auth")
    .send({ email, password: "secret123" })
    .expect(200);
  return agent;
};

describe("Todos", () => {
  let agent;

  //reconnecte un user avant chaque test
  beforeEach(async () => {
    agent = await createLoggedInAgent("alice@test.com");
  });

  it("ajoute un todo", async () => {
    const res = await agent
      .post("/api/todo/add")
      .send({ text: "Acheter du pain" });

    expect(res.status).toBe(200);

    const todos = await TodoModel.find();
    expect(todos).toHaveLength(1);
    expect(todos[0].text).toBe("Acheter du pain");
    expect(todos[0].completed).toBe(false);
  });

  it("refuse un todo sans texte", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const res = await agent.post("/api/todo/add").send({});
    consoleError.mockRestore();

    expect(res.status).toBe(400);
    expect(res.body).toBe("Erreur lors de la création du todo");
    expect(await TodoModel.countDocuments()).toBe(0);
  });

  it("liste uniquement les todos de l'utilisateur connecté", async () => {
    const bob = await createLoggedInAgent("bob@test.com");
    await agent
      .post("/api/todo/add")
      .send({ text: "Todo d'Alice" })
      .expect(200);
    await bob.post("/api/todo/add").send({ text: "Todo de Bob" }).expect(200);

    const res = await agent.get("/api/todo");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].text).toBe("Todo d'Alice");
  });

  it("modifie un todo", async () => {
    await agent
      .post("/api/todo/add")
      .send({ text: "Acheter du pain" })
      .expect(200);
    const todo = await TodoModel.findOne();

    const consoleLog = jest.spyOn(console, "log").mockImplementation(() => {});

    const res = await agent
      .patch(`/api/todo/${todo._id}`)
      .send({ completed: true });
    consoleLog.mockRestore();

    expect(res.status).toBe(200);
    const updated = await TodoModel.findById(todo._id);
    expect(updated.completed).toBe(true);
    expect(updated.text).toBe("Acheter du pain");
  });

  it("supprime un todo", async () => {
    await agent
      .post("/api/todo/add")
      .send({ text: "Acheter du pain" })
      .expect(200);
    const todo = await TodoModel.findOne();

    const res = await agent.post(`/api/todo/${todo._id}`);

    expect(res.status).toBe(200);
    expect(await TodoModel.countDocuments()).toBe(0);
  });
});
