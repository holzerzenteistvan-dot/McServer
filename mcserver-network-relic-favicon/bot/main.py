from __future__ import annotations

import asyncio
import logging

import discord
from discord.ext import commands

from core.config import settings
from core.db import initialize_database
from core.logging_config import configure_logging

configure_logging()
logger = logging.getLogger(__name__)


class PartnerBot(commands.Bot):
    async def setup_hook(self) -> None:
        await self.load_extension("bot.cogs.partners")
        try:
            if settings.guild_id:
                guild = discord.Object(id=settings.guild_id)
                self.tree.copy_global_to(guild=guild)
                await self.tree.sync(guild=guild)
            else:
                await self.tree.sync()
        except discord.Forbidden:
            # Missing Access during slash-command registration must not stop
            # message history scanning or the public website process.
            logger.exception(
                "A slash parancsok szinkronizálása nem sikerült (403 Missing Access). "
                "Ellenőrizd a szerverazonosítót és az alkalmazás meghívását; a bot folytatja az indulást.",
                extra={"event": "slash_sync_forbidden"},
            )
        except discord.HTTPException:
            logger.exception(
                "A slash parancsok szinkronizálása átmenetileg nem sikerült; a bot folytatja az indulást.",
                extra={"event": "slash_sync_failed"},
            )

    async def on_ready(self) -> None:
        logger.info("Discord bot csatlakozott", extra={"event": "discord_ready"})
        await asyncio.to_thread(db.set_setting, "bot_last_heartbeat", db.utc_now())
        if settings.guild_id:
            guild = self.get_guild(settings.guild_id)
            if guild:
                from core import db
                await asyncio.to_thread(db.set_setting, "community_name", guild.name)
        cog = self.get_cog("PartnerCog")
        if cog:
            cog.schedule_startup_backfill()

    async def on_disconnect(self) -> None:
        logger.warning("A Discord-kapcsolat megszakadt; automatikus újracsatlakozás várható.")


async def main() -> None:
    if not settings.discord_token:
        raise RuntimeError("Hiányzik a DISCORD_TOKEN a .env fájlból.")
    if not settings.partner_channel_ids:
        logger.warning("A PARTNER_CHANNEL_IDS üres; a bot nem figyel partnercsatornákat.")
    initialize_database()

    intents = discord.Intents.none()
    intents.guilds = True
    intents.messages = True
    intents.message_content = True
    bot = PartnerBot(command_prefix="!", intents=intents, help_command=None)
    try:
        await bot.start(settings.discord_token)
    finally:
        await bot.close()


if __name__ == "__main__":
    asyncio.run(main())
