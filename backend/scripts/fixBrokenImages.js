import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Book from '../models/Book.js';

dotenv.config();

const fixImages = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for fixing images");

    const books = await Book.find({});
    console.log(`Checking ${books.length} books...`);

    let fixedCount = 0;
    for (const book of books) {
      let needsUpdate = false;
      const images = book.images || {};

      // Check for broken example.com or empty strings
      if (!images.frontCover || images.frontCover.includes('example.com')) {
        images.frontCover = `https://placehold.co/400x600/2c3e50/ffffff?text=${encodeURIComponent(book.title)}`;
        needsUpdate = true;
      }
      
      if (!images.insideView || images.insideView.includes('example.com')) {
        images.insideView = `https://placehold.co/800x400/34495e/ffffff?text=Inside+View`;
        needsUpdate = true;
      }

      if (!images.backCover || images.backCover.includes('example.com')) {
        images.backCover = `https://placehold.co/400x600/2c3e50/ffffff?text=Back+Cover`;
        needsUpdate = true;
      }

      if (needsUpdate) {
        book.images = images;
        await book.save();
        fixedCount++;
      }
    }

    console.log(`Fix complete. Updated ${fixedCount} books with working placeholders.`);
    await mongoose.disconnect();
  } catch (error) {
    console.error("Fix failed:", error);
  }
};

fixImages();
