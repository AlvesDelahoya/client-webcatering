import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import toast from 'react-hot-toast';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { setCartItems, verifyPayment } = useAppContext();
    const [orderDetails, setOrderDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isInvalidResponse, setIsInvalidResponse] = useState(false);
    const hasProcessedRef = useRef(false);

    const handleVerifyPayment = useCallback(async (orderId) => {
        if (hasProcessedRef.current) return; // Prevent multiple calls
        
        hasProcessedRef.current = true;
        try {
            console.log('Verifying payment for order:', orderId);
            const data = await verifyPayment(orderId);

            if (data.success) {
                console.log('Payment verification successful:', data);
                setOrderDetails(data.order);
                setCartItems({}); // Clear cart after successful payment
                toast.success('Payment successful!');
            } else {
                console.log('Payment verification failed:', data);
                // Even if verification fails, clear cart if we have order_id from Midtrans
                setCartItems({});
                // Set basic order details from URL params
                setOrderDetails({
                    _id: orderId,
                    amount: 0, // Will be updated when backend processes
                    status: 'Processing',
                    paymentMethod: 'Online Payment (Midtrans)'
                });
                toast.success('Payment successful! Order is being processed.');
            }
        } catch (error) {
            console.error('Payment verification error:', error);
            // Even if verification fails, clear cart if we have order_id from Midtrans
            setCartItems({});
            // Set basic order details from URL params
            setOrderDetails({
                _id: orderId,
                amount: 0, // Will be updated when backend processes
                status: 'Processing',
                paymentMethod: 'Online Payment (Midtrans)'
            });
            toast.success('Payment successful! Order is being processed.');
        } finally {
            setLoading(false);
        }
    }, [verifyPayment, setCartItems]);

    useEffect(() => {
        // Ambil orderId dari URL params atau state
        const orderId = searchParams.get('order_id') || location.state?.orderId;
        const transactionStatus = searchParams.get('transaction_status') || location.state?.transactionStatus;
        const statusCode = searchParams.get('status_code');
        
        console.log('Payment Success - URL Params:', {
            orderId,
            transactionStatus,
            statusCode,
            allParams: Object.fromEntries(searchParams.entries())
        });
        
        // Cek apakah ini benar-benar payment success
        if (orderId && (transactionStatus === 'capture' || transactionStatus === 'settlement' || statusCode === '200')) {
            // Verifikasi pembayaran dengan backend
            handleVerifyPayment(orderId);
        } else if (transactionStatus === 'deny' || transactionStatus === 'expire' || transactionStatus === 'cancel') {
            // Payment dibatalkan atau gagal, redirect ke error page
            navigate('/payment/error', {
                state: {
                    orderId: orderId,
                    transactionStatus: transactionStatus,
                    reason: 'Payment was cancelled or failed'
                }
            });
        } else {
            // Status tidak valid atau tidak ada orderId
            console.log('Invalid payment response - redirecting to home');
            setLoading(false);
            setIsInvalidResponse(true);
            toast.error('Invalid payment response');
            // Redirect ke home setelah 2 detik
            setTimeout(() => {
                navigate('/');
            }, 2000);
        }
    }, [searchParams, location.state, handleVerifyPayment, navigate]);

    if (loading) {
        return (
            <div className="mt-16">
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-gray-600">Verifying your payment...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (isInvalidResponse) {
        return (
            <div className="mt-16">
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid Payment Response</h1>
                        <p className="text-gray-600 mb-4">Redirecting to home page...</p>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-16">
            <div className="min-h-screen bg-gray-50 py-12">
                <div className="max-w-2xl mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                        {/* Success Icon */}
                        <div className="mb-6">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
                            <p className="text-gray-600">Your order has been confirmed and payment has been processed.</p>
                        </div>

                        {/* Order Details */}
                        {orderDetails && (
                            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Order ID:</span>
                                        <span className="font-medium">{orderDetails._id}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Total Amount:</span>
                                        <span className="font-medium text-green-600">
                                            {orderDetails.amount?.toLocaleString('id-ID', {
                                                minimumFractionDigits: 0,
                                                maximumFractionDigits: 0
                                            })}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Status:</span>
                                        <span className="font-medium text-green-600 capitalize">
                                            {orderDetails.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Payment Method:</span>
                                        <span className="font-medium">Online Payment (Midtrans)</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => navigate('/my-orders')}
                                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dull transition-colors font-medium"
                            >
                                View My Orders
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                Continue Shopping
                            </button>
                        </div>

                        {/* Additional Info */}
                        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-start">
                                <img src={assets.delivery_truck_icon} alt="delivery" className="w-6 h-6 mr-3 mt-1" />
                                <div className="text-left">
                                    <h4 className="font-medium text-blue-900 mb-1">What's Next?</h4>
                                    <p className="text-sm text-blue-800">
                                        Your order is being processed and will be prepared for delivery. 
                                        You will receive updates via WhatsApp or email once the order status is updated.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Order Status Info */}
                        <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                            <div className="flex items-start">
                                <img src={assets.trust_icon} alt="info" className="w-5 h-5 mr-2 mt-0.5" />
                                <div className="text-left">
                                    <h4 className="font-medium text-yellow-900 mb-1">Order Status</h4>
                                    <p className="text-sm text-yellow-800">
                                        Your payment has been received and order is being processed. 
                                        The order status will be updated from "Processing" to "Confirmed" once our team reviews it.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;