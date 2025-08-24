import { Store } from "../Schemas/stores/storeSchema.mjs";
import { Product } from "../Schemas/products/productSchema.mjs";

export const insertDummyStore = async () => {
  try {
    const newStore = new Store({
      ownerId: "6642a192b83054f23029d091", // Replace with real user ID
      name: "ElectroVerse",
      description: "Your one-stop shop for premium tech gadgets and accessories.",
      rating: 4.5,
      category: "Electronics",
      ownerAddress: "456 Tech Road, Islamabad",
      ownerPhoneNum: "03001234567",
      storeImage: "https://cdn.thewirecutter.com/wp-content/media/2023/01/headphones-2048px-05101-2x1-1.jpg",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    const store = await newStore.save();
    console.log("Dummy store inserted:", store);
    return store; // return to use its ID in product insert
  } catch (err) {
    console.error("Error inserting dummy store:", err);
  }
};




export const insertDummyProducts = async (store) => {
  try {
    const products = [
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Wireless Bluetooth Headphones",
        description: "Noise‑cancelling over‑ear headphones with 30 hours battery life.",
        rating: 4.7,
        reviews: 120,
        image: "https://picsum.photos/820/820?random=1",
        category: store.category,
        isActive: true,
        inStock: 25,
        price: 79.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Smart Watch Series 7",
        description: "Fitness and health tracking smartwatch with AMOLED display.",
        rating: 4.5,
        reviews: 95,
        image: "https://picsum.photos/820/820?random=2",
        category: store.category,
        isActive: true,
        inStock: 40,
        price: 149.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Wireless Charging Pad",
        description: "Fast charging pad compatible with all Qi‑enabled devices.",
        rating: 4.3,
        reviews: 60,
        image: "https://picsum.photos/820/820?random=3",
        category: store.category,
        isActive: true,
        inStock: 70,
        price: 29.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "4K Action Camera",
        description: "Waterproof sports camera with 4K recording and wide‑angle lens.",
        rating: 4.6,
        reviews: 88,
        image: "https://picsum.photos/820/820?random=4",
        category: store.category,
        isActive: true,
        inStock: 50,
        price: 99.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Portable Bluetooth Speaker",
        description: "Compact waterproof speaker with deep bass and 12‑hour battery.",
        rating: 4.4,
        reviews: 132,
        image: "https://picsum.photos/820/820?random=5",
        category: store.category,
        isActive: true,
        inStock: 65,
        price: 45.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Gaming Mouse RGB",
        description: "Ergonomic wired gaming mouse with adjustable DPI and RGB lighting.",
        rating: 4.8,
        reviews: 210,
        image: "https://picsum.photos/820/820?random=6",
        category: store.category,
        isActive: true,
        inStock: 80,
        price: 39.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Noise Cancelling Earbuds",
        description: "True wireless earbuds with ANC and 24‑hour battery case.",
        rating: 4.2,
        reviews: 75,
        image: "https://picsum.photos/820/820?random=7",
        category: store.category,
        isActive: true,
        inStock: 90,
        price: 59.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "Laptop Stand Adjustable",
        description: "Aluminum laptop stand with height adjustment and cooling support.",
        rating: 4.6,
        reviews: 50,
        image: "https://picsum.photos/820/820?random=8",
        category: store.category,
        isActive: true,
        inStock: 30,
        price: 34.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        storeId: store._id.toString(),
        ownerId: store.ownerId,
        name: "LED Desk Lamp with USB",
        description: "Touch control LED lamp with brightness settings and USB port.",
        rating: 4.5,
        reviews: 66,
        image: "https://picsum.photos/820/820?random=9",
        category: store.category,
        isActive: true,
        inStock: 75,
        price: 24.99,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    const inserted = await Product.insertMany(products);
    console.log("Dummy products inserted:", inserted);
  } catch (err) {
    console.error("Error inserting dummy products:", err);
  }
};
