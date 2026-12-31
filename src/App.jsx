import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import BusinessRegistration from "./pages/BusinessRegistration";
import ProductDemo from "./pages/ProductDemo";
 
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/business-registration" element={<BusinessRegistration />} />
        <Route path="/product-demo" element={<ProductDemo />} />
      </Routes>
    </BrowserRouter>
  );
}
 

