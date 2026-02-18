require("dotenv").config();
const express = require('express');
const bcrypt = require("bcrypt");
const { loadModel } = require("./lib/ai");
const authMiddleware = require("./lib/auth");
const router = require("./routes/routes");
const cors = require("cors");
const connectDb = require("./lib/mongo");
const { User, Note } = require("./models/schema");
const StatusCodes = require("./util/statusCodes");
const jwt = require("jsonwebtoken");
const app = express();
const port = 4000

connectDb();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    msg : "Server is healthy"
  }
  )
});

/**
 * Create new User here
 */
app.post("/user", async (req, res) => {
    console.log("at /user")
    const {name, email, password } = req.body;
    console.log("body is", req.body);
    try {
        if(!email || !password) {
            return res.status(400).json({
                success: false,
                reason: "Email or Password missing"
            });
        }
        //check if already exists
        const check = await User.findOne({
          email
        });
        if(check){
          console.log("User already exists!");
          return res.status(400).json({
            success: false,
            reason:"User already exists"
          });
        }
        const hashPass = bcrypt.hashSync(password, 10);
        console.log("Hashpas isL: ", hashPass);
        const newUser = await User.create({
            email:email, 
            name:name, 
            password: hashPass
        });
        const jwtToken = jwt.sign({
          email, name, hashPass
        }, process.env.JWT_KEY);
        res.cookie('token', jwtToken);
        console.log("[/user] Successfully created user! :", newUser);
        console.log("[/user] Successfully set user cookie! :");

return res.status(200).json({
    success: true,
    reason: "Created new user successfully!",
    user: newUser,
    token: jwtToken // Add this line
});
    } catch (err) {
        console.log("[/user] error : ", err);
        return res.status(500).json({
            success: false,
            reason : "Some error occured, sorry!, User not created"
        });
    }
})

app.use("/api", authMiddleware, router);

loadModel().then(() => {
  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
  });
});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
