import { sendText, sendButtons } from "./utils/send.js";

export const ST = {
  START: "START",
  WAIT_FORM: "WAIT_FORM",
  DONE: "DONE",
};

export async function handleMessage(to, msg, s) {
  const text = msg?.text?.body?.trim()?.toLowerCase() || "";

  if (s.state === ST.START || text === "начать" || text === "форма") {
    s.state = ST.WAIT_FORM;
    const formUrl = `${process.env.BASE_URL}/static/form.html?session_id=${to}`;

    await sendButtons(to, "📋 Чтобы подать возражение, заполните короткую онлайн-форму:", [
      { id: "open_form", title: "📝 Открыть форму" }
    ]);
    await sendText(to, `🔗 ${formUrl}`);
    return;
  }

  if (text === "готово") {
    await sendText(to, "✅ Ваш документ обрабатывается...");
    s.state = ST.DONE;
    return;
  }

  await sendText(to, "👋 Напишите 'начать', чтобы открыть форму.");
}