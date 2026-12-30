import React from "react";
import Navbar from "../components/Navbar";

export default function ProductDemo({ onBack }) {
  return (
    <>
      <Navbar />

      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-3xl font-bold text-gray-800">
          Product Demo
        </h1>

        <p className="mt-3 text-gray-500">
          Your product listing page will be built here.
        </p>

        <button
          onClick={onBack}
          className="mt-6 rounded-lg bg-blue-700 px-6 py-3 text-white"
        >
          Back to Registration
        </button>
      </div>
    </>
  );
}