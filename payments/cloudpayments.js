export async function createPaymentCloud({ orderId, amount }) {
  return { checkoutUrl: 'https://cloudpayments.example/pay/' + orderId };
}
export async function webhookCloud(req, res) {
  res.sendStatus(200);
}