const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const PORT = 3000;

const marketplace_db = express();

marketplace_db.use(cors());
marketplace_db.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/marketplace_db")
  .then(() => console.log("Connecté à MongoDB !"))
  .catch((err) => console.log("Erreur de connexion :", err));

const categorieShema = new mongoose.Schema({
  nom: String,
});

const Categorie = mongoose.model("Categorie", categorieShema);

const productsShema = new mongoose.Schema({
  nom: String,
  prix: Number,
  stock: Number,
  categorie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Categorie",
  },
});

const Products = mongoose.model("Products", productsShema);

const usersSchema = new mongoose.Schema({
  username: String,
  email: String,
  role: String,
});

const Users = mongoose.model("Users", usersSchema);

const reviewSchema = new mongoose.Schema({
  commentaire: String,
  note: Number,
  produit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Products",
  },
  Auteur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
  },
});

const Reviews = mongoose.model("Reviews", reviewSchema);

marketplace_db.get("/api/products", async (req, res) => {
  const produits = await Products.find().populate("Categorie");
  res.json(produits);
});

marketplace_db.post("/api/products", async (req, res) => {
  const newProduct = new Products(req.body);
  if (newProduct.prix < 1) {
    console.log("Prix invalide");
  } else {
    const savedProducts = await newProduct.save();
    res.status(201).json({ savedProducts });
  }
});

marketplace_db.post("/api/reviews", async (req, res) => {
  try {
    const reviewSaved = await Reviews.create(req.body);

    const reviewPopulated = await Reviews.findById(reviewSaved._id)
      .populate("produit")
      .populate("Auteur");
    res.status(201).json(reviewPopulated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

marketplace_db.get("/api/reviews/:productId", async (req, res) => {
  try {
    const productId = req.params;
    const avis = await Reviews.find({ product: productId })
      .populate({ path: "Auteur" })
      .populate({ path: "produit" });
    return res.status(200).json(avis);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

marketplace_db.get("/api/users", async (req, res) => {
  const newuser = new Users(req.body);
  const saveduser = await newuser.save();
  res.json(saveduser);
});

marketplace_db.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Reviews.deleteMany({ product: id });
    await Products.findByIdAndDelete(id);
    return res.status(200).json({ message: "Produit et reviews supprimés" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

marketplace_db.listen(3000, () =>
  console.log(`Serveur sur le port http://localhost:${PORT}`)
);
