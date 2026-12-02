// Phish or Treat — scenario data
// Each scenario: id, type, channel, sender, subject, body, indicators
// All phishing domains use the reserved .example TLD (RFC 2606) — no real domains.
const SCENARIOS = [
  {
    id: 1,
    type: "phishing",
    channel: "email",
    sender: "Halifacks Bank Security <alerts@secure-halifax-alert.example>",
    subject: "URGENT: Unusual sign-in — your account will be SUSPENDED in 24h!!!",
    body: "Dear valued client, we detect unusual activity on yuor account. You must confirm yuor identity immediatly or the account will be suspended forever. Click http://secure-halifax-alert.example/verify now and enter your full password and PIN. Do not delay — 24 hours only!!!",
    indicators: [
      "The domain 'secure-halifax-alert.example' is not the bank's real domain — the sender is a look-alike of 'Halifax'",
      "False urgency and threats ('suspended forever', '24 hours only') — banks rarely threaten to delete access on a timer",
      "Poor grammar and spelling ('yuor', 'immediatly') — a genuine bank proofs its messages",
      "Asks you to enter your full password and PIN via a link — banks never ask for a PIN by email"
    ]
  },
  {
    id: 2,
    type: "legitimate",
    channel: "email",
    sender: "Halifax Bank <no-reply@service.halifax.example>",
    subject: "New sign-in on your account",
    body: "A new sign-in to your online banking was detected on a Chrome browser. If this was you, no action is needed. To review recent activity, open the Halifax mobile app and choose 'Recent transactions' from the main menu.",
    indicators: [
      "No links in the message — it directs you to open the official app yourself instead of clicking a URL",
      "No request for credentials, PINs, or one-time codes",
      "No urgency or threats — it offers a calm 'no action needed' path if the activity was yours"
    ]
  },
  {
    id: 3,
    type: "phishing",
    channel: "email",
    sender: "Amazzon Order Team <updates@amaz0n-verify.example>",
    subject: "Your package is held — address verification required",
    body: "Hello, your parcel AMZ-4492371 could not be delivered because the shipping address on file appears incomplete. To arrange redelivery, please confirm your address and settle the 1.99 redelivery fee at your earliest convenience: http://amaz0n-verify.example/redelivery. Kindly note that parcels unclaimed after 5 working days are returned to the sender. We apologise for any inconvenience.",
    indicators: [
      "The domain 'amaz0n-verify.example' is not Amazon's — it swaps the 'o' for a zero, a classic look-alike trick",
      "A small 'redelivery fee' request out of the blue — if you are unsure whether a fee is genuine, go directly to the carrier's official website or app to check your delivery status rather than clicking any link in the message",
      "Well-written and politely toned, which makes it harder to spot — only the domain and the fee are wrong",
      "The message arrives even though you have no matching order — always check a held parcel against your real order history"
    ]
  },
  {
    id: 4,
    type: "legitimate",
    channel: "sms",
    sender: "DHL Express <+44 7700 900123>",
    subject: "",
    body: "DHL: your parcel 4471AA is out for delivery today between 12:00-16:00. No signature needed. Track it in your DHL app. Reply STOP to end alerts.",
    indicators: [
      "No links and no payment request — it only tells you a delivery window",
      "Refers you to the official DHL app rather than a URL, so there is nothing to tap that could be spoofed",
      "Includes an opt-out ('Reply STOP'), typical of genuine transactional SMS",
      "No urgency, threats, or request for personal details"
    ]
  },
  {
    id: 5,
    type: "phishing",
    channel: "email",
    sender: "University IT Helpdesk <support@micr0soft-verify.example>",
    subject: "FINAL WARNING: your university email will be deactivated TODAY",
    body: "Dear student, your mailbox has exceed the storage limit. You must re-validate your account TODAY or you will loss access to email, library, and course materials permanently. Validate at http://micr0soft-verify.example/uni-login using your university username and password.",
    indicators: [
      "The sender claims to be your university IT but writes from 'micr0soft-verify.example' — a zero swapped for the 'o' in Microsoft, and not a university domain at all",
      "Immediate deactivation threat — IT departments schedule maintenance and notify in advance, they don't delete accounts 'TODAY'",
      "Sends you to a login page and asks for your username and password — no legitimate IT team asks you to log in via an emailed link",
      "Grammar errors ('has exceed', 'you will loss access')"
    ]
  },
  {
    id: 6,
    type: "legitimate",
    channel: "email",
    sender: "IT Services <it-services@university.example>",
    subject: "Scheduled maintenance: email migration this weekend",
    body: "Dear students, university email will be briefly unavailable on Saturday between 02:00 and 04:00 while we migrate mailboxes to new servers. You do not need to do anything and we will never ask for your password by email. If you have questions, contact the helpdesk on 0118 999 000 or visit us in the Library, Room 2.14.",
    indicators: [
      "The message comes from a consistent institutional address on the university's own domain",
      "Planned maintenance is announced in advance with a specific, reasonable window — no same-day threat",
      "Explicitly states they will never ask for your password — and requests nothing from you",
      "Offers real-world contact channels (phone number, physical office) you can verify independently"
    ]
  },
  {
    id: 7,
    type: "phishing",
    channel: "email",
    sender: "SpookySeason Prize Team <claims@halloween-giveaway-winner.example>",
    subject: "CONGRATULATION!!! You are WINNER #3 — claim your $500 Halloween prize",
    body: "Dear lucky user!!! You was selected RANDOMLY to receive $500 Halloween gift card from our SpookySeason Giveaway!!! Claim within 30 MINUTES by clicking http://halloween-giveaway-winner.example/claim and enter your full name, address, and card number for delivery of prize. Don't miss out!!!",
    indicators: [
      "You never entered this giveaway — unsolicited 'you have won' messages are a classic scam pattern",
      "A 30-minute claim window exists purely to panic you before you can check anything",
      "Asks for your card number to 'deliver' a prize — no genuine prize needs your payment card",
      "Excessive punctuation, shouting capitals, and grammar errors ('You was selected')",
      "Sender domain 'halloween-giveaway-winner.example' is a throwaway domain unrelated to any known brand"
    ]
  },
  {
    id: 8,
    type: "legitimate",
    channel: "sms",
    sender: "Riverside Dental <0118 496 0000>",
    subject: "",
    body: "Reminder: your dental appointment is on Thursday 14th at 10:30am at Riverside Dental, 12 King St. Need to change it? Call us on 0118 496 0000. Reply NO to cancel reminders.",
    indicators: [
      "No links — to act, you call the practice back on the number already saved in your records",
      "Contains only information you already know (your appointment, the practice address), no request for data",
      "No urgency, no payment, no claim of a problem needing 'verification'"
    ]
  },
  {
    id: 9,
    type: "phishing",
    channel: "email",
    sender: "Customer Care <billing@netfl1x-account.example>",
    subject: "Your payment method was declined — action required",
    body: "We were unable to authorize your recent payment. To avoid interruption to your service, update your billing information at your earliest convenience: https://netfl1x-account.example/billing. We apologise for any inconvenience and thank you for your prompt attention to this matter.",
    indicators: [
      "The domain 'netfl1x-account.example' uses a '1' in place of the 'i' — a look-alike domain, not the real service",
      "A 'problem with your payment' that you are told to fix by clicking an emailed link is the most common phishing pretext — check billing inside the app or official site instead",
      "Professional, apologetic tone — polished language does not make a message safe; only the domain and the link matter",
      "The message arrives even though nothing is wrong with a real account — always verify payment issues independently"
    ]
  },
  {
    id: 10,
    type: "legitimate",
    channel: "email",
    sender: "Blackwell Books <orders@blackwell-books.example>",
    subject: "Order confirmed: 3 items",
    body: "Thanks for your order #BW-88112. We've charged the card ending 4321 as shown in your order history. Items ship from our Newcastle warehouse and arrive in 3-5 working days. Questions? Reply to this email or call 0345 999 0100. Manage or track your order in your Blackwell account.",
    indicators: [
      "References a specific order with an order number you can verify in your account — not a vague 'your parcel'",
      "Only shows the last 4 digits of your card — genuine receipts never ask for full card details",
      "No urgency and no problem to 'fix' — it is a confirmation, not a call to action",
      "Directs you to the account you already hold rather than an external link for payment"
    ]
  },
  {
    id: 11,
    type: "phishing",
    channel: "sms",
    sender: "AMZ Deliveries <+44 7700 900999>",
    subject: "",
    body: "AMZ: we tried to deliver your parcel today but no one answered. Reschedule and pay a 2.50 redelivery charge here: http://amz-parcel-reschedule.example/fees. If not rescheduled in 24h, parcel returned to sender.",
    indicators: [
      "An unexpected payment demand by text to release a parcel — always verify any delivery fee by looking up your order directly on the carrier's official website or app, not by tapping links in an SMS",
      "A shortened-style link to 'amz-parcel-reschedule.example', which is not any carrier's real site",
      "24-hour deadline and 'parcel returned' threat to rush you",
      "'AMZ' is a deliberately vague look-alike of a real delivery brand, with no order reference to check"
    ]
  },
  {
    id: 12,
    type: "legitimate",
    channel: "email",
    sender: "Sainsbury's Online Groceries <groceries@sainsburys-shopping.example>",
    subject: "Your order is being picked and will arrive today",
    body: "Good news — your grocery order 56334-8821 is being picked now and is due between 17:00 and 18:00 today. Your substitutions will be shown at the door. To change anything, open the Sainsbury's Groceries app and choose 'My orders'. Payment will be taken after delivery as agreed at checkout.",
    indicators: [
      "Gives an exact order number and delivery window you can cross-check in your own account",
      "No links — changes go through the official app",
      "Payment is taken only after delivery, as originally agreed — the message never asks for new payment or card details",
      "Mentions substitutions, a detail only a real fulfilment system would know"
    ]
  }
];
