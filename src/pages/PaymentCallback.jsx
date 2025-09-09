import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const PaymentCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const transactionStatus = searchParams.get('transaction_status');
        const orderId = searchParams.get('order_id');
        
        // Redirect berdasarkan status transaksi
        if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
            // Payment berhasil
            navigate('/payment/success', { 
                state: { 
                    orderId: orderId,
                    transactionStatus: transactionStatus 
                } 
            });
        } else if (transactionStatus === 'deny' || 
                   transactionStatus === 'expire' || 
                   transactionStatus === 'cancel') {
            // Payment gagal atau dibatalkan
            navigate('/payment/error', { 
                state: { 
                    orderId: orderId,
                    transactionStatus: transactionStatus 
                } 
            });
        } else {
            // Status tidak dikenali, redirect ke error
            navigate('/payment/error', { 
                state: { 
                    orderId: orderId,
                    transactionStatus: 'unknown' 
                } 
            });
        }
    }, [searchParams, navigate]);

    return (
        <div className="mt-16">
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Processing your payment...</p>
                </div>
            </div>
        </div>
    );
};

export default PaymentCallback;
