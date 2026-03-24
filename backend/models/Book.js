import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
      minlength: 3,
    },
    author: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    genre: {
      type: String,
      required: [true, "Genre is required"],
      enum: [
        "Fiction",
        "Non-Fiction",
        "Mystery",
        "Romance",
        "Science Fiction",
        "Fantasy",
        "Biography",
        "History",
        "Self-Help",
        "Business",
        "Educational",
        "Children",
        "Other",
      ],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    discountPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
    isbn: {
      type: String,
      unique: true,
      sparse: true,
    },
    publisher: {
      type: String,
      default: "",
    },
    publishedDate: {
      type: Date,
      default: null,
    },
    pages: {
      type: Number,
      default: 0,
    },
    language: {
      type: String,
      enum: ["English", "Tamil", "Hindi", "Telugu", "Malayalam", "Other"],
      default: "English",
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    images: {
      frontCover: String,
      insideView: String,
      backCover: String,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    bestSeller: {
      type: Boolean,
      default: false,
    },
    variant: {
      type: String,
      enum: ["Hardcover", "Paperback", "eBook"],
      default: "Paperback",
    },
    dimensions: {
      height: String,
      width: String,
      depth: String,
    },
    weight: String,
    youtubeTrailer: String,
    relatedBooks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

bookSchema.index({ title: "text", author: "text", description: "text" });
bookSchema.index({ genre: 1, price: 1 });
bookSchema.index({ rating: -1 });
bookSchema.index({ createdAt: -1 });

export default mongoose.model("Book", bookSchema);
