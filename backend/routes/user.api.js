const router = require("express").Router();
const ObjectId = require('mongodb').ObjectId;
const bcrypt = require("bcrypt");
const jsonwebtoken = require("jsonwebtoken");

const UserModel = require("../database/models/user.model");
const { keyPub } = require("../env/keys");
const TodoModel = require("../database/models/todo.model");

// champs du profil que l'utilisateur a le droit de modifier
// (jamais l'email, le mot de passe ou l'_id)
const EDITABLE_FIELDS = ["name", "address", "zip", "location"];

const cleanUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...cleanedUser } = user.toObject();
  return cleanedUser;
};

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

// create a new user
router.post("/add", async (req, res) => {
  const body = req.body || {};
  if (!body.email || !body.password) {
    return res.status(400).json("Erreur lors de l'inscription!");
  }
  try {
    const user = new UserModel({
      name: body.name,
      email: body.email,
      password: await bcrypt.hash(body.password, 8),
    });
    await user.save();
    res.json(cleanUser(user));
  } catch (err) {
    console.error("CREATE USER: ", err);
    let errorMsg = "Erreur lors de l'inscription!";
    if (err?.code === 11000 || err?.errorResponse?.code === 11000) {
      errorMsg = "Un compte avec cet email existe déjà";
    }
    res.status(400).json(errorMsg);
  }
});

// delete current user
router.delete("/delete", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json(null);
  }
  try {
    await TodoModel.deleteMany({ user_id: userId });
    await UserModel.findOneAndDelete({ _id: userId });
    res.clearCookie('token');
    res.status(200).json(null);
  } catch (err) {
    console.error("DELETE USER: ", err);
    res.status(400).json("Erreur lors de la suppression de l'utilisateur");
  }
});

// update the current user
router.patch("/edit", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json(null);
  }
  const body = req.body || {};
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }
  try {
    let result = await UserModel.findOneAndUpdate(
      { _id: userId },
      { $set: updates },
      {
        projection: { "_id": 0, "password": 0, '__v': 0 },
        returnDocument: "after",
        runValidators: true,
      }
    );
    res.status(200).json(result);
  } catch (err) {
    console.error("UPDATE USER: ", err);
    res.status(400).json(null);
  }
});

// get the current user
router.get("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json(null);
  }
  try {
    const user = await UserModel.findById(userId)
      .select("-_id -password -__v")
      .exec();
    if (user) {
      res.status(200).json(user);
    } else {
      res.status(404).json(null);
    }
  } catch (err) {
    console.error("GET USER: ", err);
    res.status(400).json(null);
  }
});

// login user
router.post("/login", async (req, res) => {
  // Pour tester le Test coverage vizualizer
  return res.json({ message: "test" });
});

module.exports = router;
