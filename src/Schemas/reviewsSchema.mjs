import mongoose from "mongoose";

const reviewsSchema = new mongoose.Schema({
    userId: { required: true , type: String },
    username: { required: true, type: String },
    productId: { required: true , type: String },
    stars: { required: true , type: Number },
    reviewBody: { required: true , type: String },
    createdAt: { required: true , type: String }
});

reviewsSchema.index({ userId: 1, productId: 1 }, { unique: true });

export const Reviews = mongoose.model("Reviews" , reviewsSchema);

//when we will fetch reviews we will be mapping the reviews boxes so we wil pass review prop so we will then put a conditional statement there that if
// the request.user.id which will be fetched through useeffect and will be stored in context
//  is equal to that prop.userId as i have this in  my schema so then we can have a delete button there so only user can
// delete their own reviews 


// same for the stores and products !