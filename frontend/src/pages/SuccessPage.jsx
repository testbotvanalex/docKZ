import React from 'react'

export default function SuccessPage() {
  return (
    <div style={{maxWidth:560, margin:'40px auto', fontFamily:'Inter, system-ui'}}>
      <h1>Оплата подтверждена</h1>
      <p>Если вы указали номер, ссылка придёт в WhatsApp. Иначе проверьте почту/чат или обратитесь к менеджеру.</p>
      <a href="/">Вернуться к форме</a>
    </div>
  )
}