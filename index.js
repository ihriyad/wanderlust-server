const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const app = express();
require("dotenv").config();
const cors = require("cors");

app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_URI;
const PORT = process.env.PORT || 8000;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("wanderlust");
    const desCol = db.collection("destinations");

    app.post("/destination", async (req, res) => {
      const desData = req.body;
      console.log("data received", desData);

      const result = await desCol.insertOne(desData);
      res.json(result);
    });

    app.get("/destinations", async (req, res) => {
      const result = await desCol.find().toArray();
      res.json(result);
    });

    app.get("/destinations/:id", async (req, res) => {
      const { id } = req.params;
      const result = await desCol.findOne({ _id: new ObjectId(id) });

      res.json(result);
    });
    await client.db("admin").command({ ping: 1 });

    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`);
});
