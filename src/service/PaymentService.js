export const PaymentService = {
    getPaymentData() {
        return [
            {
                id: 1,
                payment_date: '2025-09-01',
                transaction_no: 'PAY-2025090001',
                invoice_no: 'INV-2025090001',
                amount: 5000000,
                customer: {
                    code: 'CUST001',
                    name: 'PT Maju Jaya'
                },
                payment_proof: 'https://example.com/dummy-proof-1.jpg',
                is_active: true
            },
            {
                id: 2,
                payment_date: '2025-09-02',
                transaction_no: 'PAY-2025090002',
                invoice_no: 'INV-2025090002',
                amount: 7500000,
                customer: {
                    code: 'CUST002',
                    name: 'CV Berkah Abadi'
                },
                payment_proof: 'https://example.com/dummy-proof-2.jpg',
                is_active: true
            },
            {
                id: 3,
                payment_date: '2025-09-03',
                transaction_no: 'PAY-2025090003',
                invoice_no: 'INV-2025090003',
                amount: 3250000,
                customer: {
                    code: 'CUST003',
                    name: 'UD Sejahtera'
                },
                payment_proof: 'https://example.com/dummy-proof-3.jpg',
                is_active: true
            },
            {
                id: 4,
                payment_date: '2025-09-04',
                transaction_no: 'PAY-2025090004',
                invoice_no: 'INV-2025090004',
                amount: 10000000,
                customer: {
                    code: 'CUST004',
                    name: 'PT Sukses Mandiri'
                },
                payment_proof: 'https://example.com/dummy-proof-4.jpg',
                is_active: true
            },
            {
                id: 5,
                payment_date: '2025-09-05',
                transaction_no: 'PAY-2025090005',
                invoice_no: 'INV-2025090005',
                amount: 4750000,
                customer: {
                    code: 'CUST005',
                    name: 'CV Makmur Jaya'
                },
                payment_proof: null,
                is_active: false
            }
        ];
    }
};
