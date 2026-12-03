const express = require('express');
const cookieParser = require('cookie-parser');
const request = require('supertest');
const router = require('../routes');
const TodoModel = require('../database/models/todo.model');

//mini app de test
const app = express();
app.use(express.json());
app.use(cookieParser()); //cookie parser pour le token
app.use(router);

// Crée un compte, le connecte et renvoie un "agent" qui garde le cookie de connexion
const createLoggedInAgent = async (email) => {
  const agent = request.agent(app);
  await agent.post('/api/user/add').send({ name: 'Test', email, password: 'secret123' }).expect(200);
  await agent.post('/api/auth').send({ email, password: 'secret123' }).expect(200);
  return agent;
};

describe('Todos', () => {
  let agent;

  //vide la BDD avant chaque test
  beforeEach(async () => {
    agent = await createLoggedInAgent('alice@test.com');
  });

  it('ajoute un todo', async () => {
    const res = await agent.post('/api/todo/add').send({ text: 'Acheter du pain' });

    expect(res.status).toBe(200);

    const todos = await TodoModel.find();
    expect(todos).toHaveLength(1);
    expect(todos[0].text).toBe('Acheter du pain');
    expect(todos[0].completed).toBe(false);
  });

  it('refuse un todo sans texte', async () => {

    //const consoleError = jest.spyOn(console, 'error').

    const res = await agent.post('/api/todo/add').send({});
    consoleError.mockRestore();

    expect(res.status).toBe(400);
    expect(res.body).toBe('Erreur lors de la création du todo');
    expect(await TodoModel.countDocuments()).toBe(0);
  });

  });
