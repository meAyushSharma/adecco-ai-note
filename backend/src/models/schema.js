const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    unique: true
  },
  password : {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const labelSchema = new mongoose.Schema({
  key: { type: String, required: true },
  value: { type: String, required: true }
});

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt : {
    type: Date,
    default: Date.now
  },
  labels :[labelSchema],
  userId : {
    type : mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});



const User = mongoose.model('User', userSchema);
const Note = mongoose.model('Note', noteSchema);

module.exports = {
    User, Note
}
