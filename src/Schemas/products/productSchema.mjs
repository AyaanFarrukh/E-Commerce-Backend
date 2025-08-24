import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
    storeId: {
        type: String,
        required: true
    },
    ownerId: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    rating: {
        required: true,
        type: Number
    },
    reviews: {
        required: true,
        type: Number
    },
    image: {
        type: String,
        required: false
    },
    category: {
        type: String,
        required: true
    },
    isActive: {
        type: Boolean,
        required: true
    },
    inStock: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    createdAt: { required: true, type: String },
    updatedAt: { required: true, type: String }
});

export const Product = mongoose.model("Product" , ProductSchema);