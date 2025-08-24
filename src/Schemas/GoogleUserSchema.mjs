import mongoose from "mongoose";

const GoogleUserSchema = new mongoose.Schema({
    googleId: {
        required: true,
        unique: true,
        type: String
    },
    username: {
        required: true,
        type: String
    },
    email: {
        unique: true,
        required: true,
        type: String
    },
    password: {
        type: String,
        required: false
    },
    profilePicture: {
        required: true,
        type: String
    },
    type: {
        type: String,
        required: true
    }
}, { timestamps: true });

export const GoogleUser = mongoose.model("GoogleUser",GoogleUserSchema);