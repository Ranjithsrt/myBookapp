import Book from "../models/Book.js";
import Review from "../models/Review.js";
import { NotFoundError, ValidationError } from "../utils/ApiError.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import cloudinary from "../config/cloudinary.js";

const validateImageUpload = (file, label = "Image") => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  const maxSizeBytes = 5 * 1024 * 1024;

  if (!file) return;

  if (!allowedTypes.includes(file.mimetype)) {
    throw new ValidationError(
      `${label} must be JPG, PNG, WEBP, or AVIF format`,
    );
  }

  if (file.size > maxSizeBytes) {
    throw new ValidationError(`${label} must be 5MB or smaller`);
  }
};

const uploadToCloudinary = async (filePath, folder) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: "auto",
    });
    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw new ValidationError(
      `Image upload to ${folder} failed: ${error.message || "Unknown error"}.`,
    );
  }
};

export const getBooks = asyncHandler(async (req, res) => {
  const {
    search,
    genre,
    minPrice,
    maxPrice,
    author,
    variant,
    page = 1,
    limit = 12,
    sort = "newest",
  } = req.query;

  const parseOptionalNumber = (value) => {
    if (value === undefined || value === null || value === "") {
      return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  };

  const minPriceNum = parseOptionalNumber(minPrice);
  const maxPriceNum = parseOptionalNumber(maxPrice);
  const pageNum = Number.parseInt(page, 10);
  const limitNum = Number.parseInt(limit, 10);

  if (Number.isNaN(minPriceNum) || Number.isNaN(maxPriceNum)) {
    throw new ValidationError("Invalid price filter value");
  }

  if (!Number.isInteger(pageNum) || pageNum < 1) {
    throw new ValidationError("Page must be a positive integer");
  }

  if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
    throw new ValidationError("Limit must be between 1 and 100");
  }

  if (
    minPriceNum !== null &&
    maxPriceNum !== null &&
    minPriceNum > maxPriceNum
  ) {
    throw new ValidationError("Minimum price cannot be greater than maximum price");
  }

  const filter = { isDeleted: false, isActive: true };

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { author: { $regex: search, $options: "i" } },
    ];
  }

  if (genre && genre !== "All") {
    filter.genre = genre;
  }

  if (minPriceNum !== null || maxPriceNum !== null) {
    filter.price = {};
    if (minPriceNum !== null) filter.price.$gte = minPriceNum;
    if (maxPriceNum !== null) filter.price.$lte = maxPriceNum;
  }

  if (author) {
    filter.author = { $regex: author, $options: "i" };
  }

  if (variant) {
    filter.variant = variant;
  }

  const skip = (pageNum - 1) * limitNum;

  let sortOption = {};
  switch (sort) {
    case "priceLow":
      sortOption = { price: 1 };
      break;
    case "priceHigh":
      sortOption = { price: -1 };
      break;
    case "rating":
      sortOption = { rating: -1 };
      break;
    case "newest":
    default:
      sortOption = { createdAt: -1 };
      break;
  }

  const books = await Book.aggregate([
    { $match: filter },
    { $sort: sortOption },
    { $skip: skip },
    { $limit: limitNum },
  ]);

  const totalResult = await Book.aggregate([
    { $match: filter },
    { $count: "total" },
  ]);
  const total = totalResult[0]?.total || 0;

  res.json({
    success: true,
    books,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getBook = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const book = await Book.findById(id).populate(
    "relatedBooks",
    "title author price images.frontCover rating",
  );

  if (!book || book.isDeleted) {
    throw new NotFoundError("Book");
  }

  const reviews = await Review.find({
    book: id,
    status: "Approved",
    isDeleted: false,
  })
    .populate("user", "firstName lastName profileImage")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    book: {
      ...book.toObject(),
      reviews,
    },
  });
});

export const getFeaturedBooks = asyncHandler(async (req, res) => {
  const books = await Book.find({
    featured: true,
    isDeleted: false,
    isActive: true,
  })
    .limit(8)
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    books,
  });
});

export const getBestSellers = asyncHandler(async (req, res) => {
  const books = await Book.find({
    bestSeller: true,
    isDeleted: false,
    isActive: true,
  })
    .limit(10)
    .sort({ rating: -1 });

  res.json({
    success: true,
    books,
  });
});

