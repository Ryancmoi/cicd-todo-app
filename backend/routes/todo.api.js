const router = require("express").Router();
const ObjectId = require('mongodb').ObjectId;
const jsonwebtoken = require("jsonwebtoken");

const TodoModel = require("../database/models/todo.model");
const { keyPub } = require("../env/keys");

// renvoie l'id de l'utilisateur connecté, ou null si le token est absent ou invalide
const getUserId = (req) => {
  const token = req.cookies?.token;
  if (!token) {
    return null;
  }
  try {
    const decodedToken = jsonwebtoken.verify(token, keyPub);
    return ObjectId.isValid(decodedToken.sub) ? new ObjectId(decodedToken.sub) : null;
  } catch {
    return null;
  }
};

// toutes les routes des todos demandent d'être connecté
router.use((req, res, next) => {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json(null);
  }
  req.userId = userId;
  next();
});

// create a new todo
router.post("/add", async (req, res) => {
  const body = req.body || {};
  const todo = new TodoModel({
    text: body.text,
    completed: false,
    user_id: req.userId
  });
  try {
    await todo.save();
    res.status(200).json(null);
  } catch (err) {
    console.error("CREATE TODO: ", err);
    res.status(400).json("Erreur lors de la création du todo");
  }
});

// update todo
router.patch("/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json(null);
  }
  const body = req.body || {};
  // seuls le texte et l'état peuvent être modifiés (pas le user_id)
  const updates = {};
  if (body.text !== undefined) updates.text = body.text;
  if (body.completed !== undefined) updates.completed = body.completed;
  const query = { _id: new ObjectId(req.params.id), user_id: req.userId };
  try {
    let result = await TodoModel.updateOne(query, { $set: updates });
    console.log(result);
    res.status(200).json(result);
  } catch (err) {
    console.error("UPDATE TODO: ", err);
    res.status(400).json(null);
  }
});

// delete todo
router.post("/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json(null);
  }
  const query = { _id: new ObjectId(req.params.id), user_id: req.userId };
  try {
    await TodoModel.findOneAndDelete(query);
    res.status(200).json(null);
  } catch (err) {
    console.error("DELETE TODO: ", err);
    res.status(400).json(null);
  }
});

// get all todos of user
router.get("/", async (req, res) => {
  const query = { user_id: req.userId };
  try {
    const todos = await TodoModel.find(query).select("-__v").exec();
    res.status(200).json(todos);
  } catch (err) {
    console.error("GET TODOS: ", err);
    res.status(400).json(null);
  }
});

module.exports = router;
