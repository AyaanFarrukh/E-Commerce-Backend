import { response, Router } from "express";
import { Orders } from "../Schemas/OrdersSchema.mjs";
import { Product } from "../Schemas/products/productSchema.mjs";
import { Store } from "../Schemas/stores/storeSchema.mjs";
import { validationResult , body } from "express-validator";
import transporter from "../configs/emailConfig.mjs";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const _fileName = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_fileName);

const router = Router();

router.post("/place-order" ,
    
    body("customerAddress")
        .notEmpty().withMessage("Address Cannot Be Empty")
        ,
    body("customerPh")
        .notEmpty().withMessage("Phone Number Cannot Be Empty")
        .isNumeric().withMessage("Phone Number Cannot Be A String")
        ,
    
    async (request,response) => {
    if(!request.user) return response.status(401).send({ success: false , log: false, msg: "You Have To Login First To Place A Order"});
    const result = validationResult(request);
    if(!result.isEmpty()) return response.status(400).send({ success: false , errors: result.array() });
    const { body: {productId , customerPh, customerAddress, customerCity, customerEmail,customerName } } = request;
    if(!productId) return response.send({ success: false , msg: "No Id"});
    try {
        const alreadyOrdered = await Orders.findOne({ customerId: request.user.id, productId});
        if(alreadyOrdered) return response.status(400).send({ success: false , existed: true});
        const orderedProduct = await Product.findById(productId);
        if(!orderedProduct) return response.status(404).send({ success: false , msg: "Product Not Found"});
        const quantity = request.body.quantity || 1;
        const productPrice = orderedProduct.price * quantity;
        const orderSchema = {
            productId,
            productOwnerId: orderedProduct.ownerId,
            customerId: request.user.id,
            customerPh,
            customerAddress,
            customerCity,
            customerEmail,
            customerName,
            productStoreId: orderedProduct.storeId,
            productName: orderedProduct.name,
            quantity,
            productPrice,
            productImage: orderedProduct.image,
            orderDate: new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
        }
        const newOrder = new Orders(orderSchema);
        const savedOrder = await newOrder.save();
        const emailFilePath = path.join(_dirname, ".." ,"emailTemplates","make-order.html");
        let emailHtml = fs.readFileSync(emailFilePath,"utf-8");
        emailHtml = emailHtml.replace("{productName}", orderedProduct.name)
        .replace("{name}", request.user.username)
        .replace("{productPrice}", productPrice)
        .replace("{productQuantity}", quantity)
        .replace("{address}", customerAddress);
        try {
            const mailOptions = {
                from: '"Ayaan Farrukh" ayaanfarrukhraza@gmail.com',
                to: "ayaanfarrukhraza@gmail.com",
                subject: "Order Placed!",
                html: emailHtml
             }
             const info = await transporter.sendMail(mailOptions);
        } catch (error) {
            console.log("email failed")
        }
        return response.status(201).send({ success: true , msg: "Order Placed Successfully" , order: savedOrder});
    } catch (error) {
        console.log(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error" });
    }
})

router.get("/user-orders" , async (request,response) => {
    if(!request.user) return response.status(401).send({ success: false , msg: "You Are Not Logged In Yet!"});
    try {
        const userOrders = await Orders.find({ customerId: request.user.id }).sort({ _id: -1 });;
        if(userOrders.length === 0) return response.status(404).send({ success: false , msg: "You Have Not Placed Any Orders Yet"});
        const productFetches = userOrders.map(order => Product.findById(order.productId));
        const products = await Promise.all(productFetches);
        const detailedOrders = userOrders.map((order,index) => ({
            order,
            product: products[index]
        }));
        return response.status(200).send({ success: true , detailedOrders});
    } catch (error) {
        console.log(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error" });
    }
})

router.get("/userstore-orders" , async  (request,response) => {
    if(!request.user) return response.status(401).send({ success: false , msg: "You Are Not Logged In Yet!"});
    try {
        const userStore = await Store.findOne({ ownerId: request.user.id });
        if(!userStore) return response.status(404).send({ success: false , msg: "You Does Not Have A Store Yet"});
        const storeOrders = await Orders.find({ productStoreId: userStore.id }).sort({ _id: -1 });;
        if(storeOrders.length === 0) return response.status(404).send({ success: false , msg: "Your Store Does Not Have Any Orders Yet"});
        const productFetches = storeOrders.map(order => Product.findById(order.productId));
        const products = await Promise.all(productFetches);
        const detailedOrders = storeOrders.map((order,index) =>  ({
            order,
            product: products[index]
        }));
        return response.status(200).send({ success: true , detailedOrders});
    } catch (error) {
        console.log(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error" });
    }
})

router.post("/cancel-order", async (request,response) => {
    const { body: {productId} } = request;
    try {
        if(!productId) return response.status(400).send({ success: false , msg: "Product Id Isnt Provided To Cancel The Order"});
        const findedOrder = await Orders.findOneAndDelete({ productId });
        if(!findedOrder) return response.status(404).send({ success: false , msg: "No Order Was Found To Cancel"});
        try {
            const userId = findedOrder.customerId;
            const storeId = findedOrder.productStoreId;
            const findedStore = await Store.findById(storeId);
            const userOrders = await Orders.find({ customerId: userId });
            const productFetches = userOrders.map(order => Product.findById(order.productId));
            const products = await Promise.all(productFetches);
            const detailedOrders = userOrders.map((order,index) => ({
                order,
                product: products[index]
            }));
            const emailPath = path.join(_dirname,"..","emailTemplates","cancel-order.html");
            let emailHtml = fs.readFileSync(emailPath,"utf-8");
            console.log(emailHtml)
            emailHtml = emailHtml.replace("{user}", request.user.username)
            .replace("{orderStore}", findedStore.name);
                const mailOptions = {
                    from: '"Ayaan Farrukh" ayaanfarrukhraza@gmail.com',
                    to: "ayaanfarrukhraza@gmail.com",
                    subject: "Order Cancelled!",
                    html: emailHtml
                 }
                 const info = await transporter.sendMail(mailOptions);
                 return response.status(200).send({ success: true , msg: "Order Was Deleted Successfully", detailedOrders: detailedOrders});
        } catch (error) {
            console.log("email failed")
            return response.status(500).send({ success: false , msg: "Internal Server Error" });
        }
    } catch (error) {
        console.log(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error" });
    }
});

export default router;