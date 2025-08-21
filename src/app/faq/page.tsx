
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is your return policy?",
    answer: "We accept returns within 30 days of purchase, provided the item is in its original condition with all tags attached. Please visit our Returns page for more detailed instructions.",
  },
  {
    question: "How long does shipping take?",
    answer: "Standard shipping typically takes 5-7 business days. Express shipping is available and takes 1-3 business days. You will receive a tracking number once your order has shipped.",
  },
  {
    question: "Do you ship internationally?",
    answer: "Currently, we only ship within the Philippines. We are working on expanding our shipping options to more countries in the future.",
  },
  {
    question: "How do I care for my garments?",
    answer: "Most of our apparel is made from natural fibers. We recommend gentle machine washing or hand washing in cold water and hanging to dry to preserve the quality and longevity of the fabric.",
  },
  {
    question: "Are your products ethically made?",
    answer: "Yes, we are committed to ethical production. We partner directly with local artisans and communities, ensuring fair wages and safe working conditions. We believe in fashion that empowers both the creator and the wearer.",
  },
];

export default function FaqPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-headline font-bold text-foreground">
          Frequently Asked Questions
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Have a question? We're here to help.
        </p>
      </div>
      <Accordion type="single" collapsible className="w-full">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger className="text-left font-semibold text-lg">
              {faq.question}
            </AccordionTrigger>
            <AccordionContent className="text-base text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
