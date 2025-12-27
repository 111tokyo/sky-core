# ⛅ Sky Core

> [!CAUTION]
> This project involves the use of selfbots, which are against [Discord's Terms of Service](https://discord.com/terms). Use at your own risk.

Sky Core serves as the foundational infrastructure for the Sky selfbot ecosystem. It is a powerful system designed to manage and control multiple Discord user accounts (selfbots) through a central bot interface. Built with performance and scalability in mind using Bun and modern web technologies.

## ✨ Features

- 🔌 **User Account Management**: Connect and manage multiple Discord user accounts securely.
- 🛡️ **Admin Controls**: Dedicated commands for administrators to connect or disconnect accounts.
- 🌐 **API Integration**: Built-in REST API powered by Hono for external interactions.
- 🗄️ **Database Persistence**: Robust data storage using PostgreSQL and Drizzle ORM.
- 🇫🇷/🇺🇸 **Bilingual Support**: Native support for both English and French languages.
- 🚀 **High Performance**: Built on the Bun runtime for lightning-fast execution.

## 🛠️ Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/111tokyo/discord-selfbot.ts.git
   cd discord-selfbot.ts
   ```

2. Install dependencies:

   ```bash
   bun install
   ```

3. Create a `.env` file in the root directory:

   ```env
   DISCORD_TOKEN=your_bot_token_here
   DEV_GUILD_ID=your_development_guild_id
   WEBHOOK_URL=your_webhook_url_here
   ENCRYPTION_KEY=your_encryption_key_here
   DATABASE_URL=postgres://user:password@host:port/database
   ```

4. Push the database schema:

   ```bash
   bun run db:push
   ```

5. Run the bot:
   ```bash
   bun run dev
   ```

## 🚀 Usage

- Use the `/connect` command to link a Discord user account to the bot.
- Use the `/disconnect` command to unlink a Discord user account.

- Access the API at `http://localhost:3000/api` (adjust port as necessary).
- Monitor logs and bot activity in the console output.

## 👥 Contributing

Contributions are welcome! Please fork the repository and submit a pull request with your changes. Make sure to follow the existing code style and include tests for new features.

To create a new feature branch, use the following commands:

```bash
git checkout -b feature/YourFeature
git commit -m 'Add YourFeature'
git push origin feature/YourFeature
```

## 🧰 Tech Stack

- [Bun](https://bun.sh/) - Fast JavaScript runtime & toolkit
- [discord.js](https://discord.js.org/) - The official Discord API wrapper
- [discord-sb.js](https://github.com/aiko-chan-ai/discord-sb.js) - API wrapper for user accounts
- [Hono](https://hono.dev/) - Ultrafast web framework for the API
- [Drizzle ORM](https://orm.drizzle.team/) - TypeScript ORM for SQL databases
- [PostgreSQL](https://www.postgresql.org/) - Advanced open source relational database

## 📜 License

This project is licensed under the MIT License.

## 📞 Support

If you encounter any issues or have questions, please [open an issue](https://github.com/111tokyo/discord-selfbot.ts/issues) on GitHub.
