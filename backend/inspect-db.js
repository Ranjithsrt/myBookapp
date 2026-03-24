import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Book from './models/Book.js';

dotenv.config();

const inspectBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    const total = await Book.countDocuments({});
    console.log("Total books in DB:", total);

    const books = await Book.find({}).sort({ createdAt: -1 }).limit(10);
    console.log("Latest 10 books:");
    books.forEach(book => {
      console.log(`- Title: ${book.title}, Active: ${book.isActive}, Deleted: ${book.isDeleted}, Images:`, book.images);
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error);
  }
};

inspectBooks();
