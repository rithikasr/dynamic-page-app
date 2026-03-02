import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Package, ArrowRight, ShoppingBag, Truck, Sparkles, PartyPopper, Mail } from 'lucide-react';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import { motion } from 'motion/react';
import Lottie from 'lottie-react';
import successAnimation from '@/data/successAnimation.json';

const Success = () => {
    const navigate = useNavigate();
    const [showConfetti, setShowConfetti] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setShowConfetti(false), 5000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50/30 to-sky-50 relative overflow-hidden">
            <Header />

            {/* Animated Background Particles */}
            {showConfetti && (
                <div className="fixed inset-0 pointer-events-none z-50">
                    {[...Array(30)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full"
                            style={{
                                width: Math.random() * 10 + 4,
                                height: Math.random() * 10 + 4,
                                background: [
                                    '#34D399', '#60A5FA', '#F472B6',
                                    '#FBBF24', '#A78BFA', '#FB923C',
                                    '#2DD4BF', '#F87171'
                                ][i % 8],
                                left: `${Math.random() * 100}%`,
                                top: -20,
                            }}
                            animate={{
                                y: [0, window.innerHeight + 50],
                                x: [0, (Math.random() - 0.5) * 200],
                                rotate: [0, Math.random() * 720 - 360],
                                opacity: [1, 1, 0],
                            }}
                            transition={{
                                duration: Math.random() * 2 + 2,
                                delay: Math.random() * 1.5,
                                ease: 'easeOut',
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Decorative background circles */}
            <div className="absolute top-20 -left-32 w-64 h-64 bg-green-200/30 rounded-full blur-3xl" />
            <div className="absolute top-40 -right-32 w-80 h-80 bg-emerald-200/20 rounded-full blur-3xl" />
            <div className="absolute bottom-20 left-1/4 w-72 h-72 bg-sky-200/20 rounded-full blur-3xl" />

            <main className="max-w-4xl mx-auto px-6 py-12 md:py-20 relative z-10">
                {/* Lottie Animation + Title */}
                <div className="text-center">
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}
                        className="mb-4 flex justify-center"
                    >
                        <div className="w-48 h-48 md:w-56 md:h-56 relative">
                            <Lottie
                                animationData={successAnimation}
                                loop={false}
                                className="w-full h-full"
                            />
                            {/* Subtle glow behind animation */}
                            <motion.div
                                animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.15, 0.3] }}
                                transition={{ duration: 3, repeat: Infinity }}
                                className="absolute inset-0 rounded-full bg-green-400/20 blur-2xl -z-10"
                            />
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex items-center justify-center gap-2 mb-3"
                    >
                        <PartyPopper className="w-6 h-6 text-amber-500" />
                        <span className="text-sm font-bold uppercase tracking-widest text-green-600">Payment Confirmed</span>
                        <PartyPopper className="w-6 h-6 text-amber-500 scale-x-[-1]" />
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight"
                    >
                        Your Order is{' '}
                        <span className="bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
                            Confirmed!
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="text-lg text-gray-500 mb-12 max-w-lg mx-auto flex flex-col items-center gap-3"
                    >
                        <span>We've received your order and we're starting to work on it.</span>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 1.2, duration: 0.5 }}
                            className="flex items-center gap-2 bg-emerald-100/50 border border-emerald-200 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium"
                        >
                            <Mail className="w-4 h-4" />
                            A confirmation email has been sent to your inbox.
                        </motion.div>
                    </motion.p>
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.9 }}
                        className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl shadow-green-900/5 border border-green-100/80 hover:shadow-2xl hover:shadow-green-900/10 transition-shadow duration-300"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl">
                                <Truck className="h-6 w-6 text-green-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">What Happens Next</h3>
                        </div>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5 flex-shrink-0 h-6 w-6 rounded-full bg-green-500 flex items-center justify-center">
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">Design Verification</p>
                                    <p className="text-sm text-gray-500">Our team reviews your custom design for print quality.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5 flex-shrink-0 h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">2</div>
                                <div>
                                    <p className="font-semibold text-gray-400">Production</p>
                                    <p className="text-sm text-gray-400">Your items are carefully printed and quality checked.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5 flex-shrink-0 h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">3</div>
                                <div>
                                    <p className="font-semibold text-gray-400">Shipping</p>
                                    <p className="text-sm text-gray-400">Dispatched with tracking to your doorstep.</p>
                                </div>
                            </li>
                        </ul>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.9 }}
                        className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-xl shadow-blue-900/5 border border-blue-100/80 hover:shadow-2xl hover:shadow-blue-900/10 transition-shadow duration-300 flex flex-col"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl">
                                <ShoppingBag className="h-6 w-6 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Track Your Order</h3>
                        </div>
                        <p className="text-gray-500 mb-6 flex-1">
                            Check order status, view shipping updates, and download invoices — all in one place.
                        </p>
                        <Button
                            variant="outline"
                            className="w-full h-12 rounded-xl border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all font-semibold"
                            onClick={() => navigate('/my-orders')}
                        >
                            <Package className="w-4 h-4 mr-2" />
                            Go to My Orders
                        </Button>
                    </motion.div>
                </div>

                {/* CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                    <Button
                        size="lg"
                        className="h-14 px-8 rounded-2xl bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:opacity-90 text-white font-bold shadow-lg shadow-green-500/25 transition-all hover:shadow-xl hover:shadow-green-500/30"
                        asChild
                    >
                        <Link to="/explore">
                            <Sparkles className="w-5 h-5 mr-2" />
                            Explore More Products
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                </motion.div>

                {/* Subtle thank you note */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="text-center text-sm text-gray-400 mt-12"
                >
                    Need help? Contact our support team anytime 💚
                </motion.p>
            </main>

            <Footer />
        </div>
    );
};

export default Success;
