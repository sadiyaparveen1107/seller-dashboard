import { useState } from "react";

import HomePage from "./pages/HomePage.jsx";
import BusinessRegistration from "./pages/BusinessRegistration.jsx";
import ProductDemo from "./pages/ProductDemo.jsx";

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [sellerPhone, setSellerPhone] = useState("");
  const [businessDetails, setBusinessDetails] = useState(null);

  return (
    <>
      {currentPage === "home" && (
        <HomePage
          onRegisterClick={(phone) => {
            setSellerPhone(phone);
            setCurrentPage("register");
          }}
        />
      )}

      {currentPage === "register" && (
        <BusinessRegistration
          initialPhone={sellerPhone}
          onBackHome={() => setCurrentPage("home")}
          onContinue={(details) => {
            setBusinessDetails(details);
            setCurrentPage("product");
          }}
        />
      )}

      {currentPage === "product" && (
        <ProductDemo
          businessDetails={businessDetails}
          onBack={() => setCurrentPage("register")}
        />
      )}
    </>
  );
}

export default App;