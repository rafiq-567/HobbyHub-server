const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());





const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.xukamdp.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;






const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {

    

    const hobbyCollection = client.db('hobbyDB').collection('hobbies')



   
    app.post('/hobbies', async (req, res) => {
      const data = req.body;
      const result = await hobbyCollection.insertOne(data);
      res.send(result)

    });

    
    app.get('/hobbies', async (req,res)=>{
      const result = await hobbyCollection.find().toArray();
      res.send(result);
    });

   
    app.get('/hobbies/:id', async (req, res) => { 
      const id = req.params.id;
      try {
        const query = { _id: new ObjectId(id) };
        const result = await hobbyCollection.findOne(query);
        if (result) {
          res.send(result);
        } else {
          res.status(404).send({ message: 'Group not found' });
        }
      } catch (error) {
        console.error("Error fetching single group:", error);
        res.status(500).send({ message: 'Error fetching group details', error: error.message });
      }
    });

     
    app.put('/hobbies/:id', async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
    
      delete updatedData._id;

      try {
        const filter = { _id: new ObjectId(id) };
        
        const updateDoc = {
          $set: updatedData,
        };
        const options = { upsert: false }; 

        const result = await hobbyCollection.updateOne(filter, updateDoc, options);

        if (result.matchedCount === 0) {
          return res.status(404).send({ message: 'Group not found' });
        }
        res.send(result); 
      } catch (error) {
        console.error("Error updating group:", error);
        res.status(500).send({ message: 'Failed to update group', error: error.message });
      }
    });



app.get('/myGroups', async (req, res) => {
  const userEmail = req.query.email;
  if (!userEmail) {
    return res.status(400).send({ message: 'User email is required' });
  }

  const result = await hobbyCollection.find({ userEmail }).toArray();
  res.send(result);
});


app.delete('/hobbies/:id', async (req, res) => {
  const id = req.params.id;
  const result = await hobbyCollection.deleteOne({ _id: new ObjectId(id) });
  res.send(result);
});


    
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
   
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('hobby server')
});

app.listen(port, () => {
  console.log(`hobby server is running on port: ${port}`)
})