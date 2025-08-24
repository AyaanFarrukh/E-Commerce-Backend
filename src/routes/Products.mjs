import { response, Router } from "express";
import { body,validationResult,matchedData } from "express-validator";
import { Store } from "../Schemas/stores/storeSchema.mjs";
import { Product } from "../Schemas/products/productSchema.mjs";
import { Reviews } from "../Schemas/reviewsSchema.mjs";
import { Orders } from "../Schemas/OrdersSchema.mjs";
import { UserCarts } from "../Schemas/cartSchema.mjs";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../configs/cloudinary.mjs";

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "mern-products",
        allowed_formats: ["jpeg","jpg","png","webp"],
        public_id: (req,file) => Date.now() + "-" + file.originalname
    }
});

const upload = multer({ storage });

const router = Router();

router.post("/create-product" ,upload.single("image"),
    
    body("name")
    .notEmpty().withMessage("Name Cannot Be Empty")
    .isLength({min: 10, max: 100}).withMessage("Product Name Must Lie Between 10 to 100 Characters")
    ,
    body("description")
    .notEmpty().withMessage("description Cannot Be Empty")
    .isLength({min: 300, max: 1000}).withMessage("Product Name Must Lie Between 10 to 100 Characters")
    ,
    body("category")
    .notEmpty().withMessage("Category Cannot Be Empty")
    ,
    body("price")
    .notEmpty().withMessage("Price Cannot Be Empty")
    .isNumeric().withMessage("Price Cannot Be A String")
    ,
    body("inStock")
    .notEmpty().withMessage("This Feild Cannot Be Empty")
    .isNumeric().withMessage("It Must Be A Number")
    ,
    
    async (request,response) => {
        const result = validationResult(request);
        if(!result.isEmpty()) return response.status(400).send({ success: false , errors: result.array() });
        if(!request.user) return response.status(401).send({ success: false , msg: "Login First"})
        const bodyData = matchedData(request);
        const { name,description,category,price,inStock,image } = bodyData;
        try {
            const ownerId = request.user.id;
            const findUserStore = await Store.findOne({ownerId});
            if (!findUserStore) return response.status(404).send({ success: false, msg: "Store Not Found" });
            const storeId = findUserStore.id;
            const createdAt = new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              });
            const product = { storeId,
                ownerId,
                name,
                description,
                rating: 0, 
                reviews: 0,
                category,
                image: request.file ? request.file.path : null ,
                price,
                inStock,
                createdAt,
                updatedAt: createdAt };
            const newProduct = new Product(product);
            const savedProduct = await newProduct.save();
            const allStoreProducts = await Product.find({ storeId }).sort({ _id: -1 });
            return response.status(201).send({ success: true, savedProduct , allStoreProducts});
        } catch (error) {
            console.error(error);
            return response.status(500).send({ success: false, msg: "Internal Server Error"});
        }
    })

router.put("/update-product/:id" ,
    
    body("name")
    .optional()
    .notEmpty().withMessage("Name Cannot Be Empty")
    .isLength({min: 10, max: 100}).withMessage("Product Name Must Lie Between 10 to 100 Characters")
    ,
    body("description")
    .optional()
    .notEmpty().withMessage("Description Cannot Be Empty")
    .isLength({min: 300, max: 1000}).withMessage("Product Description Must Lie Between 100 to 3000 Characters")
    ,
    body("category")
    .optional()
    .notEmpty().withMessage("Category Cannot Be Empty")
    ,
    body("price")
    .optional()
    .notEmpty().withMessage("Price Cannot Be Empty")
    .isNumeric().withMessage("Price Cannot Be A String")
    ,
    body("inStock")
    .optional()
    .notEmpty().withMessage("This Feild Cannot Be Empty")
    .isNumeric().withMessage("It Must Be A Number")
    ,
    body("image")
    .optional()
    .notEmpty().withMessage("There Must Be A Image Of The Product")
    ,
    
    async (request,response) => {
    const result = validationResult(request);
    if(!result.isEmpty()) return response.status(400).send({ success: false , errors: result.array() });
    if(!request.user) return response.status(401).send({ success: false , msg: "Login First"})
    let bodyData = matchedData(request);
    if(Object.keys(bodyData).length === 0) return response.status(400).send({success: false, msg: "No Valid Data Provided For The Update"})
    const updatedAt = new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    })
    bodyData = {...bodyData , updatedAt};
    try {
        const updatedProduct = await Product.findByIdAndUpdate(request.params.id , bodyData , { new: true });
        if(!updatedProduct) return response.status(404).send({ success: false , msg: "Product Isn't Found To Update"});
        return response.status(200).send({ success: true , updatedProduct});
    } catch (error) {
        console.error(error);
        return response.status(500).send({success: false , msg: "Internal Server Error"});
    }
})

router.delete("/delete-product/:id" , async (request,response) => {
    const { params: {id} } = request;
    try {
        const findedProduct = await Product.findById(id);
        if(!findedProduct) return response.status(404).send({ success: false , msg: "Product Isnt Found To Delete"});
        if(findedProduct.image) {
            const parts = findedProduct.image.split("/");
            const fileName = parts[parts.length-1].split(".")[0];
            const folderName = parts[parts.length-2];
            const public_id = `${folderName}/${fileName}`;
            await cloudinary.uploader.destroy(public_id);
        }
        await Reviews.deleteMany({ productId: id });
        await Orders.deleteMany({ productId: id });
        await UserCarts.updateMany({}, { $pull: { products: { productId: id }} });
        const deletedProduct = await Product.findByIdAndDelete(id);
        return response.status(200).send({ success: true , deletedProduct , msg: "Product Was Deleted Successfully"});
    } catch (error) {
        console.error(error);
        return response.status(500).send({ success: false , msg: "Some Internal Server Error Occured"});
    }
})

router.get("/products/:id", async (request,response) => {
    const id = request.params.id;
    if(!id) return response.sendStatus(400);
    try {
        const findedProduct = await Product.findById(id);
        if(!findedProduct) return response.status(404).send({ success: false , existed: false});
        return response.status(200).send({ success: true , product: findedProduct});
    } catch (error) {}
});

router.get("/get-products" , async (request,response) => {
    try {
        const allProducts = await Product.find();
        if(allProducts.length === 0) return response.status(404).send({ success: true, msg: "No Products To Show"});
        return response.status(200).send({ success: true , allProducts});
    } catch (error) {
        console.error(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error Occured"});
    }
})

export default router;
