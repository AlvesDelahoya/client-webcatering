import React, { useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { assets } from '../assets/assets';
import toast from 'react-hot-toast';

const PaymentError = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const transactionStatus = searchParams.get('transaction_status') || location.state?.transactionStatus;
        const orderId = searchParams.get('order_id') || location.state?.orderId;
        
        if (transactionStatus === 'deny' || transactionStatus === 'expire' || transactionStatus === 'cancel') {
            toast.error('Payment failed or was cancelled');
        } else if (orderId) {
            toast.error('Payment verification failed');
        }
    }, [searchParams, location.state]);

    const getErrorMessage = () => {
        const transactionStatus = searchParams.get('transaction_status') || location.state?.transactionStatus;
        
        switch (transactionStatus) {
            case 'deny':
                return {
                    title: 'Payment Denied',
                    message: 'Your payment was denied by the bank or payment provider. Please try again with a different payment method.',
                    icon: '❌'
                };
            case 'expire':
                return {
                    title: 'Payment Expired',
                    message: 'Your payment session has expired. Please place your order again.',
                    icon: '⏰'
                };
            case 'cancel':
                return {
                    title: 'Payment Cancelled',
                    message: 'You cancelled the payment process. No charges have been made to your account.',
                    icon: '🚫'
                };
            default:
                return {
                    title: 'Payment Failed',
                    message: 'Something went wrong with your payment. Please try again or contact support if the problem persists.',
                    icon: '⚠️'
                };
        }
    };

    const errorInfo = getErrorMessage();

    return (
        <div className="mt-16">
            <div className="min-h-screen bg-gray-50 py-12">
                <div className="max-w-2xl mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                        {/* Error Icon */}
                        <div className="mb-6">
                            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">{errorInfo.icon}</span>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{errorInfo.title}</h1>
                            <p className="text-gray-600">{errorInfo.message}</p>
                        </div>

                        {/* Order ID if available */}
                        {(searchParams.get('order_id') || location.state?.orderId) && (
                            <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                <p className="text-sm text-gray-600">
                                    Order ID: <span className="font-medium">{searchParams.get('order_id') || location.state?.orderId}</span>
                                </p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => navigate('/cart')}
                                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dull transition-colors font-medium"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                Continue Shopping
                            </button>
                        </div>

                        {/* Help Section */}
                        <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
                            <div className="flex items-start">
                                <img src={assets.trust_icon} alt="help" className="w-6 h-6 mr-3 mt-1" />
                                <div className="text-left">
                                    <h4 className="font-medium text-yellow-900 mb-1">Need Help?</h4>
                                    <p className="text-sm text-yellow-800 mb-2">
                                        If you're experiencing issues with payment, please contact our support team.
                                    </p>
                                    <div className="text-sm text-yellow-800">
                                        <p>📱 WhatsApp: <a href="https://wa.me/6281280037282" className="underline">+62 812-8003-7282</a></p>
                                        <p>📧 Email: <a href="mailto:alvesdelahoya98@gmail.com" className="underline">alvesdelahoya98@gmail.com</a></p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Methods Info */}
                        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-2">Available Payment Methods</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                                <div>💳 Credit/Debit Card</div>
                                <div>🏦 Bank Transfer</div>
                                <div>📱 E-Wallet (DANA, OVO, etc.)</div>
                                <div>🏪 Convenience Store</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentError;