import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, "Comment is required"],
      minlength: 10,
      maxlength: 1000,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    helpful: {
      type: Number,
      default: 0,
    },
    unhelpful: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    adminNote: String,
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

reviewSchema.index({ book: 1, user: 1 });
reviewSchema.index({ status: 1 });
reviewSchema.index({ rating: -1 });

reviewSchema.statics.updateBookRating = async function (bookId) {
  const normalizedBookId =
    typeof bookId === "string" ? bookId : bookId?.toString?.();
  if (!normalizedBookId || !mongoose.isValidObjectId(normalizedBookId)) {
    return;
  }

  const result = await this.aggregate([
    {
      $match: {
        book: new mongoose.Types.ObjectId(normalizedBookId),
        status: "Approved",
        isDeleted: false,
      },
    },
    {
      $group: {
        _id: "$book",
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await mongoose.model("Book").findByIdAndUpdate(normalizedBookId, {
      rating: Math.round(result[0].averageRating * 10) / 10,
      totalReviews: result[0].totalReviews,
    });
    return;
  }

  await mongoose.model("Book").findByIdAndUpdate(normalizedBookId, {
    rating: 0,
    totalReviews: 0,
  });
};

reviewSchema.post("save", function () {
  this.constructor.updateBookRating(this.book);
});

reviewSchema.post("findByIdAndUpdate", async function () {
  const doc = await this.model.findOne(this.getFilter());
  if (doc) {
    await this.model.updateBookRating(doc.book);
  }
});

export default mongoose.model("Review", reviewSchema);
