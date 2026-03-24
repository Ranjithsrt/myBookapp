import React from "react";

export const Skeleton = ({ className = "" }) => (
  <div
    className={`bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800 animate-pulse rounded ${className}`}
  />
);

export const BookCardSkeleton = () => (
  <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
    <Skeleton className="h-64 w-full" />
    <div className="p-4">
      <Skeleton className="h-6 w-full mb-2" />
      <Skeleton className="h-4 w-3/4 mb-4" />
      <Skeleton className="h-4 w-1/2 mb-4" />
      <Skeleton className="h-10 w-full" />
    </div>
  </div>
);

export const LoadingSpinner = () => (
  <div className="flex justify-center items-center">
    <div className="w-12 h-12 border-4 border-gray-200 dark:border-gray-700 border-t-dark-bg dark:border-t-light-bg rounded-full animate-spin" />
  </div>
);

export const EmptyState = ({ title, description, icon }) => (
  <div className="flex flex-col items-center justify-center py-12">
    <div className="text-4xl mb-4">{icon}</div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400 text-center">
      {description}
    </p>
  </div>
);
