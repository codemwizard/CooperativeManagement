You're right. I anchored on the Kawaida programme instead of judging the platform on its own. I'm going back through the codebase and specs to assess what it can do, starting with the architecture and security design.

Building is done; I'm checking the rendered pages before I hand the file over.

I've rewritten the breakdown around the platform and deleted the earlier file, because it treated the Kawaida programme as the project. The new document is Symphony_Project_Breakdown.docx (8 pages), and Kawaida appears only in Appendix A as one possible deployment.

**What the project does**
- **Evidence integrity:** It keeps claims, the organisation's own records and issued documents as separate tracks. A computed "standing" separates self-declared, officer-attested, observed and independent findings, and the person who supplied a record cannot verify it. Labels differ for each audience, so a lender sees "cooperative-verified, not independent". Assessments are reproducible through canonical JSON with SHA-256 fingerprints.
- **Security and privacy:**
  - Row-level security is forced on 55 classified tables.
  - Every write is an idempotent command with a receipt and a canonical keyed-hash envelope.
  - Authentication uses Argon2id and server-side sessions.
  - Authority scopes are locked in a fixed order to prevent races.
  - Per-person encryption allows crypto-shredding.
  - A keyed-hash index detects duplicate national IDs without decrypting them.
  - Runtime profiles refuse to start without an approved data-residency region.
- **Governance and readiness:** By-laws, positions, meetings and the duty matrix are specified. Readiness against lender and programme requirements, the dossier export, covenant monitoring and the ESG index run in the demo. An extension framework adds new domains as data.

**Where it stands**
- **Built:** the V4 kernel, authentication, authorisation, tenant isolation and the identifier vault.
- **Specified, not yet in V4 code:** evidence standing, governance and meetings. They have 205 frozen behaviour scenarios and schema, but the domain code is not written.
- **Demo only:** readiness, the dossier, monitoring and the ESG index. The Phase 1 gate is still open, and key custody is not production-ready.

**Users:** The users are cooperative officers and members, field agents and verifiers, lenders, funds such as NABII, programme owners, technical-assistance providers, and registrars. Commercial farms, buyers and suppliers are not served today, because the catalogues are cooperative-specific.

**Revenue:** The archive sets no price and names no payer, so I mapped each capability to possible payers as hypotheses. They are lenders and funds, programme owners, cooperatives, verifiers, counterparties, index buyers and other sectors. I assumed none. One constraint comes from your own design: fees should not depend on whether an organisation passes or is financed, because Symphony records others' findings. Success-linked commissions, such as the Kawaida agent role, should sit in a separate agency role.

Carbon markets and MRV are in your wider Symphony repository, which wasn't in this zip, so I've marked them as outside the archive and not assessed them.
[Symphony_Project_Breakdown.docx]



[Prompt]
Now, can you explain this:

1. How the world bank frames the problems facing SMEs especially in developing countries as highlighted in the The 2026 IMF–World Bank Group Annual Meetings took place October 12–18, 2026, in Bangkok, Thailand
2. Research on the problems BoZ and NABII have had in especially in reference to [Highlight start] K10 billion Targeted Medium-Term Refinancing Facility, Impact Investment and the lead up to the SBGI
3. Then frame how the platform can pitch to Kawaida in a more focused but broader business perspective



## 1. How the World Bank frames the SME problem (Bangkok, 12–18 October 2026)

Ajay Banga launched a new MSME strategy on 13 October. The framing runs as follows.

- **The scale of the problem.** MSMEs are about 90% of firms and 75% of workers in developing countries. Roughly 1.2 billion young people will reach working age over 10–15 years, against about 420 million expected jobs. The financing gap for developing-country MSMEs is over four trillion dollars a year.
- **The causes are structural.** Banks must hold roughly four times more capital against an unrated small business than against a top-rated corporate. They demand hard-asset collateral that MSMEs lack. Small loans don't cover origination costs, and investors overestimate MSME risk because there is little performance data.
- **The diagnosis is invisibility.** Fewer than one in three developing-country MSMEs is digitised and about 60% of payments are still cash, so a lender sees no track record. Cash flow is the best repayment indicator, but it couldn't be seen. Banga's answer is to treat digital transaction data as collateral.
- **The four-part strategy** is to make MSMEs visible, connected, enabled and funded. Under "connected" is AgriConnect, which links smallholders and cooperatives to buyers, financiers and storage. Under "funded" are risk-sharing and first-loss pools, and an effort to persuade standard-setters to recognise cash-flow lending.
- **Two points that matter for you.** The Bank doesn't fund MSMEs directly; money flows through governments and IFC-backed intermediaries. A Bank expert said Zambian MSMEs are informal, low-productivity and weakly linked to larger buyers, and urged targeting agribusiness value chains and closing the data gap. Another panellist, a lender, said the data must be verified and comparable, reconciled against real cash movements, to be trusted like a physical asset.

