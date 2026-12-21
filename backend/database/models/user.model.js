const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    name: { type: String, maxlength: 200 },
    address: { type: String, maxlength: 200 },
    zip: { type: Number, min: 1000, max: 9999 },
    location: { type: String, maxlength: 200 }
});

const UserModel = mongoose.model('user', userSchema);

module.exports = UserModel;