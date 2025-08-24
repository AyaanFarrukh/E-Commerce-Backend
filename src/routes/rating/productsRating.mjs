import { request, response, Router } from "express";
import { body, matchedData, validationResult } from "express-validator";
import { Reviews } from "../../Schemas/reviewsSchema.mjs";
import { Product } from "../../Schemas/products/productSchema.mjs";
import { Store } from "../../Schemas/stores/storeSchema.mjs";

const router = Router();

router.post("/make-product-review" , 

    body("reviewBody")
        .notEmpty().withMessage("Review Cannot Be Empty")
        .isLength({ min: 50 , max: 300}).withMessage("Review Must Lie Between 50 to 300 Chars"),
    
    body("productId")
    .notEmpty().withMessage("product Id Isnt Provided"),

    body("stars")
    .notEmpty().withMessage("stars aren't provided")

    , async (request,response) => {
        if(!request.user) return response.status(401).send({ success: false , msg: "You Must Login First To Make A Review"});
        const result = validationResult(request);
        if(!result.isEmpty()) return response.status(400).send({ success: false , errors: result.array() });
        const bodyData = matchedData(request);
        try {
            const alreadyReviewed = await Reviews.findOne({
                userId: request.user.id,
                productId: bodyData.productId
              });
              if (alreadyReviewed) {
                return response.status(400).send({ success: false, msg: "You Have Already Reviewed This Product" });
              }

            const reviewSchema = bodyData;
            const createdAt = new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              });
            const newReview = new Reviews({ userId: request.user.id , username: request.user.username, createdAt , ...reviewSchema});
            const savedReview = await newReview.save();
            
            const allReviews = await Reviews.find({ productId: bodyData.productId });
            const totalReviews = allReviews.length;
            let allStars = 0;
            allReviews.forEach((review) => allStars += Number(review.stars));
            const latestProductRating = totalReviews === 0? 0 : allStars/totalReviews;

            const reviewProduct = await Product.findByIdAndUpdate(bodyData.productId ,
            { reviews: totalReviews , rating: latestProductRating }, { new: true });
            if(!reviewProduct) return response.status(404).send({ success: false , msg: "Product Not Found"});

            const ReviewProduct = await Product.findById(bodyData.productId);  
            const storeProducts = await Product.find({ storeId: reviewProduct.storeId });
            const storeProductsIds = storeProducts.map((pro) => pro.id);
            const storeReviews = await Reviews.find({ productId: { $in: storeProductsIds }});
            const totalStoreReviews = storeReviews.length;
            let storeStars = 0;
            storeReviews.forEach((r) => storeStars += Number(r.stars));
            const avgStoreRating = totalStoreReviews === 0 ? 0 : storeStars / totalStoreReviews;
            await Store.findByIdAndUpdate(ReviewProduct.storeId, {
              reviews: totalStoreReviews,
              rating: avgStoreRating
            });

            return response.status(201).send({
            success: true , msg: "Review Added!", latestReview: savedReview , allReviews});
        } catch (error) {
            console.error(error);
            return response.status(500).send({ success: false , msg: "Internal Server Error"});
        } 
});

router.get("/get-product-review/:id" , async (request,response) => {
  const { params: {id} } = request;
  if(!id) return response.status(404).send({ success: false , msg: "Product Id isn't provided"})
  try {
    const productReviews = await Reviews.find({ productId: id }).sort({ _id: -1 });
    if(productReviews.length === 0) return response.status(404).send({ success: false , msg: "No Reviews Yet"});
    return response.status(200).send({ success: true , productReviews});
  } catch (error) {
    console.error(error);
    return response.status(500).send({ success: false , msg: "Internal Server Error"});
  }
});

router.post("/user-delete-review/:id" , async (request,response) => {
  const { params: {id} } = request;
  try {
    if(!request.user) return response.status(401).send({success: false , msg: "You Must Login First"});
    const Review = await Reviews.findById(id);
    if(!Review) return response.sendStatus(404);
    if(request.user.id !== Review.userId) return response.status(401).send({ success: false , msg: "Unauthorized To Delete"});
    await Reviews.findByIdAndDelete(Review.id);
    const allReviews = await Reviews.find({ productId: Review.productId });
    const totalReviews = allReviews.length;
    let stars = 0;
    allReviews.forEach((rev) => stars += Number(rev.stars));
    const newRating = totalReviews === 0 ? 0 : stars/totalReviews;
    await Product.findByIdAndUpdate(Review.productId, {
      rating: newRating,
      reviews: totalReviews
    });

    const ReviewProduct = await Product.findById(Review.productId);  
    const storeProducts = await Product.find({ storeId: ReviewProduct.storeId });
    const storeProductsIds = storeProducts.map((pro) => pro.id);
    const storeReviews = await Reviews.find({ productId: { $in: storeProductsIds }});
    const totalStoreReviews = storeReviews.length;
    let storeStars = 0;
    storeReviews.forEach((r) => storeStars += Number(r.stars));
    const avgStoreRating = totalStoreReviews === 0 ? 0 : storeStars / totalStoreReviews;
    await Store.findByIdAndUpdate(ReviewProduct.storeId, {
      reviews: totalStoreReviews,
      rating: avgStoreRating
    });

    return response.status(200).send({ success: true , allReviews});
  } catch (error) {
    console.error(error);
    return response.status(500).send({ success: false , msg: "Internal Server Error"});
  }
});

export default router;

