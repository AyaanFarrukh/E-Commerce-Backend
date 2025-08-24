import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: {
        required: true,
        unique: true,
        type: String
    },
    username: {
        required: true,
        unique: true,
        type: String
    },
    password: {
        required: true,
        type: String
    },
    phone: {
        required: false,
        type: String
    },
    ProfilePic: {
        required: false,
        type: String
    },
    address: {
        required: false,
        type: String
    }
});

export const User = mongoose.model("User",UserSchema);
