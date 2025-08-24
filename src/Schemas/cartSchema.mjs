import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId , ref: "Product" , required: true}
});

const CartSchema = new mongoose.Schema({
    ownerId: { unique: true , required: true , type: mongoose.Schema.Types.ObjectId },
    products: [cartItemSchema]
},{ timestamps: true });

export const UserCarts = mongoose.model("UserCarts",CartSchema);
