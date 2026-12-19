import { paymentsCollection, type Payment } from './payments.model.ts';

const loadAllPayments = async (): Promise<Payment[]> => {
    const cursor = await paymentsCollection.find({});
    const results = await cursor.toArray();
    return results;
}

export default {
    loadAllPayments
}