The strategy mostly assumes digital payment data, which cash-based, seasonal cooperatives generate little of. That gap is where an evidence layer fits (my inference, not the Bank's claim).

## 2. What went wrong with the K10bn TMTRF, and the road to the SBGI

| When | What happened |
|---|---|
| Apr–May 2020 | The governor said uptake was slow: no disbursements yet, about K1.2bn approved, and strict criteria because it "is not free money". |
| Jul 2021 | By 30 July 2021 BoZ had approved K9.1bn of K10.6bn applied for and disbursed K6.9bn, after amending the terms several times. |
| 2021–22 | Parliament's committee voiced concern at slow disbursement and stringent criteria. Manufacturers said it failed to reach SMEs, especially women-led ones. |
| 2022 reviews | A study cited by the World Bank found about 80% of disbursements went to individuals and households, mostly to refinance existing loans. BoZ's own review put SMEs at 3.2% (about K0.08bn). |
| Sep 2021 | The central bank was reported to be in the final stages of a pilot $270 million guarantee facility, and NABII was supporting the pilot. I found no sign it launched in that form. |
| 2023 | BoZ acknowledged SMEs hadn't benefited and said a credit guarantee scheme was at design stage. |
| Oct 2024–Aug 2025 | The SBGI's K5bn was announced. A call for financial providers to express interest targeted a pilot in Q1 2026. |
| Sep 2025 | The governor said launch would be in Q1 2026, with 15 fund-manager applications under evaluation and a special purpose vehicle being set up. |
| Jun 2026 | Launch was now expected in Q4 2026. I found no confirmation that it has launched. |

**Why the TMTRF failed:**
- **Liquidity wasn't the constraint.** Perceived risk was. Banks kept 80% of any loss, and 30% of the funds were meant for women, youth and disabled-owned businesses. A former deputy governor says banks did not change their behaviour.
- **Bank liquidity supports that.** The IMF's 2025 report, as summarised in search results, shows a loan-to-deposit ratio of about 40% and the 20 largest loans at 62% of lending (IMF Country Report 25/225).

**What the SBGI changes, and NABII's own problems:**
- **Design.** A credit guarantee scheme with an apex managing the debt sleeve, an alternative-capital sleeve, technical assistance and a learning lab. A debt pool for banks, a fund of funds for equity, and an aim to spin out as a private fund. The dollar size is reported as $190–260 million depending on date and exchange rate.
- **Reliance on donors and the central bank.** Design research depends on grant funders such as Argidius, and the central bank's role is described as transitory.
- **Thin pipeline.** NABII's 2021 survey showed development institutions made up almost 90% of the impact market and called for a deeper pipeline of investment-ready companies.
- **Equity is hard.** Owners often don't want to give up ownership.
- **Slipping dates.** The launch moved from Q1 2025 to Q1 2026 to Q4 2026.
- **Pipeline lesson from a guarantee.** A UNCDF guarantee to FINCA Zambia unlocked 16 times its value among visible, bankable clients, but a second facility for women cross-border traders supported one borrower. Guarantees only work where lenders can see the borrower.

## 3. How to frame the pitch to Kawaida

**Shift the frame from "I find you clients for commission" to "I make your cooperative book financeable."** Kawaida's own answers set the problem: roughly half of its past payment plans succeeded, it plans for 3.5–4.5% default, and it is looking for a financing partner and insurance. The Bank and SBGI evidence shows funders, guarantors and insurers share the same blocker: they can't see small borrowers.

**Suggested structure:**
1. **Their problem, in their numbers.** The half-success record and the search for a partner.
2. **The wider pattern.** The TMTRF failed because of risk visibility, not money. The Bank's strategy is built on making small firms visible. SBGI-style guarantees work only on a visible pipeline.
3. **Your wedge, narrow and testable.** Qualify cooperative hubs before contract and tie each to a buyer and a viability test. Then monitor after installation, joining your records to Kawaida's mobile-money collections and telemetry.
4. **What Kawaida gets, in its own metrics.** Lower arrears and default, a dossier a financing partner or insurer can underwrite, and impact reporting for funders (hectares irrigated, households, jobs).
5. **The broader path.** Pumps are the first asset on a ladder: drip, storage, cold chain and dairy cooling, all using the same verified record. The same evidence can serve any financier.
6. **The ask.** A six-month Rufunsa pilot, a commission for introductions, platform fees paid by cooperatives, and shared results against Kawaida's baseline.

**Claim discipline:**
- Don't promise SBGI access. Whether Kawaida qualifies as a participating lender is unknown, and the launch isn't confirmed.
- Don't promise lower default before the pilot shows it.
- Keep introduction commission separate from evidence verification, so third-party financiers can rely on the evidence.

[Prompt]
The shift you suggest is half the story. I can make their cooperatives more book financeable, but this is the company's initial stages so it needs to first find those cooperatives, sift through them and then make a decision on whether to engage them. So these are two different problems that my platform covers in one fell swoop. Review the attached transcript file. It is a follow up conversation that I had with the Kawaida Energy Zambia MD and see if you gain any  new insight. I am scheduled to meet with the CEO of Kawaida Energy to discuss a partnership but I need to make sure I know what they need the most. So tackle this as a way to either predict or somehow find the right questions to find out what their true pain points are and what I can provide to them:

## Read Transcript file follow-up.txt below

(Transcribed by TurboScribe. Go Unlimited to remove this message.)

Me: (0:00 - 1:03)
Hello. Good morning. Morning, how are you? 

Sharon: Fine, thank you. 

How are you? 

Me: Good, good. Your brother seems to be a very numbers-oriented person. Good, good. 

Yeah, so I'm trying not to make, you know, mistakes or assumptions. Yeah, so I'm a little... probably I need a bit more information on... For instance, you were dealing with many cooperatives like dairy cooperatives. Have you dealt with the area like Rufunsa where you have rural farmers, the type that Hezron is sort of dealing with? Not so well organized and they have, you know, they have great potential.

(1:04 - 1:45)
Yeah, but you need a little more hands-on, I guess, or some sort of monitoring and much more, you know, thorough pre-approval assessment sort of. So do any of the previous cooperatives that you've dealt with had difficulties with bookkeeping, so to speak? 

Sharon: Okay, I think Luansaka was not very, very good, but they were... bookkeeping was okay. Okay.

(1:45 - 2:01)
Yeah, even Fisinga, Fisinga was perfect. And Luansaka, yes, bookkeeping was there, but not very, very... it was okay. Like for one to follow up things here and there.

(2:02 - 2:18)
Okay, all right. So like in Rufunsa, because that's... it's our first time going there. Yeah, it would be good, like, and I think that's... even James really was happy that you came in.

(2:19 - 2:52)
It looks like you already know the kind of situation, you know? Yeah. What it is that side of which I think that would also help because we'd come in and say, let's look at this and if they need assistance, can we find someone who can be assisting them with this and all that, you know? Okay, yeah. That would also help because we know, like, if someone was... Yes, Hezron, Hezron's hands are tied.

(2:52 - 2:59)
He's (Hezron) a government person. An extension officer with the Ministry of Agriculture for overseeing cooperatives. Yes, that's my worry. Yeah, so he can't come in too, too much.

(2:59 - 3:10)
All he does, I think, is just on the part of what the program, the government gives us. Yeah, he can help to accelerate certain processes, but he can't be seen to be biased. Yeah.

(3:11 - 3:43)
So we, like, you and us, we come in. We need to say, like, we have to make sure, like, such kind of things are done well. 

Me: Yeah, so my emphasis, which is what I was trying to get to with your brother, is that the response that he sent me on your de-risking and how you manage risk, your risk management, is basically what my platform tries to do.

(3:43 - 4:13)
So what I don't want to do was, and that's why I'm more comfortable with you, obviously. The reason why I'm trying to have a slight conversation before I send the email to him and you is to understand that I'm not sort of, it doesn't feel like I'm trying to force you into a certain direction because that's what I'm working on. So if, like, you've encouraged me now by saying that he's sort of happy because I've got that understanding.

(4:13 - 4:41)
And that's what I wanted us to discuss, because there's a risk with these rural farmers. But if they are properly managed, you can really bring down that risk. Because, for instance, if you saw what I sent, I'm trying to give an example of, you get an off-taker, like for Chile, you sign an agreement.

(4:41 - 5:26)
They, the cooperative, signs an agreement with them. So from that, we are able to tell that, okay, for two hectares, if the cooperative says that it's going to farm two hectares and they have a confirmed buyer, what is the minimum water that is required? What is the, you know, inputs that they should have? You're able to now plan all of this, put in a monitoring process, which goes almost day by day, making sure that they go through these steps to really bring down risk of bad production and, you know, therefore default. So that's what I'm trying to lead to.

(5:26 - 5:56)
And I'm just wanting to make sure that maybe before I send the email, I talk to you and see whether you think that's fine, or it feels like I'm pushing things too fast or too far or something. No, no, no. I think that is okay, because that is needed, you know, for us to… To come to… Yes, so that the risk can be low.

(5:56 - 6:53)
SHaron: We need just that as we start, all those things are taken, you know, we consider those things to say like, okay, fine, now these people are ready to go, to get to their… Because, you know, they can do much, whatever it is, but if they also have that knowledge, that would also be an added advantage. 

Me: Yes, and one thing is we have to be careful because of the distance. So as much as items like cabbage may be profitable, but because of transportation issues and market, by the time you reach the market, what state are they in? So those are the risks that… That's why I wanted an offtaker for something that is sort of durable, dried product, you know, like chili or onion, which can be dried and then that's the one that… Okay.

(6:53 - 7:16)
SHaron: Yeah, so that's the… Because even then, we can also try and have… Because like what it is with the chain store Choppies is here, here in KafueYes. All the farmers, like the cooperative that we are into, that's Mkangala Cooperative.

(7:17 - 7:33)
Okay. What it is is like there's already an agreement with Choppies is. So the farmers in our cooperative, if you produce red, white, vegetables, whatever it is, you've got the right to take to… To Choppies is.

(7:33 - 7:53)
So there's already a market. So as long as they already know like, oh, this one is growing this, this one is growing this, so it's just a consistency… In quality, yes. Yeah, and, you know, so if we were to also do something like that, ask the farmers, like what you said, okay, like for chilies, chilies, there's ready market.

(7:54 - 8:10)
Right. There's ready market because there are people like Rivonia, those who do, you know, chilies, there's also these guys, these ones who are very popular. Okay, yeah, some of these… Then there are Sweet King.

(8:11 - 8:16)
Okay, yeah. There's ready market. Those ones they always want.

(8:16 - 8:21)
Okay. You know, and in turn, that's what they want. Uh-huh, yeah.

(8:21 - 8:42)
So it's just a matter of saying, maybe we have talked to them to say like, this is our program. Yeah. And because we have already said this, by this time we would have started harvesting and whatever it is, we just do an agreement with them so that there's a ready market for them as well.

(8:42 - 8:56)
Me: Yeah. We can even look elsewhere, you know, so that farmers are also, you know, because I think that's what, like what you're saying, they should know that there's ready market. Right, uh-huh.

(8:57 - 9:18)
Someone is already there for them to take the… And that's what can force the farmers. The farmers themselves, yeah. So I think that would be on our thing when we are ready to say like, okay, fine, we've got how many farmers and who is it, Chilli, is it what? And then we can find who we can have agreements with.

(9:19 - 9:36)
Sharon: Okay. And then, yeah, I think that would be an added thing for us to… Yeah, because it ties in with the security of the loan. Even the, yeah, even the, yeah, even the, our equipment, when we give them, they would have known to say yes.

(9:36 - 9:56)
Me: Right. But then I would have done this and the things would be sold and they would be able to… Yes, uh-huh, and that's the key to it. So that's what I was trying to, because I didn't want to, yeah, I was, you know, thinking that if I start talking about that then maybe they might think, no, all we need is for you to just do the introductions.

(9:56 - 10:06)
That's what I was, okay. All right. Okay, that's not the way we work because that's the way we work is like you don't have to leave your plant just there hanging.

(10:12 - 10:21)
Right. To say like, okay, fine, these are the farmers that we found. Okay, now we are certain our program is going to be like this.

(10:21 - 10:40)
And okay, fine, now can we start chatting? Because we can't just start chatting with the people that are going to buy, isn't it? Right. The clients of the product before we know how many farmers will do what. Exactly, yeah, and what exactly the long term.

(10:42 - 10:53)
And that will be our, you know, starting point because there at least I'm sure you're familiar with the place. Yeah. Like what you're saying, you know, who the cooperatives are.

(10:53 - 11:13)
And then it's just a matter of us now after we do this planning then we now start having these chats like the meetings with them. Yeah. Then we see the way forward how we are going to work so that then now we can even start planning to say, okay, fine, this will be done and all those kind of things.

(11:14 - 11:16)
Okay. Yeah. All right.

(11:16 - 11:31)
So you're okay because we don't have to just it's not just a matter of like sorry to say like the way Indians operate I sell you a TV that's your own problem whatever happens. Yes. Yeah.

(11:31 - 11:35)
We are no longer together. No, no, no. Yeah.

(11:35 - 11:58)
And that's the part which because part of the differentiation that you guys have is your after sales service and also you use I think it's a German brand. Yes. So one of the things obviously naturally farmers will try to do is to compare with the Chinese.

(12:00 - 12:09)
Yes. So that's the part which again I need you guys to to talk about to talk to tell me how to convince them. Uh-huh.

(12:09 - 12:18)
Yeah. I think we can do it even together. But yeah as we are talking to them because we need to appreciate.

(12:19 - 12:26)
Yeah. Like with the experience that we've had we're having people who come through. Ah, our Madula.

(12:27 - 12:42)
Ah, Madula. And then later three, six months, seven months later someone comes and says, OK, the Madula but let me try you because I've already I tried to do I got example. Yeah.

(12:42 - 12:49)
So another kind of thing. Oh, really? That's what happened. OK, let me try.

(12:49 - 12:54)
Yeah. And then you give them and then you say, there's even this. Yeah.

(12:55 - 13:14)
We do the ah, that's the way we started winning because people are like the farmers because we tried, you know, like you try and explain. So because Chinese, they are not into water things, no. Germans, yes.

(13:14 - 13:16)
Italians, yes. Yeah. Those are the two.

(13:16 - 13:22)
Indians, yes. You know? Yeah. So if you get those brands, you find that those brands actually are on the hard side.

(13:22 - 13:28)
They're not. Yeah. That's the secret.

(13:29 - 13:32)
Oh, OK, OK, OK. So slowly. Yeah.

(13:32 - 14:10)
And that's where the the tenor, the length of the the lease, if it's a lease or the loan comes in because part of it is convincing them that they will be able to recoup that within a year. And that's why, again, we still have to tie in with what their business plan is. Yeah. 

So that in the end, what you don't want is always trying to go back and repossessing assets. And it's a cost on its own. And there's depreciation on the same asset.

(14:10 - 14:37)
So it becomes a loss. Yeah. So the key is to make sure that. 

And that's what I, my whole project with UNDP is to to empower the rural farmers. Yeah. And also, on the other hand, give the financiers the impetus to and appetite to provide financial services to the same farmers.

(14:37 - 14:57)
So for that to happen, there has to be visibility on both ends. So, yeah. You know, like we even got a demo, I wouldn't say really, where you can see one farmer in Chongwe that has our pump.

(14:57 - 15:01)
OK. They got it from the oil and they're from here. You know.

(15:01 - 15:12)
OK. So that would also help for them to just see how this works. Because actually most of the pumps that we have, they're dual.

(15:12 - 15:14)
OK. Yes. And that's important.

(15:15 - 15:22)
Yes. You can use you find that the price is a little bit high. Right.

(15:22 - 15:26)
Yeah. Because of the same. Yeah.

(15:26 - 15:34)
The ones that we have that are strictly solar are those surface pumps. OK. Yeah.

(15:34 - 15:42)
Those are strictly solar. OK. Because they're surface pumps and you just put it in your well or whatever.

(15:43 - 15:45)
After use, you pack it. Right. Yeah.

(15:46 - 15:53)
But for a proper farmer, you would need. Yeah, because. Maybe you can need that, but that is also work.

(15:53 - 16:04)
You pack it, you put it back, you pack it every day. It's also something else. So we usually encourage the Boho ones.

(16:04 - 16:10)
Right. Unless. You have a very stable surface.

(16:11 - 16:13)
Exactly. That's what we can give them. Yeah.

(16:14 - 16:18)
They have to show that there's a river or something. The dam that is proper. Yeah.

(16:18 - 16:20)
All year round. Yeah. Yeah.

(16:21 - 16:25)
OK. Yeah. And yeah, that that at least.

(16:26 - 16:38)
And then there are also those type of the ones that we're working with. The communal Boho's. I think maybe the way we're doing it.

(16:38 - 16:45)
Yeah. Everybody has to tap in from one source. Also, we've also got those ones way back.

(16:45 - 16:52)
Unless the farms are near. Yeah. That's that's the the model that I'm trying to to push.

(16:52 - 17:17)
But what it did what it does is instead of having let's say you you you have individual farmers tapping from one or what what what I'm trying to do is to create a hub where each cooperative has at least five hectares that it. Yes. Then then the whole community there works on that.

(17:17 - 17:24)
And then that that sets up the beginning process of funding. Now, each individual farmer. Yeah.

(17:25 - 17:59)
So what they do is they are agreeing that by the bylaws that let's say the revenue that will be coming from the cooperative itself will be going towards funding individual farmers at certain times on their plots. So you start with that five hectares. You choose a crop and then you say that, OK, from this we'll now start saying the farmer a on your plot will do a borehole, but it will cater for five other farmers.

(18:00 - 18:09)
Yes. So if that's now just from one cooperative, then you start now by, you know, like spreading. Yeah, yeah.

(18:10 - 18:33)
So that way one if if a cooperative has, let's say, 20 farmers, you have the potential of later on funding 20 different programs from one one cooperative. Yes. So as long as amongst those 20, you have four that have a sustainable borehole, then you say that, OK, these farmers were going to fund on this plot.

(18:33 - 18:44)
Then you work this out, whatever they keep that after a while they'll pay for it. Then if after that they start their wrangles and whatever, you've already been paid. Yeah.

(18:45 - 19:03)
So that's, you know, something that you can't really force on them. But during the course of the the loan payment, and on that particular farm, they sign agreements saying that it's going to be worked by these farmers until the loan is paid off. And then after that, they they'll be due.

(19:04 - 19:18)
They do whatever they do with their cooperative. So that's that's one way of spreading, because yeah, this is rural areas and not everybody is going to be able to afford to drill a borehole right from the start. Yes.

(19:18 - 19:38)
So you need a central process that now starts helping fund those, and it acts like sort of a collateral, because you are familiar with how that initial cooperative worked, that they're able to produce. And then from there, now they're sort of like guaranteeing these other members. Yeah.

(19:38 - 19:44)
So that's one of the models that can be explored. Okay. Yeah.

(19:44 - 19:57)
Even that one is okay. Or we'll give an option of saying, those who feel like they can do on their own, do it like that. And then those who would want to come up with that, that is also okay.

(19:57 - 20:08)
So you have all these options. The thing is that we have to consider most of them as very illiterate. Oh yeah.

(20:08 - 20:41)
You see what I mean? So there has to be a guarantor who you're always saying, okay, this cooperative is looking after this, it's making sure that they're following up for you on your behalf, because they have, yeah, they have a stake in it. So that's one of the things, but like you're saying, I know, like I told you, I know of three farms right close to me, they have boreholes, but they don't have the funding for that. So those are ready on their own to get into an arrangement.

(20:41 - 20:56)
But for those that don't have yet, they have to have a borehole drilled, and you don't want that cost on your lawn, because you don't know whether that borehole is going to be sufficient. So that's where you push the risk over to the cooperative. Exactly.

(20:57 - 21:21)
So that's part of the things. If it works like that, I think that would be okay. Like we're saying, we have to be very ready. 

So that we now suggest for the meeting, that would also be okay. Because like what you said, at least I've got a social work background, because I'm a social worker by profession. Okay.

(21:22 - 21:49)
You know how to deal with, to talk to that. Exactly, interesting. Using that rapport, I think we can easily do that and know that. 

Because you know, and one thing I know is that people in the rural areas want to take out a program for them. They really take it. So if you make a mistake, just at the beginning, they would also be lost.

(21:51 - 22:07)
So it's very important. There are those few who be whatever, but most of them you find they would want to work together, because they look at it and say this is good, we're going forward with something. They're very interested in new projects.

(22:07 - 22:13)
So it's up to us to make sure. Exactly. So we really have to plan very well.

(22:13 - 22:26)
Like what we're saying, we share notes here and there. By the time we go out there to now and now say okay fine, let's sit down and talk to these people. Sure, it will help.

(22:26 - 22:32)
Yeah. Alright. Because they're already familiar, the other side as well.

(22:33 - 22:43)
So it will also, it's an added up thing. Right. Things like Hendron will come in, then they will trust that person because that's the government person.

(22:43 - 22:53)
Yes. Yeah, and most of them talk very highly of Hendron. Yeah.

(22:53 - 23:04)
He actually passes right through my farm when he's going to one of the cooperative. Okay. So I think it's a matter of us really planning very well.

(23:05 - 23:36)
So that by the time we're going, we know all those, they ask us, we know what... How to respond, yes. To anticipate what they'll ask, their fears and worries and all that. But bottom line, a farmer will just get worried of where will I take my things. 

Yes. Looking at the roads and roads and all that. Yes, I do this, I do that, but where am I going to take my things? Right.

(23:36 - 24:02)
That's one thing we need to look into. Make sure like as we're talking to them, there's that assurance to say like, okay, fine, at least now we know that whatever idea we're going to give them, then I think from there we have to make sure to say like, let's find the people that can... Yes, off-takers that will do work with them. Yes.

(24:02 - 24:11)
Okay, all right. Because like here, breweries, they actually came. Who? Our cooperatives are breweries.

(24:12 - 24:36)
Oh, okay, yeah. Yes. They came, they did for the sorghum. 

Okay. A few people came in here, they did the sorghum and they were confused because they were giving everything from seed to you know... Oh, okay, the breweries themselves? They didn't know you have to do as a farmer just to do whatever and they buy from you. Okay.

(24:36 - 24:59)
You know like, all the laws are already taken. Yeah. And you already agreed on the pricing and all that kind of thing, you know. 

Yeah. So, like that, farmers and knowing like in the rural areas, if you do that, who wouldn't want to? No, they really need to diversify so that... Yeah. You know.

(24:59 - 25:10)
So, yeah, all those, you know. Yeah. Yeah. 

Okay. No, I think there's a lot we can do. Yes.

(25:10 - 25:17)
Like they say, the cake is big. All you have to know is you have to have it. Yes, your own piece.

(25:18 - 25:23)
Yes, that's all. Not trying to eat with two hands. Okay.

(25:24 - 25:55)
No, guys, let me try to finish this off and hopefully probably send it by the end of the day. Yeah, like I'm saying, I need mainly your guidance. You guys will be able to direct me on what is best to start with because it might be like, it might feel like it's all over the place. 

So, you guys will tell me that, okay, let's concentrate on this path. Let's see what we do with this and then from there we can go from there. No problem. 

Okay. All right. Thank you.

(25:56 - 25:58)
Okay. All right.

(Transcribed by TurboScribe. Go Unlimited to remove this message.)



This call adds a lot, and it fits your correction. Your platform handles two linked problems, and Kawaida is deciding on both: whom to engage, then how to keep them from defaulting. The transcript has no speaker labels and some garbled names, so I've inferred who said what.

## What's new in the call

- **The MD does not want leads only.** She rejects the "sell the equipment and walk away" model and wants planning before engagement and monitoring after. This conflicts with a commission-for-introductions framing. She also agreed that thorough pre-approval and day-by-day monitoring are "needed".
- **Rufunsa is new ground.** Her bookkeeping comparisons come from the Copperbelt dairy cooperatives (Fisenge "perfect", Luansaka "okay"). Rural groups like these need more hands-on vetting, and the government extension officer can speed processes but can't be seen to be biased. Kawaida lacks a neutral local assessor.
- **Sequencing is a worry.** The MD says you can't approach buyers until you know how many farmers will grow what. You have a chicken-and-egg problem with off-takers.
- **Market access is the farmers' main fear.** The first question will be "where will I take my produce?", driven by roads, distance and perishability. Hence the preference for dried crops like chilli or onion.
- **Buyer leads.** She named other chilli buyers (names garbled, something like "Rivonia" and "Sweet King") and an existing Choppies arrangement with a Kafue cooperative. These are leads worth verifying.
- **Local pipeline.** She knows three farms near her with boreholes but no funding, which Kawaida could serve directly.
- **Competition.** Farmers often try cheaper Chinese pumps first and return months later, so the sales cycle is long. Kawaida wins on durability and after-sales, and pump types differ (surface pumps for reliable year-round water, borehole pumps otherwise).
- **Your hub idea was accepted as an option.** Cooperative revenue funds boreholes for individual members, and the cooperative acts as guarantor. She stressed that members' low literacy makes a guarantor necessary.
- **She wants focus.** She welcomed joint planning notes before field visits, and your own worry that it "feels all over the place" matches her remark about not eating with two hands.

## Hypotheses to test with the CEO

| Hypothesis | Evidence | Confidence |
|---|---|---|
| Their biggest pain is **bad customers in new areas** (vetting), not a shortage of leads | Past plans about half successful; "thorough pre-approval"; neutral assessor needed | Medium |
| **Financing and default risk** is the real constraint | Seeking a financing partner and insurance; planned default of 3.5–4.5% | Medium-high |
| **Market and off-take** drives repayment | MD's repeated focus on where produce goes and transport | Medium |
| They want a **partner who plans and monitors**, not an introducer | "Don't leave your plant hanging" | Medium-high |
| **Price competition and trust** slow sales | Chinese comparison, months-long cycles | Low-medium |

A numbers-oriented CEO may respond to this: a financed pump kit leaves about $2,040 owed after the 15% deposit. Moving from roughly half of past plans failing to a planned 4% would cut about $940 of exposure per kit (illustrative; "unsuccessful" isn't the same as default). Ask which figure is real.

## Questions to ask

**Where the money is lost**
1. Of the plans that failed, what was the main cause: no harvest income, water or borehole, side-selling or no market, governance or bookkeeping, or customer attitude? Which cost most?
2. What does one failed plan cost you in repossession, depreciation and time?
3. What justifies the planned 3.5–4.5% default rate, and which control drives most of it?

**Finding and sifting cooperatives**
4. How do you find cooperatives today, what does it cost, and how many do you assess per one you sign?
5. What single signal do you trust most when deciding yes or no?
6. In a new area, what are you missing: local knowledge, introductions, assessors or time? Must the assessor be independent of you?
7. How many systems can you supply on credit at once?

**Financing**
8. What does your prospective financing partner or insurer need to see, and what blocks it?
9. How much capital can you commit to cooperative hubs in the next 6–12 months?

**Market and product**
10. Which off-takers do you know, and will you introduce them? Would they commit before farmers are counted?
11. Which crops and pump setups performed best, and would hub or communal boreholes improve your economics?

**Partnership**
12. Which would you value, and what would you pay for: sourcing, screening dossiers, business plans, monitoring or reporting?
13. What does success look like at six months in numbers, and who else must approve the MoU?

## How to use the answers

- **Top pain is bad customers:** lead with the screening dossier and go/no-go.
- **Top pain is no pipeline in new areas:** lead with sourcing and sifting.
- **Top pain is financing:** lead with a portfolio evidence pack for the partner or insurer.
- **Top pain is after-sales or price:** lead with business plans showing payback and total cost of ownership.

Pitch one wedge first, with the full funnel as the roadmap. Say plainly that you provide both stages, but avoid promising results before the pilot shows them.





