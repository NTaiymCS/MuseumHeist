# Design and architecture

The Cartographer’s Lie starts with an island added overnight to a chart. Search Sounding Hall and the workshop, slide a survey overlay, correct a compass reading and identify the author of the false coast. A printer’s trap, a disputed byline or a toll scheme explains the disappearance.

The Last Invitation addresses the investigator by name. Search the abandoned ballroom and darkroom for an unlisted guest. Match embroidered masks in dance order, reassemble a sliced ballroom photograph and read the invitation’s acrostic. A lost duet, a borrowed ticket or a forgotten designer explains who sent the invitation.

exhibits.js creates the four interactive puzzles. A map and dial are guaranteed in the first case. Masks, a photograph and an acrostic are guaranteed in the second. The remaining slots come from the shared bank. Buttons and text readings allow keyboard play. Players can submit the reading directly. The current position of each puzzle is saved separately from solved progress.

random.js hashes a seed and supplies a deterministic stream to game.js. Reuse the exact case selection (including Surprise me), seed and difficulty. stories.js supplies the cast, destination, motive and room contents. Sampling without replacement assigns five different puzzles and three other finds to eight of twelve objects with four discoveries per room. The six illustrated fixtures per room stay fixed. Concealed contents change. Repeated draws can share components.

puzzles.js builds structured records and derives solutions. Easy uses direct instructions. Medium adds filtering and extra operations. Hard introduces alternating patterns, reversed strips, multiple alterations and a second candidate seal from the opposite shift. Unique staff seals and distinct locker directions leave a single valid match. Journal file order stays stable for players exploring freely. The vault checks the receipt, opened compartment, five files, ordered digits, signer and destination. Successful reports explain the motive. Timed lockdown gives a separate ending. There is no score or level gate.

game.js owns transitions and reconstructs saves by replaying discoveries against the original seed. ui.js delegates events and uses one timer. art.js draws the rooms. Local saves are readable and client-side answers can be inspected. No anti-cheat is intended. Changes to generation should version the save key.
