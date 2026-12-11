const express = require('express');
const request = require('supertest');
const router = require('../routes');
const UserModel = require('../database/models/user.model');

//mini app de test
const app = express();
app.use(express.json());
app.use(router);

describe('Création de compte', () => {
  it('crée un compte avec des données valides', async () => {
    //Arrange
    const newUser = { name: 'Alice', email: 'alice@test.com', password: 'secret123' };

    //Act
    const res = await request(app).post('/api/user/add').send(newUser);

    //Assert
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('alice@test.com');
    expect(res.body.password).toBeUndefined(); // jamais renvoyé au client

    //vérif mdp
    const userInDb = await UserModel.findOne({ email: 'alice@test.com' });
    expect(userInDb).not.toBeNull();
    expect(userInDb.password).not.toBe('secret123');
  });

  it('refuse un email déjà utilisé', async () => {
    await UserModel.init();
    const newUser = { name: 'Alice', email: 'alice@test.com', password: 'secret123' };
    await request(app).post('/api/user/add').send(newUser); //inscription 1

    const res = await request(app).post('/api/user/add').send(newUser); //inscription 2

    expect(res.status).toBe(400);
    expect(res.body).toBe('Un compte avec cet email existe déjà');
  });
});