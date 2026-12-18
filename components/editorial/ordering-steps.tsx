import { Reveal } from "@/components/motion/reveal";

const steps = [
  ["Pick a gift", "Choose a format and quantity. Add different gifts to your bag or order one directly."],
  ["Open WhatsApp", "Check your selection in the draft, then send it to us with your photos and ideas."],
  ["Confirm the details", "We’ll agree on the design, final price and delivery date with you in the chat."],
  ["Unwrap it", "We’ll send your personalised keepsakes to your chosen address in India."],
];

export function OrderingSteps() {
  return (
    <ol className="studio-steps">
      {steps.map(([title, body], i) => (
        <Reveal as="li" key={title} delay={i * 60}>
          <span aria-hidden="true">0{i + 1}</span>
          <h3>{title}</h3>
          <p>{body}</p>
        </Reveal>
      ))}
    </ol>
  );
}
