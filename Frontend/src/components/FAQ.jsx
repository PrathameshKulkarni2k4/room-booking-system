import { useState } from "react";
import { motion } from "framer-motion";
import { FaPlus, FaMinus } from "react-icons/fa";

const faqData = [
  {
    question: "How do I book a room?",
    answer: "To book a room, go to our listings page, choose a room, and follow the booking instructions. You’ll be guided through steps to contact the room owner and confirm availability.",
  },
  {
    question: "Is there any booking fee?",
    answer: "RoomBuddy does not charge any booking fee. However, individual room owners may have their own terms, which will be displayed clearly before you confirm.",
  },
  {
    question: "Can I contact the room owner directly?",
    answer: "Yes, each room listing includes contact information for the room owner. You can call, email, or use the in-app chat to communicate directly.",
  },
  {
    question: "How do I report an issue with a room listing?",
    answer: "If you find a suspicious or misleading listing, write to us from the Contact Us page with the room name. We review reports within 24 hours.",
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="bg-canvas py-16 px-4">
      <h2 className="mb-10 text-center text-2xl font-bold text-gray-900 sm:text-3xl">Frequently Asked Questions</h2>
      <div className="max-w-2xl mx-auto space-y-4">
        {faqData.map((faq, index) => (
          <div key={index} className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
            <button
              type="button"
              aria-expanded={openIndex === index}
              aria-controls={`faq-answer-${index}`}
              onClick={() => toggleFAQ(index)}
              className="w-full flex justify-between items-center cursor-pointer text-left"
            >
              <h3 className="text-lg font-semibold text-gray-800">{faq.question}</h3>
              {openIndex === index ? (
                <FaMinus className="text-primary-500" />
              ) : (
                <FaPlus className="text-primary-500" />
              )}
            </button>
            {openIndex === index && (
              <motion.p
                id={`faq-answer-${index}`}
                className="mt-4 text-gray-600"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
              >
                {faq.answer}
              </motion.p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default FAQ;
