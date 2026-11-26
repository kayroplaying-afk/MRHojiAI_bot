
require("dotenv").config();

const { Telegraf, Markup } = require("telegraf");
const OpenAI = require("openai");

const bot = new Telegraf(process.env.BOT_TOKEN);

const ai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const mainMenu = Markup.keyboard([
    ["🤖 AI bilan suhbat"],
    ["🌍 Tarjimon", "💻 Dasturlash"],
    ["📚 Yordam", "👤 Profilim"],
    ["⚙️ Sozlamalar"]
])
.resize();

bot.start(async (ctx) => {
    await ctx.reply(
        "👋 Assalomu alaykum!\n\n" +
        "🤖 MR HOJI botiga xush kelibsiz!\n\n" +
        "Men sizga yordam berishga tayyorman.\n" +
        "Quyidagi menyudan kerakli bo'limni tanlang.",
        mainMenu
    );
});

bot.hears("🤖 AI bilan suhbat", async (ctx) => {
    ctx.session = { mode: "chat" };
    await ctx.reply("🤖 Savolingizni yozing!");
});

bot.hears("🌍 Tarjimon", async (ctx) => {
    ctx.session = { mode: "translate" };
    await ctx.reply("🌍 Tarjima qilinadigan matnni yuboring!");
});

bot.hears("💻 Dasturlash", async (ctx) => {
    ctx.session = { mode: "code" };
    await ctx.reply("💻 Qaysi dasturlash savolingiz bor?");
});

bot.hears("📚 Yordam", async (ctx) => {
    await ctx.reply(
        "📚 MR HOJI yordam markazi\n\n" +
        "/start — Asosiy menyu\n" +
        "/reset — Suhbatni tozalash\n" +
        "AI bilan suhbat — savollaringizga javob"
    );
});

bot.hears("👤 Profilim", async (ctx) => {
    await ctx.reply(
        "👤 SIZNING PROFILINGIZ\n\n" +
        "Ism: " + (ctx.from.first_name || "Foydalanuvchi") +
        "\nID: " + ctx.from.id +
        "\nBot: MR HOJI"
    );
});

bot.hears("⚙️ Sozlamalar", async (ctx) => {
    await ctx.reply(
        "⚙️ SOZLAMALAR\n\n" +
        "🔄 /reset — suhbatni tozalash\n" +
        "🏠 /start — asosiy menyuga qaytish"
    );
});

bot.command("reset", async (ctx) => {
    ctx.session = {};
    await ctx.reply("🔄 Suhbat yangilandi!", mainMenu);
});

bot.on("text", async (ctx) => {
    const question = ctx.message.text;
    const mode = ctx.session?.mode || "chat";

    if (question.startsWith("/")) return;

    let instructions =
        "Sen MR HOJI nomli aqlli yordamchisan. " +
        "Foydalanuvchiga o'zbek tilida tushunarli javob ber.";

    if (mode === "translate") {
        instructions = "Sen tarjimonsan. Foydalanuvchi yuborgan matnni tarjima qil.";
    }

    if (mode === "code") {
        instructions = "Sen professional dasturchi yordamchisisan. Kodlarni tushuntir.";
    }

    try {
        await ctx.sendChatAction("typing");

        const response = await ai.responses.create({
            model: "gpt-5.5",
            instructions,
            input: question
        });

        await ctx.reply(
            response.output_text || "Javob topilmadi."
        );

    } catch (error) {
        console.error("AI ERROR:", error.message);

        await ctx.reply(
            "⚠️ AI hozir ishlamayapti.\n" +
            "API hisobidagi kreditlarni tekshiring."
        );
    }
});

bot.launch();

console.log("🤖 MR HOJI ishga tushdi!");
