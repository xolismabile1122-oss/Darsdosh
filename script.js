import "dotenv/config";
import { Telegraf, Markup } from "telegraf";

const bot = new Telegraf(process.env.BOT_TOKEN);

const CHANNEL = "@jasur_stories";
const CHANNEL_URL = "https://t.me/jasur_stories";

async function isSubscribed(ctx, userId) {
  try {
    const member = await ctx.telegram.getChatMember(CHANNEL, userId);
    return ["member", "administrator", "creator"].includes(member.status);
  } catch {
    return false;
  }
}

function subscribeKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.url("📢 Kanalga obuna bo‘lish", CHANNEL_URL)],
    [Markup.button.callback("✅ Tekshirish", "check_sub")],
  ]);
}

// Obuna bo'lmaguncha barcha buyruq, tugma va xabarlarni bloklaydi
bot.use(async (ctx, next) => {
  if (!ctx.from) return;

  if (ctx.callbackQuery?.data === "check_sub") {
    return next();
  }

  const ok = await isSubscribed(ctx, ctx.from.id);
  if (!ok) {
    const text = `Sinov botdan foydalanish uchun avval ${CHANNEL} kanaliga obuna bo‘ling va «Tekshirish» tugmasini bosing.`;

    if (ctx.callbackQuery) {
      await ctx.answerCbQuery("Avval kanalga obuna bo‘ling!", { show_alert: true });
      return ctx.reply(text, subscribeKeyboard());
    }
    return ctx.reply(text, subscribeKeyboard());
  }

  return next();
});

bot.start((ctx) => {
  ctx.reply("✅ Obuna tasdiqlandi! Sinov bot ishlayapti.");
});

bot.action("check_sub", async (ctx) => {
  const ok = await isSubscribed(ctx, ctx.from.id);
  if (!ok) {
    return ctx.answerCbQuery("Hali obuna bo‘lmagansiz!", { show_alert: true });
  }

  await ctx.answerCbQuery("Obuna tasdiqlandi!");
  await ctx.deleteMessage().catch(() => {});
  ctx.reply("✅ Obuna tasdiqlandi! Endi sinov botdan foydalanishingiz mumkin.");
});

bot.on("message", (ctx) => {
  ctx.reply(`Xabaringiz qabul qilindi: ${ctx.message.text || "media"}`);
});

bot.launch();
console.log("Sinov bot ishga tushdi!");