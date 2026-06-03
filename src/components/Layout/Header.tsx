import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Menu, X, Globe, LogIn, LogOut, LayoutDashboard } from 'lucide-react';
import { STORAGE_KEYS } from '@/constants/apiConstants';
import { CartSheet } from '@/components/CartSheet';

const Header = () => {

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { currency, setCurrency, currencySymbol } = useCurrency();
  const location = useLocation();
  const navigate = useNavigate();

  const userStr = localStorage.getItem(STORAGE_KEYS.USER);
  const isLoggedIn = !!localStorage.getItem(STORAGE_KEYS.TOKEN);
  let isAdmin = false;

  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      isAdmin = user.role === 'admin';
    } catch (e) {
      console.error('Failed to parse user session', e);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    navigate('/login');
    // window.location.reload(); // Optional: to ensure state is cleared if needed
  };

  const navItems = [
    { path: '/', label: t('nav.home') },
    { path: '/explore', label: t('nav.explore') },
    ...(isLoggedIn ? [{ path: '/my-orders', label: t('nav.myOrders') }] : []),
    { path: '/about', label: t('nav.about') },
    { path: '/contact', label: t('nav.contact') },
  ];

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ja' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0 mr-4">
            <div className="text-2xl font-black bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent whitespace-nowrap tracking-tight">
              Printy Glory
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8 flex-1 justify-center">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-semibold transition-colors hover:text-primary whitespace-nowrap ${location.pathname === item.path
                  ? 'text-primary'
                  : 'text-gray-600'
                  }`}
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin/orders"
                className="text-sm font-semibold text-pink-600 hover:text-pink-700 transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <LayoutDashboard className="h-4 w-4" />
                {t('nav.adminPanel')}
              </Link>
            )}
          </nav>

          {/* Desktop Utilities */}
          <div className="hidden lg:flex items-center space-x-4 flex-shrink-0">
            {/* Unified Settings Pill (Language & Currency) */}
            <div className="flex items-center bg-gray-50 hover:bg-gray-100/80 transition-colors rounded-full p-1 border border-gray-200/60 shadow-inner">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleLanguage}
                className="h-7 rounded-full px-2.5 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-white transition-all flex items-center gap-1"
              >
                <Globe className="h-3 w-3 text-gray-400" />
                <span>{language.toUpperCase()}</span>
              </Button>
              <div className="w-[1px] h-3 bg-gray-300 mx-0.5" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrency(currency === 'INR' ? 'USD' : currency === 'USD' ? 'JPY' : 'INR')}
                className="h-7 rounded-full px-2.5 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-white transition-all flex items-center gap-1"
                id="currency-toggle-btn"
              >
                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1 py-0.2 rounded border border-indigo-100 font-extrabold leading-none">
                  {currencySymbol}
                </span>
                <span>{currency}</span>
              </Button>
            </div>

            {/* Cart Button */}
            <CartSheet />

            {/* Auth / Logout Button */}
            {isLoggedIn ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="h-9 px-3 rounded-full text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 transition-all flex items-center gap-1.5"
              >
                <LogOut className="h-4 w-4 text-gray-500 hover:text-red-500" />
                <span>{t('header.logout')}</span>
              </Button>
            ) : (
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-9 px-3 rounded-full text-xs font-semibold text-gray-600 hover:text-primary hover:bg-purple-50 transition-all flex items-center gap-1.5"
              >
                <Link to="/login">
                  <LogIn className="h-4 w-4 text-gray-500 hover:text-primary" />
                  <span>{t('header.login')}</span>
                </Link>
              </Button>
            )}

            {/* CTA Button */}
            <Button asChild size="sm" className="h-9 rounded-full bg-gradient-to-r from-primary via-primary/95 to-primary-glow hover:opacity-95 transition-all px-4 font-bold text-xs shadow-sm hover:shadow-md">
              <Link to="/product/phone-case">{t('common.startDesigning')}</Link>
            </Button>
          </div>

          {/* Mobile Menu Button and Cart */}
          <div className="lg:hidden flex items-center space-x-2">
            <CartSheet />
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 rounded-full p-0 flex items-center justify-center hover:bg-gray-55"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-150 animate-in fade-in slide-in-from-top-4 duration-200">
            <nav className="flex flex-col space-y-4 px-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-semibold transition-colors hover:text-primary px-2 py-1.5 rounded-lg hover:bg-gray-50 ${location.pathname === item.path
                    ? 'text-primary bg-purple-50/50'
                    : 'text-gray-600'
                    }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin/orders"
                  className="text-sm font-semibold text-pink-600 flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-pink-50/50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {t('nav.adminPanel')}
                </Link>
              )}
              <div className="flex flex-col gap-4 pt-4 border-t border-gray-200 px-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400 font-medium">Settings</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleLanguage}
                      className="flex items-center space-x-1 h-8 rounded-full text-xs font-bold"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>{language.toUpperCase()}</span>
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrency(currency === 'INR' ? 'USD' : currency === 'USD' ? 'JPY' : 'INR')}
                      className="flex items-center space-x-1 h-8 rounded-full text-xs font-bold"
                      id="mobile-currency-toggle-btn"
                    >
                      <span className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded border border-indigo-100 font-extrabold">
                        {currencySymbol}
                      </span>
                      <span>{currency}</span>
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  {isLoggedIn ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                      className="flex items-center space-x-1.5 h-9 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 rounded-full"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t('header.logout')}</span>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="flex items-center space-x-1.5 h-9 text-xs rounded-full"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Link to="/login">
                        <LogIn className="h-4 w-4" />
                        <span>{t('header.login')}</span>
                      </Link>
                    </Button>
                  )}

                  <Button asChild size="sm" className="h-9 rounded-full bg-gradient-to-r from-primary to-primary-glow font-bold text-xs">
                    <Link to="/product/phone-case" onClick={() => setIsMenuOpen(false)}>
                      {t('common.startDesigning')}
                    </Link>
                  </Button>
                </div>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;