import React, { Component, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

// Eager public & marketing pages so nav clicks switch routes with zero chunk waterfall or flash
import LandingPage from './modules/Landing/pages/LandingPage';
import HowItWorksPage from './modules/HowItWorks/pages/HowItWorksPage';
import FeaturesHub from './modules/Features/pages/FeaturesHub';
import FeatureSalesEngine from './modules/Features/pages/FeatureSalesEngine';
import FeatureFulfilment from './modules/Features/pages/FeatureFulfilment';
import FeatureDelivery from './modules/Features/pages/FeatureDelivery';
import FeaturePayments from './modules/Features/pages/FeaturePayments';
import FeatureChats from './modules/Features/pages/FeatureChats';
import FeatureCustomers from './modules/Features/pages/FeatureCustomers';
import FeatureAnalytics from './modules/Features/pages/FeatureAnalytics';
import FeaturePlatforms from './modules/Features/pages/FeaturePlatforms';
import TryPage from './modules/Try/pages/TryPage';
import PricingPage from './modules/Pricing/pages/PricingPage';
import AboutPage from './modules/About/pages/AboutPage';
import ContactPage from './modules/Contact/pages/ContactPage';
import PrivacyPolicy from './modules/Legal/pages/PrivacyPolicy';
import TermsOfService from './modules/Legal/pages/TermsOfService';
import DataDeletion from './modules/Legal/pages/DataDeletion';
import NotFound from './components/layout/NotFound';

import { AuthProvider, useAuth } from './context/AuthContext';
import { LayoutProvider } from './context/LayoutContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import SubscriptionGate from './components/layout/SubscriptionGate';

import { routeLoaders } from './utils/prefetchRoutes';
import { usePageTracker } from './hooks/usePageTracker';

// Code-Split Auth, Marketplace & Heavy Authenticated App/Admin Modules (Recharts, Tiptap, Dexie)
const Login = lazy(routeLoaders['/login']);
const Signup = lazy(routeLoaders['/signup']);
const ForgotPassword = lazy(() => import('./modules/Auth/pages/ForgotPassword'));
const VerifyEmail = lazy(() => import('./modules/Auth/pages/VerifyEmail'));
const Marketplace = lazy(routeLoaders['/market']);
const ProductDetail = lazy(() => import('./modules/Marketplace/pages/ProductDetail'));
const VendorProfile = lazy(() => import('./modules/Marketplace/pages/VendorProfile'));
const AppMarketplace = lazy(() => import('./modules/Marketplace/pages/AppMarketplace'));
const AppProductDetail = lazy(() => import('./modules/Marketplace/pages/AppProductDetail'));
const AppVendorProfile = lazy(() => import('./modules/Marketplace/pages/AppVendorProfile'));
const DevLogos = lazy(() => import('./pages/DevLogos'));
const DevType = lazy(() => import('./pages/DevType'));
const MascotLab = lazy(() => import('./pages/MascotLab'));

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunkError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    const msg = error?.message || '';
    const isChunkError =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Loading chunk') ||
      msg.includes('Unable to preload CSS');
    return { hasError: true, isChunkError, errorMessage: msg };
  }

  componentDidCatch(error, info) {
    console.error('[RouteErrorBoundary]', error, info);
    if (this.state.isChunkError && typeof window !== 'undefined') {
      const key = `kasi_chunk_reload_${window.location.pathname}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.pathname !== this.props.pathname) {
      this.setState({ hasError: false, isChunkError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F6F1] flex items-center justify-center px-6">
          <div className="bg-white rounded-[28px] p-8 max-w-md text-center shadow-[0_18px_48px_rgba(11,15,12,0.08)]">
            <h2 className="text-xl font-semibold text-[#0B0F0C] mb-2">
              {this.state.isChunkError
                ? 'This page updated while you were browsing'
                : 'Something went wrong loading this view'}
            </h2>
            <p className="text-sm text-[#4E5851] mb-6">
              {this.state.isChunkError
                ? 'Refresh once to load the latest version of Kasi.'
                : 'Please try again or reload the page.'}
            </p>
            <div className="flex items-center justify-center gap-3">
              {!this.state.isChunkError && (
                <button
                  type="button"
                  onClick={() => this.setState({ hasError: false, isChunkError: false, errorMessage: '' })}
                  className="pill-btn-pale px-5 py-3 text-sm cursor-pointer"
                >
                  Try again
                </button>
              )}
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="pill-btn-dark px-6 py-3 text-sm cursor-pointer"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function RoutedErrorBoundary({ children }) {
  const { pathname } = useLocation();
  return <RouteErrorBoundary pathname={pathname}>{children}</RouteErrorBoundary>;
}

const MainLayout = lazy(() => import('./components/layout/MainLayout'));
const AdminLayout = lazy(() => import('./modules/Admin/components/AdminLayout'));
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
const AdminSupport = lazy(() => import('./modules/Admin/pages/AdminSupport'));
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

const DualModeMarketRoute = ({ publicElement, appElement }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen bg-[var(--bg,#F4F6F1)]" />;
  }
  if (user) {
    return <MainLayout>{appElement}</MainLayout>;
  }
  return publicElement;
};

function AnalyticsTracker() {
  usePageTracker();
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
              <RoutedErrorBoundary>
                <Suspense fallback={<div className="min-h-screen bg-[var(--bg,#F4F6F1)]" />}>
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
                    <Route
                      path="/market"
                      element={
                        <DualModeMarketRoute
                          publicElement={<Marketplace />}
                          appElement={<AppMarketplace />}
                        />
                      }
                    />
                    <Route
                      path="/market/product/:id"
                      element={
                        <DualModeMarketRoute
                          publicElement={<ProductDetail />}
                          appElement={<AppProductDetail />}
                        />
                      }
                    />
                    <Route
                      path="/market/vendor/:vendorId"
                      element={
                        <DualModeMarketRoute
                          publicElement={<VendorProfile />}
                          appElement={<AppVendorProfile />}
                        />
                      }
                    />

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
                    <Route path="/mascot-lab" element={<MascotLab />} />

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
                        path="/services/bookings"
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
                    </Route>

                    {/* Dedicated Monetra-Pattern Admin Shell (isolated strictly to Admin routes) */}
                    <Route element={<AdminLayout />}>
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
                        path="/kasisalienceadministration/support"
                        element={
                          <ProtectedRoute allowedRoles={['Super Admin', 'Support Admin']}>
                            <AdminSupport />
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
              </RoutedErrorBoundary>
            </Router>
          </LayoutProvider>
        </ThemeProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
