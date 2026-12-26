"""The game's own demo page (/demo, no server), begun in the middle of a game instead of at the first election. python setup.py <clone of github.com/Berkay2002/fractured-crown>"""
import pathlib, re, sys
at = pathlib.Path(sys.argv[1]) / 'src'
def edit(file, *pairs):
    p = at / file; s = p.read_text()
    for a, b in pairs:
        assert a in s, (file, a); s = s.replace(a, b, 1)
    p.write_text(s)
edit('pages/Demo.tsx', ("phase: 'election'", "phase: 'legislative'"), ('shadowEdicts: 0', 'shadowEdicts: 1'), ('loyalistEdicts: 0', 'loyalistEdicts: 3'), ('electionTracker: 0', 'electionTracker: 1'),
     ('lordCommanderId: null', 'lordCommanderId: 3'), ('heraldHand: null', "heraldHand: ['shadow', 'loyalist', 'shadow']"), ('currentRound: MOCK_ROUND', 'currentRound: { ...MOCK_ROUND, round_number: 7 }'))
EVENTS = [('nomination', 'Elric nominated Dara as Lord Commander.'), ('vote_passed', 'The council voted Ja: Dara is Lord Commander.'), ('policy_enacted', 'A Shadow Edict was enacted.'), ('nomination', 'Freya nominated Elric as Lord Commander.'),
          ('vote_failed', 'The council voted Nein: the nomination was rejected.'), ('nomination', 'Aldric nominated Caius as Lord Commander.'), ('vote_passed', 'The council voted Ja: Caius is Lord Commander.')]
CHAT = [(2, 'Dara, you passed that Shadow Edict. Why?'), (4, 'There was nothing else in my hand!'), (5, 'True. I gave Dara two Shadows.'), (6, 'Or you are both Traitors.'), (3, 'Aldric, give me a Loyalist Edict and I will pass it.'), (2, 'Do not trust Caius.')]
p = at / 'lib/tutorialMockData.ts'; s = p.read_text()
q = lambda t: t.replace("'", "\\'")
s = re.sub(r'(export const MOCK_EVENTS: EventLog\[\] = \[).*?\n\];', lambda m: m[1] + ''.join(f"\n  {{ id: {i}, room_id: 1, round_id: 1, event_type: '{k}', description: '{q(t)}', metadata: null, created_at: now }}," for i, (k, t) in enumerate(EVENTS, 1)) + '\n];', s, flags=re.S)
s = re.sub(r'(export const MOCK_CHAT_MESSAGES: ChatMessage\[\] = \[).*?\n\];', lambda m: m[1] + ''.join(f"\n  {{ id: {i}, room_id: 1, player_id: {k}, content: '{q(t)}', created_at: now, phase: 'game' }}," for i, (k, t) in enumerate(CHAT, 1)) + '\n];', s, flags=re.S)
s = re.sub(r"\n  \{ id: 7, [^\n]*'Gareth'[^\n]*", '', s) # six players: they stand in one row
p.write_text(s)
