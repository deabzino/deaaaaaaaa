// Decides whether a message is asking for the lobby code. Talking about some
// other code ("the verification code doesn't work") must not get a reply.

// Every word of the message has to be one people use when asking for the code.
const ASKING_WORDS = new Set(
  ("code codes whats what wats wat is the a me us u you can could someone anyone pls plz please " +
    "i need want give gimme send drop post share game lobby room among amongus again now rn " +
    "yo hey oi bro guys").split(" "),
);

// Verification and tickets have their own codes and their own help.
const QUIET_CHANNEL_IDS = new Set(["1186006533528617020"]);
const QUIET_CHANNEL_NAME = /^(ticket|modmail)-/;

export function asksForLobbyCode(content: string): boolean {
  const words = content
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  return (
    words.length <= 8 &&
    words.some((word) => word === "code" || word === "codes") &&
    words.every((word) => ASKING_WORDS.has(word))
  );
}

export function isCodeQuietChannel(channelId: string, channelName: string): boolean {
  return QUIET_CHANNEL_IDS.has(channelId) || QUIET_CHANNEL_NAME.test(channelName);
}
