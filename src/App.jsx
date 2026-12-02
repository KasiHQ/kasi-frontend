import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

// Eager Homepage ONLY for fastest possible initial load
import LandingPage from './modules/Landing/pages/LandingPage';

// Lazy-loaded Secondary Public Pages
const HowItWorksPage = lazy(() => import('./modules/HowItWorks/pages/HowItWorksPage'));
const FeaturesHub = lazy(() => import('./modules/Features/pages/FeaturesHub'));
const FeatureSalesEngine = lazy(() => import('./modules/Features/pages/FeatureSalesEngine'));
const FeatureFulfilment = lazy(() => import('./modules/Features/pages/FeatureFulfilment'));
const FeatureDelivery = lazy(() => import('./modules/Features/pages/FeatureDelivery'));
const FeaturePayments = lazy(() => import('./modules/Features/pages/FeaturePayments'));
const FeatureChats = lazy(() => import('./modules/Features/pages/FeatureChats'));
const FeatureCustomers = lazy(() => import('./modules/Features/pages/FeatureCustomers'));
const FeatureAnalytics = lazy(() => import('./modules/Features/pages/FeatureAnalytics'));
const FeaturePlatforms = lazy(() => import('./modules/Features/pages/FeaturePlatforms'));
const TryPage = lazy(() => import('./modules/Try/pages/TryPage'));
const PricingPage = lazy(() => import('./modules/Pricing/pages/PricingPage'));
const AboutPage = lazy(() => import('./modules/About/pages/AboutPage'));
const ContactPage = lazy(() => import('./modules/Contact/pages/ContactPage'));
const PrivacyPolicy = lazy(() => import('./modules/Legal/pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./modules/Legal/pages/TermsOfService'));
const DataDeletion = lazy(() => import('./modules/Legal/pages/DataDeletion'));
const NotFound = lazy(() => import('./components/layout/NotFound'));

import { AuthProvider } from './context/AuthContext';
import { LayoutProvider } from './context/LayoutContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import SubscriptionGate from './components/layout/SubscriptionGate';

// Code-Split Auth, Marketplace & Heavy Authenticated App/Admin Modules (Recharts, Tiptap, Dexie)
const Login = lazy(() => import('./modules/Auth/pages/Login'));
const Signup = lazy(() => import('./modules/Auth/pages/Signup'));
const ForgotPassword = lazy(() => import('./modules/Auth/pages/ForgotPassword'));
const VerifyEmail = lazy(() => import('./modules/Auth/pages/VerifyEmail'));
const Marketplace = lazy(() => import('./modules/Marketplace/pages/Marketplace'));
const ProductDetail = lazy(() => import('./modules/Marketplace/pages/ProductDetail'));
const VendorProfile = lazy(() => import('./modules/Marketplace/pages/VendorProfile'));
const DevLogos = lazy(() => import('./pages/DevLogos'));
const DevType = lazy(() => import('./pages/DevType'));

const MainLayout = lazy(() => import('./components/layout/MainLayout'));
const Dashboard = lazy(() => import('./modules/Dashboard/pages/Dashboard'));
const Invoices = lazy(() => import('./modules/Invoices/pages/Invoices'));
const Settings = lazy(() => import('./modules/Settings/pages/Settings'));
const SalesNotebook = lazy(() => import('./modules/Sales/pages/SalesNotebook'));
const Clients = lazy(() => import('./modules/Clients/pages/Clients'));
const Payments = lazy(() => import('./modules/Payments/pages/Payments'));
const Help = lazy(() => import('./modules/Help/pages/Help'));
const Products = lazy(() => import('./modules/Products/pages/Products'));
const Analytics = lazy(() => import('./modules/Analytics/pages/Analytics'));
const AdminDashboard = lazy(() => import('./modules/Admin/pages/AdminDashboard'));
const AdminUsers = lazy(() => import('./modules/Admin/pages/AdminUsers'));
const AdminInvoices = lazy(() => import('./modules/Admin/pages/AdminInvoices'));
const AdminStaff = lazy(() => import('./modules/Admin/pages/AdminStaff'));
const AdminBroadcasts = lazy(() => import('./modules/Admin/pages/AdminBroadcasts'));
const AdminTransactions = lazy(() => import('./modules/Admin/pages/AdminTransactions'));
const AdminWaitlist = lazy(() => import('./modules/Admin/pages/AdminWaitlist'));
const AdminAuditLogs = lazy(() => import('./modules/Admin/pages/AdminAuditLogs'));
const AdminBlog = lazy(() => import('./modules/Admin/pages/AdminBlog'));
const BillingDashboard = lazy(() => import('./modules/Billing/pages/BillingDashboard'));
const PaymentCallback = lazy(() => import('./modules/Billing/pages/PaymentCallback'));
const PaymentSuccess = lazy(() => import('./modules/Payments/pages/PaymentSuccess'));
const BillingCallback = lazy(() => import('./modules/Billing/pages/BillingCallback'));
const Services = lazy(() => import('./modules/Services/pages/Services'));
const Bookings = lazy(() => import('./modules/Services/pages/Bookings'));
const Chats = lazy(() => import('./modules/Conversations/pages/Chats'));
const Logistics = lazy(() => import('./modules/Logistics/pages/Logistics'));
const Fulfilment = lazy(() => import('./modules/Fulfilment/pages/Fulfilment'));
const OnboardingWizard = lazy(() =>
  import('./modules/Onboarding').then((m) => ({ default: m.OnboardingWizard }))
);

