import mongoose, { mongo } from "mongoose";

const OrdersSchema = new mongoose.Schema({
    productId: { required: true , type: String },
    productOwnerId: { required: true , type: String },
    customerId: { required: true , type: String },
    customerPh: { required: true , type: String },
    customerAddress: {  required: true , type: String  },
    customerCity: {  required: true , type: String  },
    customerEmail: {  required: true , type: String  },
    customerName: {  required: true , type: String  },
    productStoreId: { required: true , type: String },
    productName: { required: true , type: String },
    productPrice: { required: true , type: Number },
    quantity: { required: true , type: Number },
    productImage: { type: String , required: false },
    orderDate: { required: true , type: String}
},{ timestamps: true });

export const Orders = mongoose.model("Orders" , OrdersSchema);

export async function order() {
    const order = new Orders({
      productId: "p1234567890",
      productOwnerId: "owner98765",
      customerId: "user12345",
      customerPh: "03123456789",
      customerAddress: "123 Main Street, Karachi",
      productStoreId: "store001",
      productName: "Premium Leather Wallet",
      productPrice: "2499",
      quantity: 2,
      productImage: "https://example.com/images/wallet.jpg",
      orderDate: "10 June 2025"
    });
  
    await order.save(); // Don't forget to save if you want it to persist in DB
    console.log("Order saved!");
  }
