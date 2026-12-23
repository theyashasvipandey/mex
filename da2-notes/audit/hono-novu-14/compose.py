from compile import *
method=read('method.json')
headline='A higher pass rate, but 40% fewer entries passed both judges'
findings=[
'On the same history, beta 2 saved 90 entries and the current build saved 49. Two reviewers independently found 50 and 30 respectively supported and actionable. That is 55.6% versus 61.2%. Two of the current 30 require confirmation, leaving 28 active passes. Both judges flagged overstatement on 26 beta 2 entries and 11 current entries.',
'Reported tokens fell 11.2%, yet estimated value rose from $2.43 to $2.55. The savings were concentrated in Haiku. Opus handled more tokens and wrote more cache. Value per entry that passed both judges rose from 4.9¢ to 8.5¢. Across the two projects, summed active worker time fell 36 seconds. Including offer time, active processing was 35 seconds slower.',
'The delivery code and the saved guidance moved differently. On 20 selected scenarios, beta 2 showed directly relevant advice in three, the current delivery stack using the same beta 2 notes in seven, and the current system end to end in four. That middle condition also gave 39 off-topic lines. Crossing those relevance results with strict grades for the underlying entries leaves 2, 4 and 0 scenarios respectively. This diagnostic is sensitive to the prompts and to how judges treat overstatement. A partially helpful message can fail.',
'Beta 2’s three proven patterns all stopped the targeted edit while allowing its paired control. Both judges rated all three as stronger than the underlying review. The current build issued no such blocks and produced no proven patterns in these runs. Avoiding those three blocks is useful, but we have no evidence here of better discrimination between good and bad blocks.',
'Keep the newer source attribution and delivery work. Use beta 2 as a benchmark for recovering guidance. First fix the loss between observations and saved rules, preserving exact conditions and maintainer intent. Do not treat this build as a demonstrated upgrade to learning quality or claim a win over Trail Code.'
]
(root/'takeaway.json').write_text(json.dumps([headline,findings,method],ensure_ascii=False),encoding='utf8')
from render import export
export()
