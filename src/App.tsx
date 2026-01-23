import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from "@vercel/analytics/react";
import { CarrinhoProvider } from './context/CarrinhoContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Carrinho from './pages/Carrinho';
import Admin from './pages/Admin';
import CartBar from './components/CartBar';

function AppContent() {
    const location = useLocation();
    const isAdmin = location.pathname.startsWith('/admin');

    if (isAdmin) {
        return <Admin />;
    }

    return (
        <>
            <Header />
            <main style={{ flex: 1, paddingBottom: '80px' }}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/carrinho" element={<Carrinho />} />
                </Routes>
            </main>
            <Footer />
            <CartBar />
        </>
    );
}

function App() {
    return (
        <CarrinhoProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/admin/*" element={<Admin />} />
                    <Route path="/*" element={<AppContent />} />
                </Routes>
                <Analytics />
            </BrowserRouter>
        </CarrinhoProvider>
    );
}

export default App;


