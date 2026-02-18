const mongoose = require("mongoose");

const connected = false;
const connectDb = async () => {
        await mongoose.connect(process.env.MONGO_URL).then(() => {
            console.log("Connected mongoDb successfully!");
        }).catch((err) => {
                console.log("Some Error occured while connecting to db!: ", err);
        })
}

module.exports = connectDb;