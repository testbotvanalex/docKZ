// Заготовка YooKassa: старт оплаты → редирект/виджет; webhook → handlePaid()
export async function createPaymentYooKassa({ orderId, amount }) {
  // TODO: реализовать через их SDK/API
  return { checkoutUrl: 'https://yookassa.example/checkout/' + orderId };
}
export async function webhookYooKassa(req, res) {
  // TODO: подпись, верификация; при success:
  // await handlePaid({ orderId, session, phone })
  res.sendStatus(200);
}