import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle, Package, ArrowRight, ShoppingBag, Truck, Calendar } from 'lucide-react';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import { motion } from 'motion/react';

const Success = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-sky-50">
            <Header />

            <main className="max-w-4xl mx-auto px-6 py-20">
                <div className="text-center">
                    <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.6, type: 'spring', bounce: 0.5 }}
                        className="mb-8 flex justify-center"
                    >
                        <div className="relative">
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="absolute inset-0 rounded-full bg-green-200 opacity-50"
                            />
                            <CheckCircle className="relative h-24 w-24 text-green-500 bg-white rounded-full p-2 shadow-lg" />
                        </div>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
                    >
                        Success! Order Received
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-xl text-gray-600 mb-12 max-w-lg mx-auto"
                    >
                        Thank you for your purchase. We've sent a detailed confirmation to your email.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="bg-white p-8 rounded-3xl shadow-xl shadow-green-900/5 border border-green-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-green-100 rounded-2xl text-green-600">
                                <Truck className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold">Delivery Update</h3>
                        </div>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="mt-1 h-5 w-5 rounded-full bg-green-500 flex items-center justify-center text-[10px] text-white font-bold">1</div>
                                <div>
                                    <p className="font-semibold text-gray-900">Design Verification</p>
                                    <p className="text-sm text-gray-500">Our artists check your custom design quality.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 h-5 w-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] text-gray-500 font-bold">2</div>
                                <div>
                                    <p className="font-semibold text-gray-400">Production</p>
                                    <p className="text-sm text-gray-400">Items are printed and quality checked.</p>
                                </div>
                            </li>
                        </ul>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="bg-white p-8 rounded-3xl shadow-xl shadow-blue-900/5 border border-blue-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
                                <ShoppingBag className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold">Track Order</h3>
                        </div>
                        <p className="text-gray-600 mb-6 font-medium">
                            Check order status, edit address, or download invoices in your account.
                        </p>
                        <Button variant="outline" className="w-full h-12 rounded-xl border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => navigate('/my-orders')}>
                            Go to My Orders
                        </Button>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                    <Button size="lg" className="h-14 px-8 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white font-bold shadow-lg" asChild>
                        <Link to="/explore">
                            Explore More Products
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
};

export default Success;