export const createBook = asyncHandler(async (req, res) => {
  const {
    title,
    author,
    description,
    genre,
    price,
    discountPrice,
    isbn,
    publisher,
    publishedDate,
    pages,
    language,
    stock,
    variant,
    youtubeTrailer,
    featured,
    bestSeller,
  } = req.body;

  let images = {
    frontCover: "",
    insideView: "",
    backCover: "",
  };

  if (req.files) {
    if (req.files.frontCover) {
      validateImageUpload(req.files.frontCover, "Front cover");
      images.frontCover = await uploadToCloudinary(
        req.files.frontCover.tempFilePath,
        "mybookapp/covers",
      );
    }

    if (req.files.insideView) {
      validateImageUpload(req.files.insideView, "Inside view");
      images.insideView = await uploadToCloudinary(
        req.files.insideView.tempFilePath,
        "mybookapp/previews",
      );
    }

    if (req.files.backCover) {
      validateImageUpload(req.files.backCover, "Back cover");
      images.backCover = await uploadToCloudinary(
        req.files.backCover.tempFilePath,
        "mybookapp/covers",
      );
    }
  }

  const book = await Book.create({
    title: title.trim(),
    author: author.trim(),
    description: description || "",
    genre,
    price: parseFloat(price),
    discountPrice: discountPrice ? parseFloat(discountPrice) : null,
    isbn,
    publisher: publisher || "",
    publishedDate: publishedDate || null,
    pages: pages || 0,
    language,
    stock: parseInt(stock),
    variant,
    images,
    youtubeTrailer: youtubeTrailer || "",
    featured: featured || false,
    bestSeller: bestSeller || false,
  });

  res.status(201).json({
    success: true,
    message: "Book created successfully",
    book,
  });
});

export const updateBook = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    title,
    author,
    description,
    genre,
    price,
    discountPrice,
    isbn,
    publisher,
    publishedDate,
    pages,
    language,
    stock,
    variant,
    youtubeTrailer,
    featured,
    bestSeller,
  } = req.body;

  const book = await Book.findById(id);
  if (!book) {
    throw new NotFoundError("Book");
  }

  let images = book.images;

  if (req.files) {
    if (req.files.frontCover) {
      validateImageUpload(req.files.frontCover, "Front cover");
      const frontCoverResult = await cloudinary.uploader.upload(
        req.files.frontCover.tempFilePath,
        {
          folder: "mybookapp/covers",
          resource_type: "auto",
        },
      );
      images.frontCover = frontCoverResult.secure_url;
    }

    if (req.files.insideView) {
      validateImageUpload(req.files.insideView, "Inside view");
      const insideViewResult = await cloudinary.uploader.upload(
        req.files.insideView.tempFilePath,
        {
          folder: "mybookapp/previews",
          resource_type: "auto",
        },
      );
      images.insideView = insideViewResult.secure_url;
    }

    if (req.files.backCover) {
      validateImageUpload(req.files.backCover, "Back cover");
      const backCoverResult = await cloudinary.uploader.upload(
        req.files.backCover.tempFilePath,
        {
          folder: "mybookapp/covers",
          resource_type: "auto",
        },
      );
      images.backCover = backCoverResult.secure_url;
    }
  }

  const updatedBook = await Book.findByIdAndUpdate(
    id,
    {
      ...(title && { title: title.trim() }),
      ...(author && { author: author.trim() }),
      ...(description && { description }),
      ...(genre && { genre }),
      ...(price && { price: parseFloat(price) }),
      ...(discountPrice !== undefined && {
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      }),
      ...(isbn && { isbn }),
      ...(publisher && { publisher }),
      ...(publishedDate && { publishedDate }),
      ...(pages && { pages: parseInt(pages) }),
      ...(language && { language }),
      ...(stock !== undefined && { stock: parseInt(stock) }),
      ...(variant && { variant }),
      ...(youtubeTrailer && { youtubeTrailer }),
      ...(featured !== undefined && { featured }),
      ...(bestSeller !== undefined && { bestSeller }),
      images,
    },
    { new: true },
  );

  res.json({
    success: true,
    message: "Book updated successfully",
    book: updatedBook,
  });
});

export const deleteBook = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const book = await Book.findByIdAndUpdate(
    id,
    { isDeleted: true },
    { new: true },
  );

  if (!book) {
    throw new NotFoundError("Book");
  }

  res.json({
    success: true,
    message: "Book deleted successfully",
  });
});

export const getGenres = asyncHandler(async (req, res) => {
  const genres = await Book.distinct("genre", {
    isDeleted: false,
    isActive: true,
  });

  res.json({
    success: true,
    genres: genres.sort(),
  });
});

export const getCategory = asyncHandler(async (req, res) => {
  const variants = await Book.distinct("variant", {
    isDeleted: false,
    isActive: true,
  });

  res.json({
    success: true,
    variants: variants.sort(),
  });
});

export const getPriceRange = asyncHandler(async (req, res) => {
  const books = await Book.find({ isDeleted: false, isActive: true })
    .select("price")
    .sort({ price: 1 });

  if (books.length === 0) {
    return res.json({
      success: true,
      minPrice: 0,
      maxPrice: 0,
    });
  }

  const prices = books.map((b) => b.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  res.json({
    success: true,
    minPrice,
    maxPrice,
  });
});
