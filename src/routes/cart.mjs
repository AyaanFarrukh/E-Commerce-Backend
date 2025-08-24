import { Router } from "express"; 
import { Product } from "../Schemas/products/productSchema.mjs";
import { UserCarts } from "../Schemas/cartSchema.mjs";

const router = Router();

router.post("/carts/add-product" , async (request,response) => {
    const { body: {productId} } = request;
    if(!request.user) return response.status(401).send({ success: false , loggedIn: false});
    if(!productId) return response.status(400).send({ success: false, productId: false});
    try {
        const userId = request.user.id;
        const findedProduct = await Product.findById(productId);
        if(!findedProduct) return response.status(404).send({ success: false , msg: "The Product Is Not Found"});
        const userCart = await UserCarts.findOne({ ownerId: userId })
        const alreadyExisting = userCart?.products.some((product) => product.productId.toString() === productId);
        if(alreadyExisting) return response.status(400).send({ success: false, existed: true , msg: "Product Already In The Cart"})
        const updatedCart = await UserCarts.findOneAndUpdate(
         { ownerId: userId },
         { $push: { products: { productId }}},
         { new: true, upsert: true  }  //upsert command is what i learned today which will create the cart if it was not found or existed
        );
        return response.status(200).send({ success: true , userCart: updatedCart});
    } catch (error) {
        console.error(error);
        return response.status(500).send({ success: false , msg: "Some Internal Server Error Occured"});
    }
});

router.delete("/carts/delete-product", async (request,response) => {
    const { body: {productId} } = request;
    if(!request.user) return response.status(401).send({ success: false , loggedIn: false});
    if(!productId) return response.status(400).send({ success: false, productId: false});
    try {
        const userId = request.user.id;
        const updatedCart = await UserCarts.findOneAndUpdate(
            { ownerId: userId },
            { $pull: { products: { productId }}},
            { new: true }
        ).populate("products.productId").exec();
        let totalPrice = 0;
        if(updatedCart.products.length !== 0) {
           updatedCart.products.forEach(product => totalPrice += product.productId?.price || 0)
        }
        return response.status(200).send({ success: true , userCart: updatedCart,totalPrice});
    } catch (error) {
        console.error(error);
        return response.status(500).send({ success: false , msg: "Some Internal Server Error Occured"});
    }
});

router.delete("/carts/delete-all-products", async (request,response) => {
    if(!request.user) return response.status(401).send({ success: false , loggedIn: false});
    try {
        const ownerId = request.user.id;
        const findedUserCart = await UserCarts.findOneAndUpdate(
            { ownerId },
            { $set: { products: [] }},
            { new: true }
        ).populate("products.productId").exec();
        return response.status(200).send({ success: true , userCart: findedUserCart})
    } catch (error) {
        return response.status(500).send({ success: false , msg: "Some Internal Server Error Occured"});
    }
});

router.get("/carts/get-cart", async (request,response) => {
    if(!request.user){
        console.log(request.user);
        return response.status(401).send({ success: false , loggedIn: false });
    } 
    try {
        const userId = request.user.id;
        const userCart = await UserCarts.findOne({ ownerId: userId }).populate("products.productId").exec();
        if(!userCart) return response.status(404).send({ success: false , cart: false});
        let totalPrice = 0;
        if(userCart.products.length !== 0) {
           userCart.products.forEach(product => totalPrice += product.productId?.price || 0)
        }
        return response.status(200).send({ success: true , userCart, totalPrice});
    } catch (error) {
        console.error(error);
        return response.status(500).send({ success: false , msg: "Some Internal Server Error Occured"});
    }
})

export default router;