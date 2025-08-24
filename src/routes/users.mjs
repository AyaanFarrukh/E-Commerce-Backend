import { Router } from "express";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../configs/cloudinary.mjs";
import multer from "multer";
import { User } from "../Schemas/UserSchema.mjs";
import { body,matchedData,validationResult } from "express-validator";

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "mern-user-profiles",
        allowed_formats: ["jpeg","jpg","png","webp"],
        public_id: (req,file) => Date.now() + "-" + file.originalname
    }
})

const upload = multer({ storage });

const router = Router();

router.post("/users/profiles/update-profile-pic", upload.single("ProfilePic") ,async (request,response) => {
    if(!request.user) return response.status(401).send({ success: false , loggedIn: false});
    try {
        console.log("body",request.body)
        console.log("filepath",request.file.path)
        console.log("user",request.user)
        const imageUrl = request.file.path;
        console.log("image",imageUrl)
        if(!imageUrl) return response.status(400).send({ success: false , image: false});
        const userId = request.user.id;
        const UpdatedUser = await User.findByIdAndUpdate(userId, { ProfilePic: imageUrl }, { new: true })
        if(!UpdatedUser) return response.status(404).send({ user: false, success: false });
        return response.status(201).send({ success: true , UpdatedUser})
    } catch(error) {
        console.error(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error Occurred"});
    }
})

router.post("/users/profiles/update-user",

    body("username")
    .notEmpty().withMessage("Username Cannot Be Empty")
    .isLength({ min: 8, max: 30}).withMessage("Username Must Lie Between 8 To 30 Characters")
    .optional(),

    body("phone")
    .notEmpty().withMessage("Phone Number Cannot Be Empty")
    .isLength({ min: 11, max: 11}).withMessage("Phone Number Must Be Of Between 11 Numbers")
    .optional(),

    body("address")
    .notEmpty().withMessage("Address Cannot Be Empty")
    .isLength({ min: 30, max: 300}).withMessage("Address Must Lie Between 30 To 300 Characters")
    .optional()

    ,async (request,response) => {
    if(!request.user) return response.status(401).send({ success: false , login: false});
    const result = validationResult(request);
    if(!result.isEmpty()) return response.status(400).send({ success: false , errors: result.array() });
    const bodyData = matchedData(request);
    try {
        const userId = request.user.id;
        const updatedUser = await User.findOneAndUpdate(userId, bodyData, { new: true });
        if(!updatedUser) return response.sendStatus(501);
        return response.status(200).send({ success: true, updatedUser});
    } catch (error) {
        console.log(error);
        return response.status(500).send({ success: false , msg: "Internal Server Error Occurred"})
    }
});

export default router;