import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./contexts/LanguageContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import Index from "./pages/Index";
import ProductPage from "./pages/ProductPage";
import ExploreProducts from "./pages/ExploreProducts";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import NotFound from "./pages/NotFound";
import AdminRoute from "./routes/AdminRoute";
import AdminOrders from "./pages/admin/Orders";
import AdminAuthGuard from "./components/admin/AdminAuthGuard";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import AdminProducts from "./pages/admin/Products";
import MyOrders from "@/pages/orders/MyOrders";
import PhoneCaseCustomizer from "@/pages/PhoneCaseCustomizer";
import TShirtCustomizer from "@/pages/TShirtCustomizer";
import WaterBottleCustomizer from "@/pages/WaterBottleCustomizer";
import PricingManagement from "@/pages/admin/PricingManagement";
import AdminContactMessages from "./pages/admin/ContactMessages";
import AdminModelRequests from "./pages/admin/ModelRequests";
import FrameBuilder from "./pages/admin/FrameBuilder";
import ForgotPassword from "./pages/ForgotPassword";
import Cart from "./pages/Cart";
import Success from "./pages/Success";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <CurrencyProvider>
          <LanguageProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/product/:id" element={<ProductPage />} />
              {/* <Route path="/product/:category" element={<ProductPage />} /> */}
              <Route path="/explore" element={<ExploreProducts />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/my-orders" element={<MyOrders />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/success" element={<Success />} />
              <Route path="/customize-phone-case/:productId" element={<PhoneCaseCustomizer />} />
              <Route path="/customize-phone-case" element={<PhoneCaseCustomizer />} />
              <Route path="/customize-t-shirt/:productId" element={<TShirtCustomizer />} />
              <Route path="/customize-t-shirt" element={<TShirtCustomizer />} />
              <Route path="/customize-water-bottle/:productId" element={<WaterBottleCustomizer />} />
              <Route path="/customize-water-bottle" element={<WaterBottleCustomizer />} />
              {/*  Admin only — all share one login gate via sessionStorage */}
              <Route path="/admin/orders" element={<AdminAuthGuard><AdminOrders /></AdminAuthGuard>} />
              <Route path="/admin/products" element={<AdminAuthGuard><AdminProducts /></AdminAuthGuard>} />
              <Route path="/admin/pricing" element={<AdminAuthGuard><PricingManagement /></AdminAuthGuard>} />
              <Route path="/admin/contact-messages" element={<AdminAuthGuard><AdminContactMessages /></AdminAuthGuard>} />
              <Route path="/admin/model-requests" element={<AdminAuthGuard><AdminModelRequests /></AdminAuthGuard>} />
              <Route path="/admin/frame-builder" element={<AdminAuthGuard><FrameBuilder /></AdminAuthGuard>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </LanguageProvider>
        </CurrencyProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
