const {
  default: makeWASocket,
  useMultiFileAuthState
} = require("@whiskeysockets/baileys")

const OWNER = "62895336128088"
const BOTNAME = "f4_dillz CMD"
const OWNER_NAME = "fdill"

let config = {
  welcome: {
    on: true,
    text: "WELCOME TO FAMILY SUNDA〡SATSET @user"
  },
  bye: {
    on: true,
    text: "SELAMAT TINGGAL KACUNGGGG"
  },
  allowedGroups: []
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./session")

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true
  })

  sock.ev.on("creds.update", saveCreds)

  // WELCOME & BYE
  sock.ev.on("group-participants.update", async (anu) => {
    if (!config.allowedGroups.includes(anu.id)) return

    if (anu.action === "add" && config.welcome.on) {
      await sock.sendMessage(anu.id, {
        text: config.welcome.text.replace(
          "@user",
          `@${anu.participants[0].split("@")[0]}`
        ),
        mentions: anu.participants
      })
    }

    if (anu.action === "remove" && config.bye.on) {
      await sock.sendMessage(anu.id, {
        text: config.bye.text
      })
    }
  })

  // COMMAND
  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m.message) return
    if (!m.key.remoteJid.endsWith("@g.us")) return

    const from = m.key.remoteJid
    const sender = m.key.participant
    const text = m.message.conversation || ""

    const isOwner = sender && sender.includes(OWNER)

    if (text === "!addgroup" && isOwner) {
      if (!config.allowedGroups.includes(from)) {
        config.allowedGroups.push(from)
        return sock.sendMessage(from, {
          text: "✅ BOT AKTIF DI GRUP INI"
        })
      }
    }

    if (text === "!tagall") {
      if (!isOwner) {
        return sock.sendMessage(from, {
          text: "KAMU BUKAN OWNER!!"
        })
      }

      const meta = await sock.groupMetadata(from)
      const members = meta.participants.map(p => p.id)

      await sock.sendMessage(from, {
        text: members.map(u => `@${u.split("@")[0]}`).join(" "),
        mentions: members
      })
    }
  })
}

startBot()
