import React, { useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import QuickAddModal from './QuickAddModal';

export default function StorefrontLayout({ children, darkNav = false }) {
  const [quickAddProduct, setQuickAddProduct] = useState(null);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar dark={darkNav} />
      <main className="flex-grow-1">
        {typeof children === 'function' ? children({ onQuickAdd: setQuickAddProduct }) : children}
      </main>
      <Footer />
      <CartDrawer />
      <QuickAddModal product={quickAddProduct} onClose={() => setQuickAddProduct(null)} />
    </div>
  );
}
