export function formatPrice(amount) {
  return Math.round(amount).toLocaleString('ru-KZ') + ' тг'
}
