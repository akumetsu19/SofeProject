import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Card, CardContent } from './ui/card';

const faqs = [
  {
    question: 'What is your turnaround time for orders?',
    answer: 'Most standard orders are completed within 24-48 hours. Custom orders and large quantities may take 3-5 business days. Rush orders can be accommodated for an additional fee - just let us know your deadline!',
  },
  {
    question: 'Do you offer delivery or is it pickup only?',
    answer: 'Currently, we offer in-store pickup for all orders. This ensures you receive your items in perfect condition and allows us to maintain our competitive pricing. Our store is conveniently located in Makati City with ample parking.',
  },
  {
    question: 'Can I see a proof before printing?',
    answer: 'Absolutely! For all custom designs, we provide a digital proof for your approval before we begin printing. This ensures your design looks exactly as you envisioned. We offer unlimited revisions until you\'re completely satisfied.',
  },
  {
    question: 'What file formats do you accept for custom designs?',
    answer: 'We accept most common file formats including AI, PSD, PDF, PNG, and JPEG. For best results, we recommend vector files (AI or PDF) for printing. If you\'re unsure about your file, feel free to send it to us and we\'ll let you know!',
  },
  {
    question: 'What is your minimum order quantity?',
    answer: 'We don\'t have a minimum order quantity! Whether you need 1 business card or 1000, we\'re happy to help. However, we do offer bulk discounts for larger orders - contact us for a custom quote.',
  },
  {
    question: 'Are the crochet items machine washable?',
    answer: 'Our crochet items are made with high-quality yarn and can be gently hand washed in cold water. We recommend air drying to maintain their shape and quality. Care instructions are included with each item.',
  },
  {
    question: 'Can I request custom colors or designs for crochet items?',
    answer: 'Yes! We love custom orders. If you have a specific color scheme or design in mind, just let us know. We have a wide variety of yarn colors available and our artisans can work with you to create your perfect piece.',
  },
  {
    question: 'Do you offer refunds or exchanges?',
    answer: 'We stand behind the quality of our work. If you\'re not satisfied with your order due to a printing error or defect, we\'ll gladly reprint or refund your order. Custom orders cannot be refunded once approved and printed.',
  },
  {
    question: 'How does the AI Design Studio work?',
    answer: 'Our AI Design Studio is a powerful tool that creates custom designs based on your text descriptions. Simply describe what you want, choose your preferred style, and our AI generates unique designs for you. You can then download and use them for your print orders!',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept cash, all major credit cards, debit cards, GCash, PayMaya, and bank transfers. Payment is due at the time of order placement or upon pickup, depending on your preference.',
  },
];

export function FAQ() {
  return (
    <div className="container mx-auto px-4 py-16 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="mb-4 text-gradient">Frequently Asked Questions</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Find answers to common questions about our services, products, and ordering process
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        <Card className="card-elevated border-0">
          <CardContent className="p-6">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left hover:text-primary smooth-transition">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <p className="text-muted-foreground">
            Still have questions?{' '}
            <span className="text-primary cursor-pointer hover:underline">Contact us</span> and we'll be happy to help!
          </p>
        </div>
      </div>
    </div>
  );
}
