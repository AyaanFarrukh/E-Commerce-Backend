import mongoose from "mongoose";

const storeSchema =new mongoose.Schema({
    ownerId: {
        required: true,
        type: String
    },
    name: {
        required: true,
        unique: true,
        type: String
    },
    description: {
        required: true,
        type: String
    },
    image: {
       type: String
    },
    rating: {
        required: true,
        type: Number
    },
    category: {
        required: true,
        type: String
    },
    ownerAddress: {
        required: true,
        type: String
    },
    ownerPhoneNum: {
        required: true,
        type: String
    },
    storeImage: {
        type: String,
        required: false
    },
    createdAt: {
        required: true,
        type: String
    },
    updatedAt: {
        required: true,
        type: String
    }
});

export const Store = mongoose.model("Store",storeSchema);