const SubscriptionProtected = ({ children }) => (
  <ProtectedRoute>
    <SubscriptionGate>{children}</SubscriptionGate>
  </ProtectedRoute>
);

function AnalyticsTracker() {
  return null;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace(/^#/, '');
      const scrollToElement = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      };

      if (!scrollToElement()) {
        const t1 = setTimeout(scrollToElement, 80);
        const t2 = setTimeout(scrollToElement, 250);
        const t3 = setTimeout(scrollToElement, 500);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
        };
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function SubtleRouteFade({ children }) {
  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return children;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0.92 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ThemeProvider>
          <LayoutProvider>
            <Router>
              <AnalyticsTracker />
              <ScrollToTop />
              <Suspense fallback={<div className="min-h-screen bg-[#F4F6F1]" />}>
                <SubtleRouteFade>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    <Route path="/privacy" element={<PrivacyPolicy />} />
                    <Route path="/terms" element={<TermsOfService />} />
                    <Route path="/data-deletion" element={<DataDeletion />} />
                    <Route path="/payment/success" element={<PaymentSuccess />} />
                    <Route
                      path="/onboarding"
                      element={
                        <ProtectedRoute>
                          <OnboardingWizard />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="/" element={<LandingPage />} />
                    <Route path="/market" element={<Marketplace />} />
                    <Route path="/market/product/:id" element={<ProductDetail />} />
                    <Route path="/market/vendor/:vendorId" element={<VendorProfile />} />

                    {/* Public Spec Routes */}
                    <Route path="/how-it-works" element={<HowItWorksPage />} />
                    <Route path="/features" element={<FeaturesHub />} />
                    <Route path="/features/sales-engine" element={<FeatureSalesEngine />} />
                    <Route path="/features/fulfilment" element={<FeatureFulfilment />} />
                    <Route path="/features/delivery" element={<FeatureDelivery />} />
                    <Route path="/features/payments" element={<FeaturePayments />} />
                    <Route path="/features/chats" element={<FeatureChats />} />
                    <Route path="/features/customers" element={<FeatureCustomers />} />
                    <Route path="/features/analytics" element={<FeatureAnalytics />} />
                    <Route path="/platforms" element={<FeaturePlatforms />} />
                    <Route path="/try" element={<TryPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/get-started" element={<Signup />} />

                    {/* Dev-only inspection routes */}
                    <Route path="/dev/logos" element={<DevLogos />} />
                    <Route path="/dev/type" element={<DevType />} />

                    <Route element={<MainLayout />}>
                      <Route
                        path="/dashboard"
                        element={
                          <SubscriptionProtected>
                            <Dashboard />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/chats"
                        element={
                          <SubscriptionProtected>
                            <Chats />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/logistics"
                        element={
                          <SubscriptionProtected>
                            <Logistics />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/fulfilment"
                        element={
                          <SubscriptionProtected>
                            <Fulfilment />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/customers"
                        element={
                          <SubscriptionProtected>
                            <Clients />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/clients"
                        element={
                          <SubscriptionProtected>
                            <Clients />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/sales"
                        element={
                          <SubscriptionProtected>
                            <SalesNotebook />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/invoices"
                        element={
                          <SubscriptionProtected>
                            <Invoices />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/payments"
                        element={
                          <SubscriptionProtected>
                            <Payments />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/billing"
                        element={
                          <ProtectedRoute>
                            <BillingDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/payment/callback"
                        element={
                          <ProtectedRoute>
                            <PaymentCallback />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/billing/callback"
                        element={
                          <ProtectedRoute>
                            <BillingCallback />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/products"
                        element={
                          <SubscriptionProtected>
                            <Products />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/services"
                        element={
                          <SubscriptionProtected>
                            <Services />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/bookings"
                        element={
                          <SubscriptionProtected>
                            <Bookings />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/analytics"
                        element={
                          <SubscriptionProtected>
                            <Analytics />
                          </SubscriptionProtected>
                        }
                      />
                      <Route
                        path="/settings"
                        element={
                          <ProtectedRoute>
                            <Settings />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/help"
                        element={
                          <ProtectedRoute>
                            <Help />
                          </ProtectedRoute>
                        }
                      />

                      <Route
                        path="/kasisalienceadministration"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Finance Admin', 'Support Admin']}>
                            <AdminDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/users"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Support Admin']}>
                            <AdminUsers />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/invoices"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Finance Admin']}>
                            <AdminInvoices />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/transactions"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Finance Admin']}>
                            <AdminTransactions />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/waitlist"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin']}>
                            <AdminWaitlist />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/audit-logs"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Support Admin']}>
                            <AdminAuditLogs />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/broadcasts"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Support Admin']}>
                            <AdminBroadcasts />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/blog"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Support Admin']}>
                            <AdminBlog />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/kasisalienceadministration/staff"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin']}>
                            <AdminStaff />
                          </ProtectedRoute>
                        }
                      />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </SubtleRouteFade>
              </Suspense>
            </Router>
          </LayoutProvider>
        </ThemeProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
