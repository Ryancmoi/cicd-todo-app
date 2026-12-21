const router = require("express").Router();
const ObjectId = require('mongodb').ObjectId;
const bcrypt = require("bcrypt");
const jsonwebtoken = require("jsonwebtoken");

const UserModel = require("../database/models/user.model");
const { keyPub } = require("../env/keys");
const TodoModel = require("../database/models/todo.model");

const cleanUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...cleanedUser } = user.toObject();
  return cleanedUser;
};

const PROFILE_FIELDS = ["name", "address", "zip", "location"];

const pickProfileFields = (body = {}) =>
  Object.fromEntries(PROFILE_FIELDS.filter((f) => f in body).map((f) => [f, body[f]]));

// create a new user
router.post("/add", async (req, res) => {
  const body = req.body;
  const user = new UserModel({
    name: body.name,
    email: body.email,
    password: await bcrypt.hash(body.password, 8),
  });
  try {
    await user.save();
    res.json(cleanUser(user));
  } catch (err) {
    console.error("CREATE USER: ", err);
    let errorMsg = "Erreur lors de l'inscription!";
    if(err && err.errorResponse.code === 11000) {
      errorMsg = "Un compte avec cet email existe déjà";
    }
    res.status(400).json(errorMsg);
  }
});

// delete current user
router.delete("/delete", async (req, res) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json("Non authentifié");
  }
  try {
    const decodedToken = jsonwebtoken.verify(token, keyPub);
    if (!ObjectId.isValid(decodedToken.sub)) {
      return res.status(401).json("Non authentifié");
    }
    const userId = new ObjectId(decodedToken.sub);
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
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json("Non authentifié");
  }
  try {
    const decodedToken = jsonwebtoken.verify(token, keyPub);
    if (!ObjectId.isValid(decodedToken.sub)) {
      return res.status(401).json("Non authentifié");
    }
    const query = { _id: new ObjectId(decodedToken.sub) };
    // seuls les champs du profil sont modifiables (pas l'email, le mot de passe ni l'id)
    const updates = { $set: pickProfileFields(req.body) };
    const result = await UserModel.findOneAndUpdate(query, updates, {
      select: { "_id": 0, "password": 0, '__v': 0 },
      new: true,
      runValidators: true
    });
    res.status(200).json(result);
  } catch (err) {
    console.error("UPDATE USER: ", err);
    res.status(400).json(null);
  }
});

// get the current user
router.get("/", async (req, res) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      const decodedToken = jsonwebtoken.verify(token, keyPub);
      const user = await UserModel.findById(decodedToken.sub)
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
  }
});

// login user
router.post("/login", async (req, res) => {
  // Pour tester le Test coverage vizualizer
  return res.json({ message: "test" });
});

module.exports = router;
