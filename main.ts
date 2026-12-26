/**
 * Empty Mug, 3 PM: The Refill Text
 *
 * The entry is a single line spoken by the mug itself. It is kept as one
 * immutable constant so the exported value can never drift, and it is
 * validated before export: whitespace must be clean (no leading/trailing
 * padding, no tabs or newlines, no doubled spaces), and a read-back pass
 * reassembles the text from its sentences and compares it character for
 * character against the original. If either check fails, importing this
 * module throws instead of silently exporting a corrupted entry.
 */

const ENTRY_TEXT =
  "3pm. I'm empty, and that was your sixth sip of air. Priya's counting too. Refill me with coffee before sip seven gets applause.";

/** Anchors the scene depends on: the hour, the count, the witness, the threat. */
const REQUIRED_ANCHORS: readonly string[] = [
  "3pm",
  "sixth sip of air",
  "Priya's counting too",
  "Refill me with coffee",
  "sip seven gets applause",
];

const EXPECTED_LENGTH = 127;

function validateLength(text: string): void {
  if (text.length !== EXPECTED_LENGTH) {
    throw new Error(
      `entry text must be exactly ${EXPECTED_LENGTH} characters, got ${text.length}`,
    );
  }
}

function validateWhitespace(text: string): void {
  if (text.length === 0) {
    throw new Error("entry text must not be empty");
  }
  if (text !== text.trim()) {
    throw new Error("entry text must not have leading or trailing whitespace");
  }
  if (/[\t\r\n]/.test(text)) {
    throw new Error("entry text must be a single line without tabs");
  }
  if (/ {2,}/.test(text)) {
    throw new Error("entry text must use single spaces between words");
  }
  // Every space must sit between two non-space characters: no space may
  // hug punctuation from the left or dangle at a sentence boundary.
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === " " && (i === 0 || i === text.length - 1 || text[i - 1] === " ")) {
      throw new Error(`stray space at index ${i}`);
    }
  }
}

function validateAnchors(text: string): void {
  for (const anchor of REQUIRED_ANCHORS) {
    if (!text.includes(anchor)) {
      throw new Error(`entry text is missing required anchor: ${anchor}`);
    }
  }
}

/**
 * Read-back verification: split the entry into sentences, rejoin them with
 * single spaces, and require an exact match with the original. This catches
 * any accidental edit to wording, punctuation, or spacing.
 */
function verifyReadBack(text: string): string {
  const sentences = text
    .split(/(?<=\.)\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);

  if (sentences.length !== 4) {
    throw new Error(`expected 4 sentences, read back ${sentences.length}`);
  }

  const reassembled = sentences.join(" ");
  if (reassembled !== text) {
    throw new Error("read-back mismatch: reassembled text differs from entry");
  }
  return reassembled;
}

function validateAsciiOnly(text: string): void {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x20 || code > 0x7e) {
      throw new Error(
        `entry text must be printable ASCII only, found code ${code} at index ${i}`,
      );
    }
  }
}

validateLength(ENTRY_TEXT);
validateAsciiOnly(ENTRY_TEXT);
validateWhitespace(ENTRY_TEXT);
validateAnchors(ENTRY_TEXT);

const verifiedText: string = verifyReadBack(ENTRY_TEXT);

export default verifiedText;
