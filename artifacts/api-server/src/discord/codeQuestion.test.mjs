import assert from "node:assert/strict";
import test from "node:test";
import { asksForLobbyCode, isCodeQuietChannel } from "./codeQuestion.ts";

test("asking for the lobby code is recognised", () => {
  for (const message of ["code?", "what's the code", "can someone send the code pls", "need game code"]) {
    assert.equal(asksForLobbyCode(message), true, message);
  }
});

test("other talk about a code gets no reply", () => {
  for (const message of [
    "salut, le code ne marche pas, qu'est-ce que je dois faire ?",
    "i clicked the button but the code doesn't work",
    "my code is broken",
    "what is the verification code",
    "hello",
  ]) {
    assert.equal(asksForLobbyCode(message), false, message);
  }
});

test("verification and ticket channels are left alone", () => {
  assert.equal(isCodeQuietChannel("1186006533528617020", "verification"), true);
  assert.equal(isCodeQuietChannel("1", "ticket-someone"), true);
  assert.equal(isCodeQuietChannel("1", "general"), false);
});
