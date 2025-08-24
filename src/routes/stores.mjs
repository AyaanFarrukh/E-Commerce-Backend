import { request, response, Router } from "express";
import { body , validationResult , matchedData } from "express-validator";
import { Store } from "../Schemas/stores/storeSchema.mjs";
import { connect } from "mongoose";
import { Product } from "../Schemas/products/productSchema.mjs";
import { Reviews } from "../Schemas/reviewsSchema.mjs";
import { Orders } from "../Schemas/OrdersSchema.mjs";
import { UserCarts } from "../Schemas/cartSchema.mjs";
import multer from "multer";
import cloudinary from "../configs/cloudinary.mjs";
import { CloudinaryStorage } from "multer-storage-cloudinary";

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "mern-stores",
    allowed_formats: ["jpeg","jpg","png","webp"],
    public_id: (req,file) => Date.now() + "-" + file.originalname
  }
});

const upload = multer({ storage });

const router = Router();

router.post("/create-store" ,upload.single("image"), 

    body("name")
    .notEmpty().withMessage("Store Name Cannot Be Empty")
    .isLength({min: 3, max: 20}).withMessage("Store Name Must In Between 3 To 20 Chars")
    ,
    body("description")
    .notEmpty().withMessage("Store Description Cannot Be Empty")
    .isLength({min: 500, max: 5000}).withMessage("Store Description Must Lie Between 200 To 5000 Chars")
    ,
    body("category")
    .notEmpty().withMessage("Category Must Be Empty")
    ,
    body("ownerAddress")
    .notEmpty().withMessage("Address Cannot Be Empty")
    ,
    body("ownerPhoneNum")
    .notEmpty().withMessage("Phone Number Cannot Be Empty")
    .isNumeric().withMessage("Phone Number Cannot Be A String")
    .isLength({min: 11, max: 11}).withMessage("Phone Number Cannot be More Than 11 Numbers")
    ,
      async (request,response) => {
        console.log(request.body);
        const result = validationResult(request);
        if(!result.isEmpty()) return response.status(400).send({success: false, errors: result.array()});
        if(!request.user) return response.status(401).send({success: false, msg: "You Must Log In First To Create Your Own Store"})
        const bodyData = matchedData(request);
        console.log(bodyData)
        const { name,description,category,ownerAddress,ownerPhoneNum } = bodyData;
        const formattedDate = new Date().toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
      })
        try {
            const newStore = {
                ownerId: request.user.id,
                name,
                description,
                category,
                rating: 0,
                ownerAddress,
                image: request.file ? request.file.path : null,
                ownerPhoneNum,
                createdAt: formattedDate,
                updatedAt: formattedDate
            }
            const userStore = new Store(newStore);
            const savedStore = await userStore.save();
            return response.status(201).send({success: true, store: savedStore});
        } catch (error) {
            console.error(error);
            return response.sendStatus(500);
        }
});

router.put("/update-store/:id" ,
  
  body("name")
    .optional()
    .notEmpty().withMessage("Store Name Cannot Be Empty")
    .isLength({min: 3, max: 20}).withMessage("Store Name Must In Between 3 To 20 Chars")
    ,
    body("description")
    .optional()
    .notEmpty().withMessage("Store Description Cannot Be Empty")
    .isLength({min: 500, max: 5000}).withMessage("Store Description Must Lie Between 200 To 5000 Chars")
    ,
    body("category")
    .optional()
    .notEmpty().withMessage("Category Cannot Be Empty")
    ,
    body("ownerAddress")
    .optional()
    .notEmpty().withMessage("Address Cannot Be Empty")
    ,
    body("ownerPhoneNum")
    .optional()
    .notEmpty().withMessage("Phone Number Cannot Be Empty")
    .isLength({min: 11, max: 11}).withMessage("Phone Number Cannot be More Than 11 Numbers")
    .matches(/^\d+$/).withMessage("Phone Number must be numeric")
    ,
  
  async (request,response) => {
    const result = validationResult(request);
    if(!result.isEmpty()) return response.status(400).send({ success: false , errors: result.array() });
    let bodyData = matchedData(request);
    if(!request.user) return response.status(401).send({ success: false , msg: "Login First!"})
    if(Object.keys(bodyData).length === 0) return response.status(400).send({ success: false , msg: "No Valid Data Provided To Update"});
    const formattedDate = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    bodyData = {...bodyData , updatedAt: formattedDate}
    const { params: {id} } = request;
    try {
      const updatedStore = await Store.findByIdAndUpdate(id , bodyData , { new: true });
      if(!updatedStore) return response.status(404).send({ success: false , msg: "No Store Is Found To Update"});
      return response.status(200).send({ success: true , updatedStore});
    } catch (error) {
      console.error(error);
      return response.status(500).send({ success: false , msg: "Internal Server Error" });
    }
});

router.delete("/delete-store/:id" , async (request,response) => {
  const { params: {id} } = request;
  try {
    const findedStore = await Store.findById(id);
    if(!findedStore) return response.status(404).send({ success: false , msg: "No Store Is Found To Delete"});
    if(findedStore.image) {
      const parts = findedStore.image.split("/");
      const fileName = parts[parts.length-1].split(".")[0];
      const folderName = parts[parts.length-2];
      const public_id = `${folderName}/${fileName}`;
      await cloudinary.uploader.destroy(public_id);
    }
    if(request.user.id !== findedStore.ownerId.toString()) return response.status(401).send({ success: false , msg: "Unauthorized" });
    const allProducts = await Product.find({ storeId: id });
    if(allProducts.length > 0) {
      const productIds = allProducts.map((pr) => pr._id);
      await Reviews.deleteMany({ productId: { $in: productIds }});
      await Product.deleteMany({ storeId: id });
      await Orders.deleteMany({ productStoreId: id });
      await UserCarts.updateMany({}, { $pull: { products: { productId: { $in: productIds }} }});
    }
    const deletedStore = await Store.findByIdAndDelete(id);
    return response.status(200).send({ success: true, deletedStore , msg: "Store Deleted Successfully" });
  } catch (error) {
    console.error(error);
    return response.status(500).send({ success: false , msg: "Internal Server Error" });
  }
})

router.get("/my-store" , async (request,response) => {
  if(!request.user) return response.status(401).send({ success: false , msg: "You Must Login First"});
  const ownerId = request.user.id;
  try {
    const userStore = await Store.findOne({ownerId});
    if(!userStore) return response.status(404).send({ success: false , msg: "You Have Not Created Your Store Yet"});
    return response.status(200).send({ success: true , userStore});
  } catch (error) {
    console.error(error);
    return response.status(500).send({ success: false , msg: "Internal Server Error" });
  }
});

router.get("/get-random-store/:id", async (request,response) => {
  const id = request.params.id;
  console.log(id);
  try {
    const findedStore = await Store.findById(id);
    console.log("stoe found:" , findedStore)
    if(!findedStore) return response.status(404).send({ success: false , msg: "store not found"});
    return response.status(200).send({ success: true , store: findedStore});
  } catch (error) {
    console.error(error);
    return response.status(500).send({ success: false , msg: "Internal Server Error" });
  }
});

export default router;
