
import React from "react";
import "./Navbar.css";

export default function Navbar({ onSignInClick }) {
  return (
    <nav className="main-navbar">

      <div className="navbar-brand">
        <img
          src="https://storage.googleapis.com/tagjs-prod.appspot.com/v1/MYqvlk5wnr/jnb1aald_expires_30_days.png"
          alt="Wholesaler logo"
        />

        <div className="brand-text">
          <span className="brand-name">Wholesaler</span>
          <span className="brand-subtitle">Seller Portal</span>
        </div>
      </div>

      <div className="navbar-links">
        <a href="#home">Home</a>
        <a href="#how-it-works">How It Works</a>
        <a href="#benefits">Benefits</a>
        <a href="#help">Help</a>
      </div>

      <button
        className="navbar-signin"
        onClick={onSignInClick}
      >
        <span>♙</span>
        Sign In
      </button>

    </nav>
  );
}
