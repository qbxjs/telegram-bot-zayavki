import express from 'express';
import fetch from 'node-fetch';

const app = express();
app.use(express.json());

const TOKEN = process.env.BOT_TOKEN; // Твой токен хранится в Render
const ADMIN_CHAT_ID = '766110955';   // Твой Telegram ID

// Webhook для Telegram
app.post(`/bot`, async (req, res) => {
  const update = req.body;

  if (update.message) {
    const chatId = update.message.chat.id;
    const text = update.message.text;
    const name = update.message.from.first_name;

    // Отправляем сообщение администратору с кнопками
    const keyboard = {
      inline_keyboard: [
        [
          { text: "Согласовать", callback_data: `approve_${chatId}` },
          { text: "Отклонить", callback_data: `reject_${chatId}` }
        ]
      ]
    };

    await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: ADMIN_CHAT_ID,
        text: `Новая заявка от ${name}: ${text}`,
        reply_markup: keyboard
      })
    });
  }

  if (update.callback_query) {
    const data = update.callback_query.data;
    const chatId = update.callback_query.message.chat.id;
    const messageId = update.callback_query.message.message_id;

    // Убираем кнопки
    await fetch(`https://api.telegram.org/bot${TOKEN}/editMessageReplyMarkup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        reply_markup: {}
      })
    });

    // Отправляем пользователю ответ
    const userChatId = update.callback_query.from.id;
    const text = data.startsWith('approve') ? 'Заявка одобрена 👍' : 'Заявка отклонена 👎';

    await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: userChatId,
        text: text
      })
    });
  }

  res.sendStatus(200);
});

app.get('/', (req, res) => res.send('Bot is running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
